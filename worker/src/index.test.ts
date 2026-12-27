import { beforeAll, beforeEach, describe, expect, it, vi } from 'vitest';
import { FilmSchema } from '../../src/lib/schema';
import { serializeFilmJson5 } from '../../src/lib/submissionSafety';
import { bytesToBase64 } from './github';
import { createWorkerHandler } from './index';
import { resetMemoryRateLimitStore } from './rateLimit';
import type { WorkerEnv } from './types';

let testPrivateKeyPem = '';

const validFilm = {
  title: 'Spirited Away',
  youtubeLink: 'https://youtu.be/ByXuk9QqQkk',
  defaultTimelineTags: ['bathhouse'],
  artifacts: [
    {
      id: 'bathhouse-motif',
      title: 'Bathhouse Architecture',
      description: 'Inspired by Dogo Onsen.',
      tags: ['bathhouse'],
      timestamps: [{ time: 120, endTime: 180, label: 'Crossing the bridge' }],
      videos: [],
      links: [
        {
          url: 'https://www.bfi.org.uk/example',
          title: 'BFI Analysis',
          type: 'article',
        },
      ],
    },
  ],
};

function makeEnv(overrides: Partial<WorkerEnv> = {}): WorkerEnv {
  return {
    TURNSTILE_SECRET_KEY: 'test-turnstile-secret',
    GITHUB_APP_ID: '12345',
    GITHUB_APP_PRIVATE_KEY: testPrivateKeyPem,
    GITHUB_INSTALLATION_ID: '67890',
    GITHUB_OWNER: 'BeksOmega',
    GITHUB_REPO: 'layered-cinema',
    GITHUB_BASE_BRANCH: 'main',
    ALLOWED_ORIGIN: 'https://beksomega.github.io',
    RATE_LIMIT_MAX: '5',
    RATE_LIMIT_WINDOW_SECONDS: '3600',
    ...overrides,
  };
}

function makeSubmitRequest(
  payload: Record<string, unknown>,
  headers: Record<string, string> = {},
): Request {
  return new Request('https://worker.example.com/api/submit', {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      Origin: 'https://beksomega.github.io',
      'CF-Connecting-IP': '203.0.113.10',
      ...headers,
    },
    body: JSON.stringify(payload),
  });
}

beforeAll(async () => {
  const keyPair = await crypto.subtle.generateKey(
    {
      name: 'RSASSA-PKCS1-v1_5',
      modulusLength: 2048,
      publicExponent: new Uint8Array([1, 0, 1]),
      hash: 'SHA-256',
    },
    true,
    ['sign', 'verify'],
  );
  const exported = await crypto.subtle.exportKey('pkcs8', keyPair.privateKey);
  const b64 = bytesToBase64(new Uint8Array(exported));
  testPrivateKeyPem = `-----BEGIN PRIVATE KEY-----\n${b64}\n-----END PRIVATE KEY-----`;
});

beforeEach(() => {
  resetMemoryRateLimitStore();
});

describe('Cloudflare Worker wiki submission endpoint', () => {
  it('handles CORS preflight and health check', async () => {
    const worker = createWorkerHandler();
    const env = makeEnv();

    const optRes = await worker.fetch(
      new Request('https://worker.example.com/api/submit', {
        method: 'OPTIONS',
        headers: { Origin: 'https://beksomega.github.io' },
      }),
      env,
    );
    expect(optRes.status).toBe(204);
    expect(optRes.headers.get('Access-Control-Allow-Origin')).toBe(
      'https://beksomega.github.io',
    );

    const healthRes = await worker.fetch(
      new Request('https://worker.example.com/api/health', { method: 'GET' }),
      env,
    );
    expect(healthRes.status).toBe(200);
  });

  it('rejects disallowed origins with 403', async () => {
    const worker = createWorkerHandler();
    const res = await worker.fetch(
      makeSubmitRequest(
        { slug: 'spirited-away', film: validFilm, turnstileToken: 'tok' },
        { Origin: 'https://evil.example.com' },
      ),
      makeEnv(),
    );
    expect(res.status).toBe(403);
  });

  it('enforces per-IP rate limits with 429 and Retry-After', async () => {
    const mockFetch = vi.fn().mockImplementation(() =>
      Promise.resolve(
        new Response(
          JSON.stringify({ success: false, 'error-codes': ['invalid'] }),
          {
            status: 200,
          },
        ),
      ),
    );
    const worker = createWorkerHandler({ fetchImpl: mockFetch });
    const env = makeEnv({ RATE_LIMIT_MAX: '2' });

    const r1 = await worker.fetch(
      makeSubmitRequest({ slug: 'a', film: validFilm, turnstileToken: 'bad' }),
      env,
    );
    expect(r1.status).toBe(403);

    const r2 = await worker.fetch(
      makeSubmitRequest({ slug: 'a', film: validFilm, turnstileToken: 'bad' }),
      env,
    );
    expect(r2.status).toBe(403);

    const r3 = await worker.fetch(
      makeSubmitRequest({ slug: 'a', film: validFilm, turnstileToken: 'bad' }),
      env,
    );
    expect(r3.status).toBe(429);
    expect(Number(r3.headers.get('Retry-After'))).toBeGreaterThan(0);
  });

  it('rejects invalid slugs and unsafe URLs with 400 after Turnstile passes', async () => {
    const mockFetch = vi
      .fn()
      .mockResolvedValue(
        new Response(JSON.stringify({ success: true }), { status: 200 }),
      );
    const worker = createWorkerHandler({ fetchImpl: mockFetch });

    const res = await worker.fetch(
      makeSubmitRequest({
        slug: '../.github/workflows/pwn',
        film: {
          ...validFilm,
          artifacts: [
            {
              ...validFilm.artifacts[0],
              links: [{ url: 'http://bit.ly/spam', title: 'Spam' }],
            },
          ],
        },
        turnstileToken: 'valid-token',
      }),
      makeEnv(),
    );

    expect(res.status).toBe(400);
    const body = (await res.json()) as { issues: Array<{ path: string }> };
    expect(body.issues.some((i) => i.path === 'slug')).toBe(true);
  });

  it('creates a branch, commits data/<slug>.json5, and opens a PR on valid submission', async () => {
    const mockFetch = vi.fn(
      async (input: RequestInfo | URL, init?: RequestInit) => {
        const url = String(input);
        if (url.includes('turnstile/v0/siteverify')) {
          return new Response(JSON.stringify({ success: true }), {
            status: 200,
          });
        }
        if (url.includes('/app/installations/67890/access_tokens')) {
          return new Response(JSON.stringify({ token: 'ghs_inst_token' }), {
            status: 201,
          });
        }
        if (url.endsWith('/git/ref/heads/main')) {
          return new Response(
            JSON.stringify({ object: { sha: 'base-sha-123' } }),
            { status: 200 },
          );
        }
        if (
          url.includes('/contents/data/spirited-away.json5?ref=base-sha-123')
        ) {
          return new Response(JSON.stringify({ message: 'Not Found' }), {
            status: 404,
          });
        }
        if (url.endsWith('/git/refs') && init?.method === 'POST') {
          return new Response(
            JSON.stringify({ ref: 'refs/heads/wiki/spirited-away' }),
            {
              status: 201,
            },
          );
        }
        if (
          url.endsWith('/contents/data/spirited-away.json5') &&
          init?.method === 'PUT'
        ) {
          return new Response(
            JSON.stringify({ commit: { sha: 'commit-sha-456' } }),
            {
              status: 201,
            },
          );
        }
        if (url.endsWith('/pulls') && init?.method === 'POST') {
          return new Response(
            JSON.stringify({
              html_url: 'https://github.com/BeksOmega/layered-cinema/pull/42',
              number: 42,
            }),
            { status: 201 },
          );
        }
        return new Response(`Unexpected URL: ${url}`, { status: 500 });
      },
    );

    const worker = createWorkerHandler({ fetchImpl: mockFetch });
    const res = await worker.fetch(
      makeSubmitRequest({
        slug: 'spirited-away',
        film: validFilm,
        summary: 'Add Spirited Away bathhouse motif',
        turnstileToken: 'valid-token',
      }),
      makeEnv(),
    );

    expect(res.status).toBe(201);
    const data = (await res.json()) as {
      prUrl: string;
      prNumber: number;
      path: string;
      branch: string;
    };
    expect(data.prNumber).toBe(42);
    expect(data.prUrl).toBe(
      'https://github.com/BeksOmega/layered-cinema/pull/42',
    );
    expect(data.path).toBe('data/spirited-away.json5');
    expect(data.branch).toMatch(/^wiki\/spirited-away-/);
  });

  it('returns 409 when submitted film matches existing file on main', async () => {
    const existingContent = serializeFilmJson5(FilmSchema.parse(validFilm));
    const b64 = btoa(existingContent);

    const mockFetch = vi.fn(async (input: RequestInfo | URL) => {
      const url = String(input);
      if (url.includes('turnstile/v0/siteverify')) {
        return new Response(JSON.stringify({ success: true }), { status: 200 });
      }
      if (url.includes('/access_tokens')) {
        return new Response(JSON.stringify({ token: 'ghs_inst_token' }), {
          status: 201,
        });
      }
      if (url.endsWith('/git/ref/heads/main')) {
        return new Response(
          JSON.stringify({ object: { sha: 'base-sha-123' } }),
          { status: 200 },
        );
      }
      if (url.includes('/contents/data/spirited-away.json5?ref=base-sha-123')) {
        return new Response(
          JSON.stringify({ sha: 'existing-blob-sha', content: b64 }),
          { status: 200 },
        );
      }
      return new Response('Unexpected', { status: 500 });
    });

    const worker = createWorkerHandler({ fetchImpl: mockFetch });
    const res = await worker.fetch(
      makeSubmitRequest({
        slug: 'spirited-away',
        film: validFilm,
        turnstileToken: 'valid-token',
      }),
      makeEnv(),
    );

    expect(res.status).toBe(409);
  });

  it('neutralizes user-controlled summary and filmTitle in commit message, PR title, and PR body', async () => {
    let commitPayload: { message?: string } = {};
    let prPayload: { title?: string; body?: string } = {};

    const mockFetch = vi.fn(
      async (input: RequestInfo | URL, init?: RequestInit) => {
        const url = String(input);
        if (url.includes('turnstile/v0/siteverify')) {
          return new Response(JSON.stringify({ success: true }), {
            status: 200,
          });
        }
        if (url.includes('/access_tokens')) {
          return new Response(JSON.stringify({ token: 'ghs_inst_token' }), {
            status: 201,
          });
        }
        if (url.endsWith('/git/ref/heads/main')) {
          return new Response(
            JSON.stringify({ object: { sha: 'base-sha-123' } }),
            { status: 200 },
          );
        }
        if (
          url.includes('/contents/data/spirited-away.json5?ref=base-sha-123')
        ) {
          return new Response(JSON.stringify({ message: 'Not Found' }), {
            status: 404,
          });
        }
        if (url.endsWith('/git/refs') && init?.method === 'POST') {
          return new Response(JSON.stringify({ ref: 'refs/heads/wiki/test' }), {
            status: 201,
          });
        }
        if (
          url.endsWith('/contents/data/spirited-away.json5') &&
          init?.method === 'PUT'
        ) {
          commitPayload = JSON.parse(String(init.body));
          return new Response(JSON.stringify({ commit: { sha: 'c1' } }), {
            status: 201,
          });
        }
        if (url.endsWith('/pulls') && init?.method === 'POST') {
          prPayload = JSON.parse(String(init.body));
          return new Response(
            JSON.stringify({
              html_url: 'https://github.com/BeksOmega/layered-cinema/pull/43',
              number: 43,
            }),
            { status: 201 },
          );
        }
        return new Response(`Unexpected URL: ${url}`, { status: 500 });
      },
    );

    const worker = createWorkerHandler({ fetchImpl: mockFetch });
    const res = await worker.fetch(
      makeSubmitRequest({
        slug: 'spirited-away',
        film: {
          ...validFilm,
          title:
            'Spirited\nAway @admin Fixes #12 GH-34 https://github.com/BeksOmega/layered-cinema/issues/56',
        },
        summary: 'Hey @octocat\nFixes #12\n```',
        turnstileToken: 'valid-token',
      }),
      makeEnv(),
    );

    expect(res.status).toBe(201);
    expect(commitPayload.message).not.toContain('\n');
    expect(commitPayload.message).toContain('@\u200badmin');
    expect(commitPayload.message).toContain('#\u200b12');
    expect(commitPayload.message).toContain('GH-\u200b34');
    expect(commitPayload.message).toContain(
      'https://\u200bgithub.com/BeksOmega/layered-cinema/issues/56',
    );
    expect(prPayload.title).not.toContain('\n');
    expect(prPayload.title).toContain('@\u200badmin');
    expect(prPayload.title).toContain('#\u200b12');
    expect(prPayload.title).toContain('GH-\u200b34');
    expect(prPayload.title).toContain(
      'https://\u200bgithub.com/BeksOmega/layered-cinema/issues/56',
    );
    expect(prPayload.body).toContain(
      '- **Film:** Spirited Away @\u200badmin Fixes #\u200b12 GH-\u200b34 https://\u200bgithub.com/BeksOmega/layered-cinema/issues/56',
    );
    expect(prPayload.body).toContain(
      '### Contributor Summary\n\n    Hey @octocat\n    Fixes #12\n    ```',
    );
  });

  it('rejects oversized Content-Length header with 413 before buffering body', async () => {
    const worker = createWorkerHandler();
    const res = await worker.fetch(
      makeSubmitRequest(
        { slug: 'spirited-away', film: validFilm, turnstileToken: 'tok' },
        { 'Content-Length': String(200 * 1024) },
      ),
      makeEnv(),
    );

    expect(res.status).toBe(413);
    expect(res.headers.get('Access-Control-Allow-Origin')).toBe(
      'https://beksomega.github.io',
    );
  });

  it('logs and masks internal GitHub errors with a fixed 502 response', async () => {
    const errorSpy = vi.spyOn(console, 'error').mockImplementation(() => {});
    const mockFetch = vi.fn(async (input: RequestInfo | URL) => {
      const url = String(input);
      if (url.includes('turnstile/v0/siteverify')) {
        return new Response(JSON.stringify({ success: true }), { status: 200 });
      }
      if (url.includes('/access_tokens')) {
        return new Response('secret internal GitHub error details', {
          status: 401,
        });
      }
      return new Response('Unexpected', { status: 500 });
    });

    const worker = createWorkerHandler({ fetchImpl: mockFetch });
    const res = await worker.fetch(
      makeSubmitRequest({
        slug: 'spirited-away',
        film: validFilm,
        turnstileToken: 'valid-token',
      }),
      makeEnv(),
    );

    expect(res.status).toBe(502);
    const body = (await res.json()) as { error: string };
    expect(body.error).toBe('GitHub submission failed');
    expect(errorSpy).toHaveBeenCalled();
    errorSpy.mockRestore();
  });

  it('returns JSON 500 with CORS headers when Turnstile or KV throws unexpectedly', async () => {
    const errorSpy = vi.spyOn(console, 'error').mockImplementation(() => {});
    const mockFetch = vi
      .fn()
      .mockRejectedValue(new Error('network failure contacting siteverify'));

    const worker = createWorkerHandler({ fetchImpl: mockFetch });
    const res = await worker.fetch(
      makeSubmitRequest({
        slug: 'spirited-away',
        film: validFilm,
        turnstileToken: 'valid-token',
      }),
      makeEnv(),
    );

    expect(res.status).toBe(500);
    expect(res.headers.get('Access-Control-Allow-Origin')).toBe(
      'https://beksomega.github.io',
    );
    const body = (await res.json()) as { error: string };
    expect(body.error).toBe('Internal server error');
    expect(errorSpy).toHaveBeenCalled();
    errorSpy.mockRestore();
  });
});
