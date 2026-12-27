import { describe, expect, it } from 'vitest';
import {
  ArtifactSchema,
  extractYoutubeVideoId,
  FilmSchema,
  LinkSchema,
  VideoSchema,
} from './schema';

describe('extractYoutubeVideoId', () => {
  it('extracts video IDs from valid YouTube URLs', () => {
    expect(extractYoutubeVideoId('https://youtu.be/dQw4w9WgXcQ')).toBe(
      'dQw4w9WgXcQ',
    );
    expect(
      extractYoutubeVideoId(
        'https://youtu.be/sIFGC8L_MX0?si=JKGFgg5rxlUpyGtj&t=954',
      ),
    ).toBe('sIFGC8L_MX0');
    expect(
      extractYoutubeVideoId('https://www.youtube.com/watch?v=sIFGC8L_MX0'),
    ).toBe('sIFGC8L_MX0');
    expect(
      extractYoutubeVideoId('https://youtube.com/watch?v=sIFGC8L_MX0&t=42s'),
    ).toBe('sIFGC8L_MX0');
    expect(
      extractYoutubeVideoId('https://m.youtube.com/watch?v=sIFGC8L_MX0'),
    ).toBe('sIFGC8L_MX0');
    expect(extractYoutubeVideoId('http://youtu.be/dQw4w9WgXcQ')).toBe(
      'dQw4w9WgXcQ',
    );
    expect(
      extractYoutubeVideoId('http://www.youtube.com/watch?v=sIFGC8L_MX0'),
    ).toBe('sIFGC8L_MX0');
  });

  it('rejects non-HTTP(S) schemes', () => {
    expect(
      extractYoutubeVideoId('data:text/plain,youtu.be/marker12345'),
    ).toBeNull();
    expect(
      extractYoutubeVideoId("javascript:alert('youtu.be/marker12345')"),
    ).toBeNull();
    expect(extractYoutubeVideoId('file:///youtu.be/marker12345')).toBeNull();
  });

  it('rejects spoofed origins and non-YouTube hostnames', () => {
    expect(
      extractYoutubeVideoId('https://example.invalid/youtu.be/marker12345'),
    ).toBeNull();
    expect(
      extractYoutubeVideoId(
        'https://example.invalid/youtube.com/watch?v=marker12345',
      ),
    ).toBeNull();
    expect(
      extractYoutubeVideoId('https://evil-youtube.com/watch?v=marker12345'),
    ).toBeNull();
    expect(
      extractYoutubeVideoId('https://youtube.com.evil.com/watch?v=marker12345'),
    ).toBeNull();
    expect(
      extractYoutubeVideoId('https://youtu.be.evil.com/marker12345'),
    ).toBeNull();
  });

  it('rejects malformed paths and invalid video IDs', () => {
    expect(extractYoutubeVideoId('https://youtu.be/')).toBeNull();
    expect(extractYoutubeVideoId('https://youtu.be/abc/def')).toBeNull();
    expect(extractYoutubeVideoId('https://www.youtube.com/watch')).toBeNull();
    expect(
      extractYoutubeVideoId('https://www.youtube.com/watch?v='),
    ).toBeNull();
    expect(
      extractYoutubeVideoId('https://www.youtube.com/watch?v=../evil'),
    ).toBeNull();
    expect(
      extractYoutubeVideoId('https://www.youtube.com/watch?v=abc/def'),
    ).toBeNull();
    expect(
      extractYoutubeVideoId('https://www.youtube.com/embed/dQw4w9WgXcQ'),
    ).toBeNull();
  });
});

describe('LinkSchema', () => {
  it('accepts valid https and http links', () => {
    expect(
      LinkSchema.safeParse({
        url: 'https://variety.com/example',
        title: 'Variety Review',
      }).success,
    ).toBe(true);
    expect(
      LinkSchema.safeParse({
        url: 'http://example.com/article',
        title: 'Legacy Article',
      }).success,
    ).toBe(true);
  });

  it.each([
    'data:text/plain,marker',
    'javascript:alert(1)',
    'file:///etc/passwd',
    'ftp://example.com/resource',
  ])('rejects disallowed scheme %s', (url) => {
    const res = LinkSchema.safeParse({ url, title: 'Bad Link' });
    expect(res.success).toBe(false);
  });
});

describe('VideoSchema', () => {
  it('accepts valid YouTube links', () => {
    expect(
      VideoSchema.safeParse({
        youtubeLink: 'https://youtu.be/sIFGC8L_MX0?si=JKGFgg5rxlUpyGtj&t=954',
      }).success,
    ).toBe(true);
    expect(
      VideoSchema.safeParse({
        youtubeLink: 'https://www.youtube.com/watch?v=sIFGC8L_MX0',
      }).success,
    ).toBe(true);
  });

  it.each([
    'data:text/plain,youtu.be/marker12345',
    'javascript:youtu.be/marker12345',
    'file:///youtu.be/marker12345',
    'https://example.invalid/youtu.be/marker12345',
    'https://example.invalid/youtube.com/watch?v=marker12345',
  ])('rejects disallowed video link %s', (youtubeLink) => {
    const res = VideoSchema.safeParse({ youtubeLink });
    expect(res.success).toBe(false);
  });
});

describe('FilmSchema', () => {
  it('accepts valid films with youtu.be and youtube.com links', () => {
    const res = FilmSchema.safeParse({
      title: 'Valid Film',
      youtubeLink: 'https://www.youtube.com/watch?v=sIFGC8L_MX0',
      artifacts: [
        {
          id: 'valid-artifact',
          title: 'Valid Artifact',
          videos: [{ youtubeLink: 'https://youtu.be/dQw4w9WgXcQ?t=123' }],
          links: [
            { url: 'https://variety.com/example', title: 'External Article' },
          ],
        },
      ],
    });
    expect(res.success).toBe(true);
  });

  it('rejects non-HTTP(S) schemes and spoofed YouTube origins with issues on all offending fields', () => {
    const input = {
      title: 'Inert Marker Film',
      youtubeLink: 'https://example.invalid/youtu.be/marker12345',
      artifacts: [
        {
          id: 'inert-artifact',
          title: 'Inert Artifact',
          videos: [{ youtubeLink: 'data:text/plain,youtu.be/marker12345' }],
          links: [{ url: 'data:text/plain,marker', title: 'Inert Link' }],
        },
      ],
    };

    const res = FilmSchema.safeParse(input);
    expect(res.success).toBe(false);
    if (!res.success) {
      const paths = res.error.issues.map((issue) => issue.path.join('.'));
      expect(paths).toContain('youtubeLink');
      expect(paths).toContain('artifacts.0.videos.0.youtubeLink');
      expect(paths).toContain('artifacts.0.links.0.url');
    }
  });
});

const baseArtifact = {
  id: 'scene-1',
  title: 'Opening Scene',
  tags: ['behind-the-scenes'],
  timestamps: [{ time: 10 }],
};

const baseFilm = {
  title: 'Test Film',
  youtubeLink: 'https://youtu.be/dQw4w9WgXcQ',
  defaultTimelineTags: ['behind-the-scenes'],
  artifacts: [baseArtifact],
};

describe('kebab validation in FilmSchema and ArtifactSchema', () => {
  const validTags = ['a', '0', 'rainbow', 'scene-1', 'behind-the-scenes'];
  const invalidTags = ['-marker', 'marker-', 'a--b', '-', '--', '', 'Upper'];

  it.each(validTags)('accepts valid kebab-case tag "%s"', (tag) => {
    const parsed = FilmSchema.safeParse({
      ...baseFilm,
      defaultTimelineTags: [tag],
      artifacts: [{ ...baseArtifact, id: tag, tags: [tag] }],
    });
    expect(parsed.success).toBe(true);
  });

  it.each(
    invalidTags,
  )('rejects malformed tag "%s" in defaultTimelineTags', (tag) => {
    const parsed = FilmSchema.safeParse({
      ...baseFilm,
      defaultTimelineTags: [tag],
      artifacts: [{ ...baseArtifact, tags: ['valid-tag'] }],
    });
    expect(parsed.success).toBe(false);
  });

  it.each(invalidTags)('rejects malformed tag "%s" in artifact.tags', (tag) => {
    const parsed = ArtifactSchema.safeParse({
      ...baseArtifact,
      tags: [tag],
    });
    expect(parsed.success).toBe(false);
  });

  it.each(invalidTags)('rejects malformed id "%s" in artifact.id', (id) => {
    const parsed = ArtifactSchema.safeParse({
      ...baseArtifact,
      id,
    });
    expect(parsed.success).toBe(false);
  });
});
