import JSON5 from 'json5';
import { resolveDataBaseUrl } from '@/lib/dataConfig';
import { parseFilmIndex } from '@/lib/filmIndex';
import { type Film, FilmSchema, SAFE_FILM_FILENAME_RE } from '@/lib/schema';

export interface FilmCatalogEntry {
  videoId: string;
  filename: string;
  slug: string;
}

export interface SubmitFilmRequest {
  slug: string;
  film: Film;
  summary?: string;
  turnstileToken: string;
}

export interface SubmitFilmResponse {
  prUrl: string;
  prNumber: number;
  branch: string;
  path: string;
}

export function getEditorDataBaseUrl(): string {
  return resolveDataBaseUrl(import.meta.env.VITE_DATA_BASE_URL);
}

export function getSubmitApiUrl(): string {
  return (import.meta.env.VITE_SUBMIT_API_URL ?? '').trim().replace(/\/+$/, '');
}

export function getTurnstileSiteKey(): string {
  return (import.meta.env.VITE_TURNSTILE_SITE_KEY ?? '').trim();
}

export async function fetchFilmCatalog(
  dataBaseUrl = getEditorDataBaseUrl(),
  fetchImpl: typeof fetch = fetch,
): Promise<FilmCatalogEntry[]> {
  const res = await fetchImpl(`${dataBaseUrl}/index.json`);
  if (!res.ok) {
    throw new Error(`Failed to fetch film index (${res.status})`);
  }
  const index = parseFilmIndex(await res.json());
  return Object.entries(index)
    .map(([videoId, filename]) => ({
      videoId,
      filename,
      slug: filename.replace(/\.json5$/i, ''),
    }))
    .sort((a, b) => a.slug.localeCompare(b.slug));
}

export async function fetchFilmByFilename(
  filename: string,
  dataBaseUrl = getEditorDataBaseUrl(),
  fetchImpl: typeof fetch = fetch,
): Promise<Film> {
  if (!SAFE_FILM_FILENAME_RE.test(filename)) {
    throw new Error(`Invalid film filename: ${filename}`);
  }
  const res = await fetchImpl(`${dataBaseUrl}/${filename}`);
  if (!res.ok) {
    throw new Error(`Failed to fetch ${filename} (${res.status})`);
  }
  const parsed = JSON5.parse(await res.text());
  return FilmSchema.parse(parsed);
}

export async function submitFilmEdit(
  payload: SubmitFilmRequest,
  apiUrl = getSubmitApiUrl(),
  fetchImpl: typeof fetch = fetch,
): Promise<SubmitFilmResponse> {
  if (!apiUrl) {
    throw new Error(
      'Submission endpoint is not configured (VITE_SUBMIT_API_URL). Download the .json5 file to submit manually.',
    );
  }
  const endpoint = apiUrl.endsWith('/api/submit')
    ? apiUrl
    : `${apiUrl}/api/submit`;
  const res = await fetchImpl(endpoint, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(payload),
  });

  const raw = await res.json().catch(() => null);
  const data =
    raw && typeof raw === 'object' ? (raw as Record<string, unknown>) : {};
  if (!res.ok) {
    const message =
      typeof data.error === 'string'
        ? data.error
        : `Submission failed (${res.status})`;
    throw new Error(message);
  }

  if (typeof data.prUrl !== 'string' || typeof data.prNumber !== 'number') {
    throw new Error('Submission endpoint returned an unexpected response');
  }

  return {
    prUrl: data.prUrl,
    prNumber: data.prNumber,
    branch: String(data.branch ?? ''),
    path: String(data.path ?? ''),
  };
}
