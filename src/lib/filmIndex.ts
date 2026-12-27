import JSON5 from 'json5';
import { resolveDataBaseUrl } from './dataConfig';
import { type Film, FilmSchema } from './schema';

const DATA_BASE_URL = resolveDataBaseUrl(import.meta.env.VITE_DATA_BASE_URL);
const DATA_BASE_PARSED = new URL(`${DATA_BASE_URL}/`);
const DATA_ORIGIN = DATA_BASE_PARSED.origin;
const DATA_PATH_PREFIX = DATA_BASE_PARSED.pathname;
const SAFE_FILM_FILENAME_RE = /^[a-zA-Z0-9._-]+\.json5$/;

let indexFetch: Promise<Record<string, string>> | null = null;

function isSafeFilmFilename(value: unknown): value is string {
  return (
    typeof value === 'string' &&
    SAFE_FILM_FILENAME_RE.test(value) &&
    !value.includes('..') &&
    !value.includes('/') &&
    !value.includes('\\') &&
    !value.includes('?') &&
    !value.includes('#')
  );
}

function parseFilmIndex(raw: unknown): Record<string, string> {
  const validated: Record<string, string> = Object.create(null);
  if (typeof raw !== 'object' || raw === null || Array.isArray(raw)) {
    console.error('[layered-cinema] Film index is not a plain object:', raw);
    return validated;
  }

  for (const [videoId, filename] of Object.entries(raw)) {
    if (!isSafeFilmFilename(filename)) {
      console.error(
        '[layered-cinema] Ignoring invalid film index entry:',
        videoId,
        filename,
      );
      continue;
    }
    validated[videoId] = filename;
  }

  return validated;
}

function getIndex(): Promise<Record<string, string>> {
  if (!indexFetch) {
    const url = `${DATA_BASE_URL}/index.json`;
    console.log('[layered-cinema] Fetching film index:', url);
    indexFetch = fetch(url)
      .then((r) => {
        if (!r.ok) {
          console.error(
            '[layered-cinema] Film index fetch failed:',
            r.status,
            r.statusText,
          );
          return Object.create(null) as Record<string, string>;
        }
        return r.json().then(parseFilmIndex);
      })
      .then((index) => {
        console.log(
          '[layered-cinema] Film index loaded, entries:',
          Object.keys(index).length,
          index,
        );
        return index;
      })
      .catch((err) => {
        console.error('[layered-cinema] Film index fetch error:', err);
        return Object.create(null) as Record<string, string>;
      });
  }
  return indexFetch;
}

export function extractYoutubeVideoId(url: string): string | null {
  const match = url.match(/[?&]v=([\w-]+)/);
  const videoId = match?.[1] ?? null;
  console.log('[layered-cinema] extractYoutubeVideoId:', url, '->', videoId);
  return videoId;
}

export async function hasFilmData(videoId: string): Promise<boolean> {
  const index = await getIndex();
  const has = Object.hasOwn(index, videoId);
  console.log('[layered-cinema] hasFilmData:', videoId, '->', has);
  return has;
}

export async function getFilmData(videoId: string): Promise<Film | null> {
  const index = await getIndex();
  if (!Object.hasOwn(index, videoId)) {
    console.log('[layered-cinema] getFilmData: no path in index for', videoId);
    return null;
  }
  const path = index[videoId];
  if (!isSafeFilmFilename(path)) {
    console.error(
      '[layered-cinema] getFilmData: invalid film path for',
      videoId,
      path,
    );
    return null;
  }
  const resolved = new URL(path, `${DATA_BASE_URL}/`);
  if (
    resolved.origin !== DATA_ORIGIN ||
    !resolved.pathname.startsWith(DATA_PATH_PREFIX)
  ) {
    console.error(
      '[layered-cinema] getFilmData: rejected out-of-scope URL for',
      videoId,
      resolved.href,
    );
    return null;
  }
  const url = resolved.href;
  console.log('[layered-cinema] getFilmData: fetching', url);
  try {
    const res = await fetch(url);
    if (!res.ok) {
      console.error(
        '[layered-cinema] getFilmData: fetch failed',
        res.status,
        res.statusText,
        url,
      );
      return null;
    }
    const json = JSON5.parse(await res.text());
    const result = FilmSchema.safeParse(json);
    if (!result.success) {
      console.error(
        '[layered-cinema] getFilmData: schema validation failed for',
        videoId,
        result.error.issues,
      );
      return null;
    }
    console.log(
      '[layered-cinema] getFilmData: loaded film',
      result.data.title,
      'with',
      result.data.artifacts.length,
      'artifacts',
    );
    return result.data;
  } catch (err) {
    console.error('[layered-cinema] getFilmData: error fetching', url, err);
    return null;
  }
}
