import JSON5 from 'json5';
import { type Film, FilmSchema, KEBAB_RE } from './schema';

export const MAX_SLUG_LENGTH = 80;
export const MAX_JSON5_BYTES = 64 * 1024; // 64 KB
export const MAX_ARTIFACTS = 100;
export const MAX_TIMESTAMPS_PER_ARTIFACT = 100;
export const MAX_VIDEOS_PER_ARTIFACT = 20;
export const MAX_LINKS_PER_ARTIFACT = 20;
export const MAX_TAGS_PER_ARTIFACT = 25;
export const MAX_DESCRIPTION_LENGTH = 4000;
export const MAX_TITLE_LENGTH = 200;
export const MAX_SUMMARY_LENGTH = 300;
export const DEFAULT_MAX_DIFF_LINES = 500;
export const DEFAULT_MAX_CHANGED_FILES = 5;

export const DATA_FILE_PATH_RE = /^data\/[a-z0-9]+(?:-[a-z0-9]+)*\.json5$/;

const YOUTUBE_ALLOWED_HOSTS = new Set([
  'youtu.be',
  'youtube.com',
  'www.youtube.com',
  'm.youtube.com',
]);

const BLOCKED_LINK_HOSTS = new Set([
  'localhost',
  'bit.ly',
  'tinyurl.com',
  't.co',
  'goo.gl',
  'ow.ly',
  'is.gd',
  'buff.ly',
  'adf.ly',
  'rb.gy',
  'cutt.ly',
  'shorturl.at',
  'tiny.cc',
  'rebrand.ly',
]);

export interface SafetyIssue {
  path: string;
  message: string;
}

export interface SafetyValidationResult {
  valid: boolean;
  film?: Film;
  issues: SafetyIssue[];
}

export interface ChangedFileStat {
  filename: string;
  additions: number;
  deletions: number;
}

export interface PrDiffCheckResult {
  valid: boolean;
  totalDiffLines: number;
  issues: string[];
}

/**
 * Checks whether a hostname is an IP literal (IPv4 or IPv6) or local/internal domain.
 */
function isDisallowedHost(hostname: string): boolean {
  const lower = hostname.toLowerCase().replace(/\.$/, '');
  if (
    !lower ||
    lower === 'localhost' ||
    lower.endsWith('.local') ||
    lower.endsWith('.internal')
  ) {
    return true;
  }
  // IPv6 literal (URL.hostname wraps IPv6 in brackets)
  if (lower.startsWith('[') && lower.endsWith(']')) {
    return true;
  }
  // IPv4 literal (including decimal/octal forms)
  if (/^\d+(?:\.\d+){0,3}$/.test(lower)) {
    return true;
  }
  // Must have at least one dot (public-style domain)
  if (!lower.includes('.')) {
    return true;
  }
  return false;
}

/**
 * Validates that a URL uses https:, has no embedded credentials,
 * is not a local/IP host, and (optionally) matches allowed/blocked domain rules.
 */
export function validateSafeUrl(
  rawUrl: string,
  options: { requireYoutubeHost?: boolean } = {},
): string | null {
  let parsed: URL;
  try {
    parsed = new URL(rawUrl);
  } catch {
    return 'Must be a valid URL';
  }

  if (parsed.protocol !== 'https:') {
    return `URL must use https:// (got "${parsed.protocol}")`;
  }

  if (parsed.username || parsed.password) {
    return 'URL must not contain embedded credentials';
  }

  const host = parsed.hostname.toLowerCase();

  if (isDisallowedHost(host)) {
    return `Disallowed host "${host}" (local, internal, or IP literal hosts are not allowed)`;
  }

  if (options.requireYoutubeHost) {
    if (!YOUTUBE_ALLOWED_HOSTS.has(host)) {
      return `YouTube URL host "${host}" is not allowed (must be youtu.be or youtube.com)`;
    }
    return null;
  }

  if (BLOCKED_LINK_HOSTS.has(host)) {
    return `URL shortener or blocked domain "${host}" is not allowed`;
  }

  return null;
}

/**
 * Converts a title into a valid lowercase kebab-case slug.
 */
export function slugifyTitle(input: string): string {
  return input
    .toLowerCase()
    .normalize('NFKD')
    .replace(/[\u0300-\u036f]/g, '')
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '')
    .slice(0, MAX_SLUG_LENGTH)
    .replace(/-+$/, '');
}

/**
 * Normalizes a YouTube watch or share URL into a `https://youtu.be/<ID>` share link
 * (preserving start timestamp `t` if present), or returns the original string if unrecognized.
 */
export function normalizeYoutubeShortLink(rawUrl: string): string {
  const trimmed = rawUrl.trim();
  if (!trimmed) return trimmed;
  try {
    const parsed = new URL(trimmed);
    const host = parsed.hostname.toLowerCase();
    let videoId: string | null = null;
    if (host === 'youtu.be') {
      videoId = parsed.pathname.replace(/^\/+/, '').split('/')[0] || null;
    } else if (
      host === 'youtube.com' ||
      host === 'www.youtube.com' ||
      host === 'm.youtube.com'
    ) {
      if (parsed.pathname === '/watch') {
        videoId = parsed.searchParams.get('v');
      } else if (parsed.pathname.startsWith('/embed/')) {
        videoId = parsed.pathname.slice('/embed/'.length).split('/')[0] || null;
      } else if (parsed.pathname.startsWith('/shorts/')) {
        videoId =
          parsed.pathname.slice('/shorts/'.length).split('/')[0] || null;
      }
    }
    if (!videoId || !/^[\w-]+$/.test(videoId)) {
      return trimmed;
    }
    const t = parsed.searchParams.get('t');
    return t
      ? `https://youtu.be/${videoId}?t=${encodeURIComponent(t)}`
      : `https://youtu.be/${videoId}`;
  } catch {
    return trimmed;
  }
}

/**
 * Validates a film slug strictly for `data/<slug>.json5`.
 */
export function validateSlug(slug: string): string | null {
  if (!slug || typeof slug !== 'string') {
    return 'Slug is required';
  }
  if (slug.length > MAX_SLUG_LENGTH) {
    return `Slug must be at most ${MAX_SLUG_LENGTH} characters`;
  }
  if (!KEBAB_RE.test(slug)) {
    return 'Slug must be lowercase kebab-case (e.g. my-film)';
  }
  const fullPath = `data/${slug}.json5`;
  if (!DATA_FILE_PATH_RE.test(fullPath)) {
    return 'Slug produces an invalid data file path';
  }
  return null;
}

/**
 * Deterministically serializes a validated Film into clean JSON5 with trailing newline.
 */
export function serializeFilmJson5(film: Film): string {
  const normalized: Record<string, unknown> = {
    title: film.title,
    youtubeLink: film.youtubeLink,
    defaultTimelineTags: film.defaultTimelineTags,
    artifacts: film.artifacts.map((artifact) => {
      const entry: Record<string, unknown> = {
        id: artifact.id,
        title: artifact.title,
      };
      if (artifact.description && artifact.description.trim().length > 0) {
        entry.description = artifact.description;
      }
      entry.tags = artifact.tags;
      entry.timestamps = artifact.timestamps.map((ts) => {
        const tsObj: Record<string, unknown> = { time: ts.time };
        if (ts.endTime != null) tsObj.endTime = ts.endTime;
        if (ts.label && ts.label.trim().length > 0) tsObj.label = ts.label;
        return tsObj;
      });
      entry.videos = artifact.videos.map((v) => {
        const vObj: Record<string, unknown> = { youtubeLink: v.youtubeLink };
        if (v.duration != null) vObj.duration = v.duration;
        if (v.type) vObj.type = v.type;
        return vObj;
      });
      entry.links = artifact.links.map((l) => {
        const lObj: Record<string, unknown> = { url: l.url, title: l.title };
        if (l.type) lObj.type = l.type;
        return lObj;
      });
      return entry;
    }),
  };

  return `${JSON5.stringify(normalized, null, 2)}\n`;
}

/**
 * Full shared validation for film submissions (used in browser editor, Worker, and CI auto-merge).
 */
export function validateSubmissionSafety(
  rawFilm: unknown,
  slug?: string,
): SafetyValidationResult {
  const issues: SafetyIssue[] = [];

  if (slug !== undefined) {
    const slugError = validateSlug(slug);
    if (slugError) {
      issues.push({ path: 'slug', message: slugError });
    }
  }

  const parsed = FilmSchema.safeParse(rawFilm);
  if (!parsed.success) {
    for (const issue of parsed.error.issues) {
      issues.push({
        path: issue.path.length > 0 ? issue.path.join('.') : 'film',
        message: issue.message,
      });
    }
    return { valid: false, issues };
  }

  const film = parsed.data;

  if (film.title.length > MAX_TITLE_LENGTH) {
    issues.push({
      path: 'title',
      message: `Title must be at most ${MAX_TITLE_LENGTH} characters`,
    });
  }

  const filmYoutubeError = validateSafeUrl(film.youtubeLink, {
    requireYoutubeHost: true,
  });
  if (filmYoutubeError) {
    issues.push({ path: 'youtubeLink', message: filmYoutubeError });
  }

  if (film.artifacts.length > MAX_ARTIFACTS) {
    issues.push({
      path: 'artifacts',
      message: `At most ${MAX_ARTIFACTS} artifacts are allowed`,
    });
  }

  const seenIds = new Set<string>();
  film.artifacts.forEach((artifact, aIdx) => {
    if (seenIds.has(artifact.id)) {
      issues.push({
        path: `artifacts.${aIdx}.id`,
        message: `Duplicate artifact id "${artifact.id}"`,
      });
    }
    seenIds.add(artifact.id);

    if (artifact.title.length > MAX_TITLE_LENGTH) {
      issues.push({
        path: `artifacts.${aIdx}.title`,
        message: `Artifact title must be at most ${MAX_TITLE_LENGTH} characters`,
      });
    }

    if (
      artifact.description &&
      artifact.description.length > MAX_DESCRIPTION_LENGTH
    ) {
      issues.push({
        path: `artifacts.${aIdx}.description`,
        message: `Artifact description must be at most ${MAX_DESCRIPTION_LENGTH} characters`,
      });
    }

    if (artifact.tags.length > MAX_TAGS_PER_ARTIFACT) {
      issues.push({
        path: `artifacts.${aIdx}.tags`,
        message: `At most ${MAX_TAGS_PER_ARTIFACT} tags per artifact`,
      });
    }

    if (artifact.timestamps.length > MAX_TIMESTAMPS_PER_ARTIFACT) {
      issues.push({
        path: `artifacts.${aIdx}.timestamps`,
        message: `At most ${MAX_TIMESTAMPS_PER_ARTIFACT} timestamps per artifact`,
      });
    }

    if (artifact.videos.length > MAX_VIDEOS_PER_ARTIFACT) {
      issues.push({
        path: `artifacts.${aIdx}.videos`,
        message: `At most ${MAX_VIDEOS_PER_ARTIFACT} videos per artifact`,
      });
    }

    artifact.videos.forEach((video, vIdx) => {
      const err = validateSafeUrl(video.youtubeLink, {
        requireYoutubeHost: true,
      });
      if (err) {
        issues.push({
          path: `artifacts.${aIdx}.videos.${vIdx}.youtubeLink`,
          message: err,
        });
      }
    });

    if (artifact.links.length > MAX_LINKS_PER_ARTIFACT) {
      issues.push({
        path: `artifacts.${aIdx}.links`,
        message: `At most ${MAX_LINKS_PER_ARTIFACT} links per artifact`,
      });
    }

    artifact.links.forEach((link, lIdx) => {
      const err = validateSafeUrl(link.url);
      if (err) {
        issues.push({
          path: `artifacts.${aIdx}.links.${lIdx}.url`,
          message: err,
        });
      }
      if (link.title.length > MAX_TITLE_LENGTH) {
        issues.push({
          path: `artifacts.${aIdx}.links.${lIdx}.title`,
          message: `Link title must be at most ${MAX_TITLE_LENGTH} characters`,
        });
      }
    });
  });

  const serialized = serializeFilmJson5(film);
  const byteLength = new TextEncoder().encode(serialized).length;
  if (byteLength > MAX_JSON5_BYTES) {
    issues.push({
      path: 'film',
      message: `Serialized file size (${byteLength} bytes) exceeds limit of ${MAX_JSON5_BYTES} bytes`,
    });
  }

  return {
    valid: issues.length === 0,
    film,
    issues,
  };
}

/**
 * Validates that a PR only touches `data/<kebab-slug>.json5` files and stays within diff bounds.
 */
export function checkChangedFilesAndDiff(
  files: ChangedFileStat[],
  options: {
    maxDiffLines?: number;
    maxFiles?: number;
  } = {},
): PrDiffCheckResult {
  const maxDiffLines = options.maxDiffLines ?? DEFAULT_MAX_DIFF_LINES;
  const maxFiles = options.maxFiles ?? DEFAULT_MAX_CHANGED_FILES;
  const issues: string[] = [];

  if (files.length === 0) {
    issues.push('PR contains no changed files');
  }

  if (files.length > maxFiles) {
    issues.push(
      `PR touches ${files.length} files, exceeding limit of ${maxFiles}`,
    );
  }

  let totalDiffLines = 0;
  for (const file of files) {
    if (!DATA_FILE_PATH_RE.test(file.filename)) {
      issues.push(
        `Disallowed file path "${file.filename}": auto-merge only allows data/<kebab-slug>.json5`,
      );
    }
    totalDiffLines += file.additions + file.deletions;
  }

  if (totalDiffLines > maxDiffLines) {
    issues.push(
      `Total diff size (${totalDiffLines} lines) exceeds limit of ${maxDiffLines} lines`,
    );
  }

  return {
    valid: issues.length === 0,
    totalDiffLines,
    issues,
  };
}
