import {
  serializeFilmJson5,
  validateSubmissionSafety,
} from '../../src/lib/submissionSafety';
import {
  createFilmPullRequest,
  createGitHubAppJwt,
  getInstallationAccessToken,
} from './github';
import { checkIpRateLimit } from './rateLimit';
import { verifyTurnstileToken } from './turnstile';
import type { SubmitRequestBody, WorkerEnv } from './types';

const MAX_REQUEST_BODY_BYTES = 128 * 1024; // 128 KB
const MAX_SUMMARY_LENGTH = 300;

function resolveAllowedOrigins(raw?: string): string[] {
  if (!raw?.trim()) return ['https://beksomega.github.io'];
  return raw
    .split(',')
    .map((o) => o.trim().replace(/\/+$/, ''))
    .filter(Boolean);
}

function getCorsHeaders(
  origin: string | null,
  allowedOrigins: string[],
): Record<string, string> {
  const allowOrigin = allowedOrigins.includes('*')
    ? '*'
    : origin && allowedOrigins.includes(origin)
      ? origin
      : (allowedOrigins[0] ?? 'https://beksomega.github.io');

  return {
    'Access-Control-Allow-Origin': allowOrigin,
    'Access-Control-Allow-Methods': 'GET, POST, OPTIONS',
    'Access-Control-Allow-Headers': 'Content-Type',
    Vary: 'Origin',
  };
}

function jsonResponse(
  body: Record<string, unknown>,
  status: number,
  corsHeaders: Record<string, string>,
  extraHeaders: Record<string, string> = {},
): Response {
  return new Response(JSON.stringify(body), {
    status,
    headers: {
      'Content-Type': 'application/json; charset=utf-8',
      ...corsHeaders,
      ...extraHeaders,
    },
  });
}

function getClientIp(request: Request): string {
  return request.headers.get('CF-Connecting-IP')?.trim() || 'unknown';
}

export interface WorkerDeps {
  fetchImpl?: typeof fetch;
  nowMs?: () => number;
}

export function createWorkerHandler(deps: WorkerDeps = {}) {
  const fetchImpl = deps.fetchImpl ?? fetch;

  return {
    async fetch(request: Request, env: WorkerEnv): Promise<Response> {
      const url = new URL(request.url);
      const origin = request.headers.get('Origin');
      const allowedOrigins = resolveAllowedOrigins(env.ALLOWED_ORIGIN);
      const corsHeaders = getCorsHeaders(origin, allowedOrigins);

      if (request.method === 'OPTIONS') {
        return new Response(null, { status: 204, headers: corsHeaders });
      }

      if (request.method === 'GET' && url.pathname === '/api/health') {
        return jsonResponse(
          { ok: true, service: 'layered-cinema-wiki-worker' },
          200,
          corsHeaders,
        );
      }

      if (request.method !== 'POST' || url.pathname !== '/api/submit') {
        return jsonResponse({ error: 'Not found' }, 404, corsHeaders);
      }

      try {
        // Enforce Origin allowlist for browser submissions
        if (
          origin &&
          !allowedOrigins.includes('*') &&
          !allowedOrigins.includes(origin)
        ) {
          return jsonResponse(
            { error: 'Origin not allowed' },
            403,
            corsHeaders,
          );
        }

        // Check Content-Length / raw body size
        if (
          Number(request.headers.get('Content-Length')) > MAX_REQUEST_BODY_BYTES
        ) {
          return jsonResponse(
            { error: 'Request payload too large' },
            413,
            corsHeaders,
          );
        }
        const rawText = await request.text();
        const rawBytes = new TextEncoder().encode(rawText).length;
        if (rawBytes > MAX_REQUEST_BODY_BYTES) {
          return jsonResponse(
            {
              error: `Request payload exceeds ${MAX_REQUEST_BODY_BYTES} bytes`,
            },
            413,
            corsHeaders,
          );
        }

        // IP rate limiting
        const clientIp = getClientIp(request);
        const maxRequests = Math.max(1, Number(env.RATE_LIMIT_MAX) || 10);
        const windowSeconds = Math.max(
          60,
          Number(env.RATE_LIMIT_WINDOW_SECONDS) || 3600,
        );
        const rateLimit = await checkIpRateLimit(clientIp, {
          maxRequests,
          windowSeconds,
          kv: env.RATE_LIMIT_KV,
          nowMs: deps.nowMs?.(),
        });

        if (!rateLimit.allowed) {
          return jsonResponse(
            {
              error: `Rate limit exceeded. Please try again in ${rateLimit.retryAfterSeconds} seconds.`,
            },
            429,
            corsHeaders,
            { 'Retry-After': String(rateLimit.retryAfterSeconds) },
          );
        }

        // Parse JSON body
        let body: SubmitRequestBody;
        try {
          body = JSON.parse(rawText) as SubmitRequestBody;
        } catch {
          return jsonResponse(
            { error: 'Invalid JSON request body' },
            400,
            corsHeaders,
          );
        }

        if (!body || typeof body !== 'object') {
          return jsonResponse(
            { error: 'Request body must be a JSON object' },
            400,
            corsHeaders,
          );
        }

        // Verify Cloudflare Turnstile token
        if (!env.TURNSTILE_SECRET_KEY) {
          return jsonResponse(
            {
              error: 'Server misconfiguration: TURNSTILE_SECRET_KEY is not set',
            },
            500,
            corsHeaders,
          );
        }

        const turnstileToken =
          typeof body.turnstileToken === 'string' ? body.turnstileToken : '';
        const turnstile = await verifyTurnstileToken(
          turnstileToken,
          env.TURNSTILE_SECRET_KEY,
          clientIp === 'unknown' ? null : clientIp,
          fetchImpl,
        );

        if (!turnstile.success) {
          return jsonResponse(
            {
              error: 'Turnstile verification failed',
              codes: turnstile.errorCodes,
            },
            403,
            corsHeaders,
          );
        }

        // Validate slug, FilmSchema, and URL/size safety rules
        const slug = typeof body.slug === 'string' ? body.slug.trim() : '';
        const validation = validateSubmissionSafety(body.film, slug);
        if (!validation.valid || !validation.film) {
          return jsonResponse(
            {
              error: 'Film validation failed',
              issues: validation.issues,
            },
            400,
            corsHeaders,
          );
        }

        const summary =
          typeof body.summary === 'string'
            ? body.summary.trim().slice(0, MAX_SUMMARY_LENGTH)
            : undefined;

        // Authenticate GitHub App and open PR
        if (
          !env.GITHUB_APP_ID ||
          !env.GITHUB_APP_PRIVATE_KEY ||
          !env.GITHUB_INSTALLATION_ID
        ) {
          return jsonResponse(
            {
              error:
                'Server misconfiguration: GitHub App credentials are not set',
            },
            500,
            corsHeaders,
          );
        }

        try {
          const appJwt = await createGitHubAppJwt(
            env.GITHUB_APP_ID,
            env.GITHUB_APP_PRIVATE_KEY,
          );
          const installationToken = await getInstallationAccessToken(
            appJwt,
            env.GITHUB_INSTALLATION_ID,
            fetchImpl,
          );

          const json5Content = serializeFilmJson5(validation.film);
          const prResult = await createFilmPullRequest({
            owner: env.GITHUB_OWNER || 'BeksOmega',
            repo: env.GITHUB_REPO || 'layered-cinema',
            baseBranch: env.GITHUB_BASE_BRANCH || 'main',
            slug,
            filmTitle: validation.film.title,
            json5Content,
            summary,
            installationToken,
            fetchImpl,
          });

          if (prResult.noOp) {
            return jsonResponse(
              {
                error: `No changes detected compared to existing ${prResult.path}`,
                path: prResult.path,
              },
              409,
              corsHeaders,
            );
          }

          return jsonResponse(
            {
              prUrl: prResult.prUrl,
              prNumber: prResult.prNumber,
              branch: prResult.branch,
              path: prResult.path,
            },
            201,
            corsHeaders,
          );
        } catch (err) {
          console.error(err);
          return jsonResponse(
            { error: 'GitHub submission failed' },
            502,
            corsHeaders,
          );
        }
      } catch (err) {
        console.error(err);
        return jsonResponse(
          { error: 'Internal server error' },
          500,
          corsHeaders,
        );
      }
    },
  };
}

export default createWorkerHandler();
