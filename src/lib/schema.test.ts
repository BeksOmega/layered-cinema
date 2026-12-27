import { describe, expect, it } from 'vitest';
import { ArtifactSchema, FilmSchema } from './schema';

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

  it('rejects leading-hyphen tag in both defaultTimelineTags and artifact.tags', () => {
    const parsed = FilmSchema.safeParse({
      title: 'Test Film',
      youtubeLink: 'https://youtu.be/dQw4w9WgXcQ',
      defaultTimelineTags: ['-marker'],
      artifacts: [
        {
          id: 'scene-1',
          title: 'Opening Scene',
          tags: ['-marker'],
          timestamps: [{ time: 10 }],
        },
      ],
    });
    expect(parsed.success).toBe(false);
  });
});
