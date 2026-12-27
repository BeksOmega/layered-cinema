import { z } from 'zod';

export const SAFE_FILM_FILENAME_RE = /^[a-zA-Z0-9._-]+\.json5$/;

const ALLOWED_URL_PROTOCOLS = new Set(['https:', 'http:']);
export const YOUTUBE_SHORT_HOST = 'youtu.be';
export const YOUTUBE_WATCH_HOSTS = new Set([
  'youtube.com',
  'www.youtube.com',
  'm.youtube.com',
]);
const YOUTUBE_VIDEO_ID_RE = /^[\w-]+$/;

export function extractYoutubeVideoId(url: string): string | null {
  let parsed: URL;
  try {
    parsed = new URL(url);
  } catch {
    return null;
  }

  if (!ALLOWED_URL_PROTOCOLS.has(parsed.protocol)) {
    return null;
  }

  let videoId: string | null = null;
  if (parsed.hostname === YOUTUBE_SHORT_HOST) {
    videoId = parsed.pathname.slice(1);
  } else if (
    YOUTUBE_WATCH_HOSTS.has(parsed.hostname) &&
    parsed.pathname === '/watch'
  ) {
    videoId = parsed.searchParams.get('v');
  }

  return videoId && YOUTUBE_VIDEO_ID_RE.test(videoId) ? videoId : null;
}

const httpUrlSchema = z.url({
  protocol: /^https?$/,
  error: 'Must be a valid http: or https: URL',
});

const youtubeLinkSchema = z
  .string()
  .url()
  .refine((url) => extractYoutubeVideoId(url) !== null, {
    message:
      'Must be a valid YouTube link, e.g. https://youtu.be/ID or https://www.youtube.com/watch?v=ID',
  });

export const VideoSchema = z.object({
  youtubeLink: youtubeLinkSchema,
  duration: z.number().int().positive().optional(),
  // optional: what kind of extra content this is
  type: z.enum(['interview', 'bts', 'featurette', 'press']).optional(),
});

export const LinkSchema = z.object({
  url: httpUrlSchema,
  title: z.string().min(1),
  type: z.enum(['press', 'article', 'social', 'other']).optional(),
});

export const KEBAB_RE = /^[a-z0-9]+(?:-[a-z0-9]+)*$/;

const kebab = z
  .string()
  .regex(
    KEBAB_RE,
    'Must be lowercase kebab-case (letters and numbers separated by single hyphens; no leading, trailing, or consecutive hyphens)',
  );

export const TimestampSchema = z
  .object({
    time: z.number().nonnegative(),
    endTime: z.number().positive().optional(),
    label: z.string().optional(),
  })
  .refine((t) => t.endTime == null || t.endTime > t.time, {
    message: 'endTime must be greater than time',
  });

export const ArtifactSchema = z.object({
  id: kebab,
  title: z.string().min(1),
  description: z.string().optional(),
  tags: z.array(kebab).default([]),
  timestamps: z.array(TimestampSchema).default([]),
  videos: z.array(VideoSchema).default([]),
  links: z.array(LinkSchema).default([]),
});

export const FilmSchema = z.object({
  title: z.string().min(1),
  youtubeLink: youtubeLinkSchema,
  artifacts: z.array(ArtifactSchema).default([]),
  defaultTimelineTags: z.array(kebab).default([]),
});

export type Video = z.infer<typeof VideoSchema>;
export type Link = z.infer<typeof LinkSchema>;
export type Timestamp = z.infer<typeof TimestampSchema>;
export type Artifact = z.infer<typeof ArtifactSchema>;
export type Film = z.infer<typeof FilmSchema>;
