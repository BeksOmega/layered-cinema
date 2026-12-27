import type { CreatePrResult } from './types';

const GITHUB_API_BASE = 'https://api.github.com';

export function bytesToBase64(bytes: Uint8Array): string {
  let binary = '';
  for (let i = 0; i < bytes.length; i++) {
    binary += String.fromCharCode(bytes[i]);
  }
  return btoa(binary);
}

function base64ToBytes(b64: string): Uint8Array {
  const binary = atob(b64.replace(/\s+/g, ''));
  const bytes = new Uint8Array(binary.length);
  for (let i = 0; i < binary.length; i++) {
    bytes[i] = binary.charCodeAt(i);
  }
  return bytes;
}

function base64UrlEncode(bytes: Uint8Array): string {
  return bytesToBase64(bytes)
    .replace(/\+/g, '-')
    .replace(/\//g, '_')
    .replace(/=+$/g, '');
}

function base64EncodeUtf8(text: string): string {
  return bytesToBase64(new TextEncoder().encode(text));
}

function base64DecodeToUtf8(b64: string): string {
  return new TextDecoder().decode(base64ToBytes(b64));
}

function pemToBytes(pem: string): { bytes: Uint8Array; isPkcs1: boolean } {
  const normalized = pem.replace(/\\n/g, '\n').trim();
  const isPkcs1 = normalized.includes('BEGIN RSA PRIVATE KEY');
  const b64 = normalized
    .replace(/-----BEGIN [A-Z ]+-----/g, '')
    .replace(/-----END [A-Z ]+-----/g, '');
  return { bytes: base64ToBytes(b64), isPkcs1 };
}

function sanitizeTitleText(text: string): string {
  return text
    .replace(/\s+/g, ' ')
    .trim()
    .replace(/([@#]|\bGH-|:\/\/)/gi, '$1\u200b');
}

function encodeDerLength(len: number): Uint8Array {
  if (len < 0x80) return new Uint8Array([len]);
  const bytes: number[] = [];
  let remaining = len;
  while (remaining > 0) {
    bytes.unshift(remaining & 0xff);
    remaining >>= 8;
  }
  return new Uint8Array([0x80 | bytes.length, ...bytes]);
}

function concatBytes(...chunks: Uint8Array[]): Uint8Array {
  const total = chunks.reduce((sum, c) => sum + c.length, 0);
  const out = new Uint8Array(total);
  let offset = 0;
  for (const c of chunks) {
    out.set(c, offset);
    offset += c.length;
  }
  return out;
}

/**
 * Wraps a PKCS#1 RSAPrivateKey DER buffer into a PKCS#8 PrivateKeyInfo DER buffer
 * so Web Crypto `importKey('pkcs8', ...)` accepts standard GitHub App `.pem` keys.
 */
function wrapPkcs1InPkcs8(pkcs1: Uint8Array): Uint8Array {
  // Version INTEGER 0
  const version = new Uint8Array([0x02, 0x01, 0x00]);
  // AlgorithmIdentifier: SEQUENCE { OID 1.2.840.113549.1.1.1 (rsaEncryption), NULL }
  const algorithmId = new Uint8Array([
    0x30, 0x0d, 0x06, 0x09, 0x2a, 0x86, 0x48, 0x86, 0xf7, 0x0d, 0x01, 0x01,
    0x01, 0x05, 0x00,
  ]);
  // PrivateKey OCTET STRING wrapping pkcs1
  const octetString = concatBytes(
    new Uint8Array([0x04]),
    encodeDerLength(pkcs1.length),
    pkcs1,
  );
  const body = concatBytes(version, algorithmId, octetString);
  return concatBytes(
    new Uint8Array([0x30]),
    encodeDerLength(body.length),
    body,
  );
}

/**
 * Generates a short-lived RS256 JWT for GitHub App authentication using Web Crypto.
 */
export async function createGitHubAppJwt(
  appId: string,
  privateKeyPem: string,
  nowSeconds = Math.floor(Date.now() / 1000),
): Promise<string> {
  const header = base64UrlEncode(
    new TextEncoder().encode(JSON.stringify({ alg: 'RS256', typ: 'JWT' })),
  );
  const payload = base64UrlEncode(
    new TextEncoder().encode(
      JSON.stringify({
        iat: nowSeconds - 60,
        exp: nowSeconds + 540,
        iss: appId,
      }),
    ),
  );
  const signingInput = `${header}.${payload}`;

  const { bytes, isPkcs1 } = pemToBytes(privateKeyPem);
  const pkcs8Bytes = isPkcs1 ? wrapPkcs1InPkcs8(bytes) : bytes;

  const key = await crypto.subtle.importKey(
    'pkcs8',
    pkcs8Bytes.buffer as ArrayBuffer,
    { name: 'RSASSA-PKCS1-v1_5', hash: 'SHA-256' },
    false,
    ['sign'],
  );

  const signature = await crypto.subtle.sign(
    'RSASSA-PKCS1-v1_5',
    key,
    new TextEncoder().encode(signingInput),
  );

  return `${signingInput}.${base64UrlEncode(new Uint8Array(signature))}`;
}

async function githubFetch(
  path: string,
  token: string,
  init: RequestInit = {},
  fetchImpl: typeof fetch = fetch,
): Promise<Response> {
  return fetchImpl(`${GITHUB_API_BASE}${path}`, {
    ...init,
    headers: {
      Accept: 'application/vnd.github+json',
      Authorization: `Bearer ${token}`,
      'User-Agent': 'layered-cinema-wiki-worker',
      'X-GitHub-Api-Version': '2022-11-28',
      ...(init.body ? { 'Content-Type': 'application/json' } : {}),
      ...(init.headers ?? {}),
    },
  });
}

export async function getInstallationAccessToken(
  appJwt: string,
  installationId: string,
  fetchImpl: typeof fetch = fetch,
): Promise<string> {
  const res = await githubFetch(
    `/app/installations/${encodeURIComponent(installationId)}/access_tokens`,
    appJwt,
    { method: 'POST' },
    fetchImpl,
  );

  if (!res.ok) {
    const text = await res.text();
    throw new Error(
      `Failed to obtain GitHub installation token (${res.status}): ${text}`,
    );
  }

  const data = (await res.json()) as { token?: string };
  if (!data.token) {
    throw new Error('GitHub installation token response missing token');
  }
  return data.token;
}

export interface CreateFilmPrOptions {
  owner: string;
  repo: string;
  baseBranch: string;
  slug: string;
  filmTitle: string;
  json5Content: string;
  summary?: string;
  installationToken: string;
  fetchImpl?: typeof fetch;
}

export async function createFilmPullRequest(
  opts: CreateFilmPrOptions,
): Promise<CreatePrResult> {
  const fetchImpl = opts.fetchImpl ?? fetch;
  const filePath = `data/${opts.slug}.json5`;
  const repoPrefix = `/repos/${encodeURIComponent(opts.owner)}/${encodeURIComponent(opts.repo)}`;

  // 1. Get base branch HEAD SHA
  const refRes = await githubFetch(
    `${repoPrefix}/git/ref/heads/${encodeURIComponent(opts.baseBranch)}`,
    opts.installationToken,
    { method: 'GET' },
    fetchImpl,
  );
  if (!refRes.ok) {
    throw new Error(`Failed to read base branch ref (${refRes.status})`);
  }
  const refData = (await refRes.json()) as { object?: { sha?: string } };
  const baseSha = refData.object?.sha;
  if (!baseSha) {
    throw new Error('Base branch SHA missing from GitHub response');
  }

  // 2. Check if file already exists at baseSha
  let existingSha: string | undefined;
  const existingRes = await githubFetch(
    `${repoPrefix}/contents/${filePath}?ref=${baseSha}`,
    opts.installationToken,
    { method: 'GET' },
    fetchImpl,
  );

  if (existingRes.ok) {
    const existingData = (await existingRes.json()) as {
      sha?: string;
      content?: string;
    };
    existingSha = existingData.sha;
    if (existingData.content) {
      const existingContent = base64DecodeToUtf8(existingData.content);
      if (existingContent === opts.json5Content) {
        return { noOp: true, path: filePath };
      }
    }
  } else if (existingRes.status !== 404) {
    throw new Error(`Failed to check existing file (${existingRes.status})`);
  }

  // 3. Create branch for this wiki submission
  const suffix = `${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 7)}`;
  const branch = `wiki/${opts.slug}-${suffix}`;
  const createBranchRes = await githubFetch(
    `${repoPrefix}/git/refs`,
    opts.installationToken,
    {
      method: 'POST',
      body: JSON.stringify({
        ref: `refs/heads/${branch}`,
        sha: baseSha,
      }),
    },
    fetchImpl,
  );
  if (!createBranchRes.ok) {
    throw new Error(`Failed to create branch (${createBranchRes.status})`);
  }

  // 4. Create or update data/<slug>.json5 on the new branch
  const actionVerb = existingSha ? 'Update' : 'Add';
  const safeTitle = sanitizeTitleText(opts.filmTitle);
  const commitMessage = `data(${opts.slug}): ${actionVerb.toLowerCase()} ${safeTitle}`;
  const putRes = await githubFetch(
    `${repoPrefix}/contents/${filePath}`,
    opts.installationToken,
    {
      method: 'PUT',
      body: JSON.stringify({
        message: commitMessage,
        content: base64EncodeUtf8(opts.json5Content),
        branch,
        ...(existingSha ? { sha: existingSha } : {}),
      }),
    },
    fetchImpl,
  );
  if (!putRes.ok) {
    throw new Error(`Failed to commit ${filePath} (${putRes.status})`);
  }

  // 5. Open pull request against baseBranch
  const prTitle = `${actionVerb} film data: ${safeTitle} (${opts.slug})`;
  const summaryLines = opts.summary
    ? [
        '',
        '### Contributor Summary',
        '',
        opts.summary.replace(/\r\n?/g, '\n').replace(/^/gm, '    '),
      ]
    : [];
  const prBody = [
    `Automated submission from the **Layered Cinema Visual Wiki Editor**.`,
    '',
    `- **File:** \`${filePath}\``,
    `- **Film:** ${safeTitle}`,
    ...summaryLines,
    '',
    'This PR touches only `data/*.json5` and is eligible for automatic validation and squash-merge.',
  ].join('\n');

  const prRes = await githubFetch(
    `${repoPrefix}/pulls`,
    opts.installationToken,
    {
      method: 'POST',
      body: JSON.stringify({
        title: prTitle,
        head: branch,
        base: opts.baseBranch,
        body: prBody,
      }),
    },
    fetchImpl,
  );
  if (!prRes.ok) {
    throw new Error(`Failed to create pull request (${prRes.status})`);
  }

  const prData = (await prRes.json()) as { html_url?: string; number?: number };
  return {
    prUrl: prData.html_url ?? '',
    prNumber: prData.number ?? 0,
    branch,
    path: filePath,
  };
}
