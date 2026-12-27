import JSON5 from 'json5';
import { describe, expect, it } from 'vitest';
import { FilmSchema } from './schema';
import {
  checkChangedFilesAndDiff,
  normalizeYoutubeShortLink,
  serializeFilmJson5,
  slugifyTitle,
  validateSafeUrl,
  validateSlug,
  validateSubmissionSafety,
} from './submissionSafety';

const validFilm = {
  title: 'The Matrix',
  youtubeLink: 'https://youtu.be/vKQi3bBA1y8',
  defaultTimelineTags: ['green-tint'],
  artifacts: [
    {
      id: 'green-tint-motif',
      title: 'Green Tint Motif',
      description: 'Scenes inside the Matrix use a subtle green color grade.',
      tags: ['green-tint', 'color'],
      timestamps: [
        { time: 120, endTime: 185, label: 'Opening chase' },
        { time: 940, label: 'Red pill choice' },
      ],
      videos: [
        {
          youtubeLink: 'https://youtu.be/sIFGC8L_MX0?t=60',
          duration: 90,
          type: 'interview' as const,
        },
      ],
      links: [
        {
          url: 'https://variety.com/example-article',
          title: 'Variety: Color in The Matrix',
          type: 'press' as const,
        },
      ],
    },
  ],
};

describe('validateSlug', () => {
  it('accepts valid kebab-case slugs', () => {
    expect(validateSlug('the-matrix')).toBeNull();
    expect(validateSlug('2001-a-space-odyssey')).toBeNull();
  });

  it('rejects path traversal, uppercase, and empty slugs', () => {
    expect(validateSlug('')).not.toBeNull();
    expect(validateSlug('../package')).not.toBeNull();
    expect(validateSlug('The-Matrix')).not.toBeNull();
    expect(validateSlug('nested/slug')).not.toBeNull();
    expect(validateSlug('a'.repeat(81))).not.toBeNull();
  });
});

describe('validateSafeUrl', () => {
  it('allows normal https URLs', () => {
    expect(validateSafeUrl('https://variety.com/article')).toBeNull();
    expect(
      validateSafeUrl('https://youtu.be/dQw4w9WgXcQ?t=42', {
        requireYoutubeHost: true,
      }),
    ).toBeNull();
  });

  it('rejects http, javascript, embedded credentials, localhost, IPs, and shorteners', () => {
    expect(validateSafeUrl('http://variety.com/article')).toContain('https://');
    expect(validateSafeUrl('javascript:alert(1)')).toContain('https://');
    expect(validateSafeUrl('https://user:pass@variety.com/')).toContain(
      'credentials',
    );
    expect(validateSafeUrl('https://localhost/test')).toContain(
      'Disallowed host',
    );
    expect(validateSafeUrl('https://127.0.0.1/test')).toContain(
      'Disallowed host',
    );
    expect(validateSafeUrl('https://[::1]/test')).toContain('Disallowed host');
    expect(validateSafeUrl('https://bit.ly/abc123')).toContain('shortener');
    expect(validateSafeUrl('https://bit.ly./abc123')).toContain('shortener');
  });

  it('enforces YouTube hosts when requireYoutubeHost is true', () => {
    expect(
      validateSafeUrl('https://evil.example.com/youtu.be/dQw4w9WgXcQ', {
        requireYoutubeHost: true,
      }),
    ).toContain('not allowed');
  });
});

describe('slugifyTitle & normalizeYoutubeShortLink', () => {
  it('slugifies titles cleanly', () => {
    expect(slugifyTitle('Spirited Away (2001)!')).toBe('spirited-away-2001');
    expect(slugifyTitle('Amélie')).toBe('amelie');
  });

  it('normalizes youtube watch URLs to youtu.be share links', () => {
    expect(
      normalizeYoutubeShortLink(
        'https://www.youtube.com/watch?v=dQw4w9WgXcQ&t=42s',
      ),
    ).toBe('https://youtu.be/dQw4w9WgXcQ?t=42s');
    expect(normalizeYoutubeShortLink('https://youtu.be/dQw4w9WgXcQ')).toBe(
      'https://youtu.be/dQw4w9WgXcQ',
    );
  });
});

describe('validateSubmissionSafety & serializeFilmJson5', () => {
  it('validates a clean film and round-trips through JSON5 + FilmSchema', () => {
    const result = validateSubmissionSafety(validFilm, 'the-matrix');
    expect(result.valid).toBe(true);
    expect(result.issues).toEqual([]);
    if (!result.film) throw new Error('Expected validated film');
    const json5Text = serializeFilmJson5(result.film);
    const reparsed = FilmSchema.parse(JSON5.parse(json5Text));
    expect(reparsed).toEqual(result.film);
  });

  it('rejects duplicate artifact IDs', () => {
    const dupFilm = {
      ...validFilm,
      artifacts: [validFilm.artifacts[0], { ...validFilm.artifacts[0] }],
    };
    const result = validateSubmissionSafety(dupFilm, 'the-matrix');
    expect(result.valid).toBe(false);
    expect(
      result.issues.some((i) => i.message.includes('Duplicate artifact id')),
    ).toBe(true);
  });

  it('rejects spoofed YouTube domains', () => {
    const spoofedFilm = {
      ...validFilm,
      youtubeLink: 'https://evil.com/watch?v=abc&youtube.com/watch',
    };
    const result = validateSubmissionSafety(spoofedFilm, 'the-matrix');
    expect(result.valid).toBe(false);
    expect(result.issues.some((i) => i.path === 'youtubeLink')).toBe(true);
  });

  it('rejects unsafe external links and http URLs', () => {
    const unsafeFilm = {
      ...validFilm,
      artifacts: [
        {
          ...validFilm.artifacts[0],
          links: [
            { url: 'http://example.com/article', title: 'HTTP link' },
            { url: 'https://bit.ly/spam', title: 'Spam' },
          ],
        },
      ],
    };
    const result = validateSubmissionSafety(unsafeFilm, 'the-matrix');
    expect(result.valid).toBe(false);
    expect(result.issues).toHaveLength(2);
    expect(result.issues[0].path).toBe('artifacts.0.links.0.url');
    expect(result.issues[1].path).toBe('artifacts.0.links.1.url');
  });
});

describe('checkChangedFilesAndDiff', () => {
  it('accepts valid data/*.json5 changes within limits', () => {
    const res = checkChangedFilesAndDiff([
      {
        filename: 'data/the-matrix.json5',
        status: 'modified',
        additions: 40,
        deletions: 5,
      },
    ]);
    expect(res.valid).toBe(true);
    expect(res.totalDiffLines).toBe(45);
  });

  it('rejects non-data files, nested paths, oversized diffs, and renames/deletions', () => {
    const res = checkChangedFilesAndDiff(
      [
        {
          filename: '.github/workflows/validate.yml',
          status: 'modified',
          additions: 1,
          deletions: 0,
        },
        {
          filename: 'data/sub/film.json5',
          status: 'added',
          additions: 10,
          deletions: 0,
        },
        {
          filename: 'data/the-matrix.json5',
          status: 'renamed',
          additions: 600,
          deletions: 0,
        },
      ],
      { maxDiffLines: 500, maxFiles: 2 },
    );
    expect(res.valid).toBe(false);
    expect(res.issues.some((i) => i.includes('Disallowed file status'))).toBe(
      true,
    );
    expect(res.issues.length).toBeGreaterThanOrEqual(5);
  });
});
