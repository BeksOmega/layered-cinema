import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';

const SAMPLE_FILM_JSON5 = `{
  title: 'Preview Test Film',
  youtubeLink: 'https://www.youtube.com/watch?v=abc123',
  artifacts: [
    {
      id: 'opening-scene',
      title: 'Opening Scene',
      description: 'An opening scene note.',
      timestamps: [{ time: 5 }],
    },
  ],
}`;

describe('filmIndex', () => {
  beforeEach(() => {
    vi.resetModules();
    vi.unstubAllEnvs();
  });

  afterEach(() => {
    vi.unstubAllEnvs();
    vi.restoreAllMocks();
  });

  it('fetches from production GitHub Pages URL when VITE_DATA_BASE_URL is unset', async () => {
    const fetchMock = vi
      .fn()
      .mockResolvedValueOnce({
        ok: true,
        json: async () => ({ abc123: 'preview-film.json5' }),
      })
      .mockResolvedValueOnce({
        ok: true,
        text: async () => SAMPLE_FILM_JSON5,
      });
    vi.stubGlobal('fetch', fetchMock);

    const { getFilmData } = await import('./filmIndex');
    const film = await getFilmData('abc123');

    expect(film?.title).toBe('Preview Test Film');
    expect(fetchMock).toHaveBeenNthCalledWith(
      1,
      'https://beksomega.github.io/layered-cinema/index.json',
    );
    expect(fetchMock).toHaveBeenNthCalledWith(
      2,
      'https://beksomega.github.io/layered-cinema/preview-film.json5',
    );
  });

  it('fetches from VITE_DATA_BASE_URL with trailing slashes trimmed', async () => {
    vi.stubEnv(
      'VITE_DATA_BASE_URL',
      'https://pr-22.layered-cinema-data.pages.dev///',
    );

    const fetchMock = vi
      .fn()
      .mockResolvedValueOnce({
        ok: true,
        json: async () => ({ abc123: 'preview-film.json5' }),
      })
      .mockResolvedValueOnce({
        ok: true,
        text: async () => SAMPLE_FILM_JSON5,
      });
    vi.stubGlobal('fetch', fetchMock);

    const { getFilmData } = await import('./filmIndex');
    const film = await getFilmData('abc123');

    expect(film?.title).toBe('Preview Test Film');
    expect(fetchMock).toHaveBeenNthCalledWith(
      1,
      'https://pr-22.layered-cinema-data.pages.dev/index.json',
    );
    expect(fetchMock).toHaveBeenNthCalledWith(
      2,
      'https://pr-22.layered-cinema-data.pages.dev/preview-film.json5',
    );
  });
});
