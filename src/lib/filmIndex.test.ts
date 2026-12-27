import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';

const VALID_FILM_JSON5 = `{
  title: 'Test Film',
  youtubeLink: 'https://www.youtube.com/watch?v=validId123',
  artifacts: [],
  defaultTimelineTags: [],
}`;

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

async function loadFilmIndexModule() {
  vi.resetModules();
  return import('./filmIndex');
}

describe('filmIndex', () => {
  const originalFetch = globalThis.fetch;

  beforeEach(() => {
    vi.resetModules();
    vi.unstubAllEnvs();
    vi.restoreAllMocks();
  });

  afterEach(() => {
    vi.unstubAllEnvs();
    vi.unstubAllGlobals();
    globalThis.fetch = originalFetch;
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

  it('loads valid flat .json5 filenames', async () => {
    const fetchMock = vi.fn(async (input: RequestInfo | URL) => {
      const url = new URL(typeof input === 'string' ? input : input.toString());
      if (
        url.href === 'https://beksomega.github.io/layered-cinema/index.json'
      ) {
        return new Response(
          JSON.stringify({
            validId123: 'my-film.json5',
            anotherId: 'test-film.json5',
          }),
          { status: 200 },
        );
      }
      if (
        url.href === 'https://beksomega.github.io/layered-cinema/my-film.json5'
      ) {
        return new Response(VALID_FILM_JSON5, { status: 200 });
      }
      throw new Error(`Unexpected fetch: ${url.href}`);
    });
    globalThis.fetch = fetchMock as unknown as typeof fetch;

    const { hasFilmData, getFilmData } = await loadFilmIndexModule();

    expect(await hasFilmData('validId123')).toBe(true);
    expect(await hasFilmData('anotherId')).toBe(true);
    const film = await getFilmData('validId123');
    expect(film).not.toBeNull();
    expect(film?.title).toBe('Test Film');
    expect(fetchMock).toHaveBeenCalledTimes(2);
  });

  it('rejects traversal paths like ../other-repo/marker.json5 without a second fetch', async () => {
    const fetchMock = vi.fn(async (input: RequestInfo | URL) => {
      const url = new URL(typeof input === 'string' ? input : input.toString());
      if (url.pathname === '/layered-cinema/index.json') {
        return new Response(
          JSON.stringify({ testVideoId: '../other-repo/marker.json5' }),
          { status: 200 },
        );
      }
      throw new Error(`Unexpected fetch: ${url.href}`);
    });
    globalThis.fetch = fetchMock as unknown as typeof fetch;

    const { hasFilmData, getFilmData } = await loadFilmIndexModule();

    expect(await hasFilmData('testVideoId')).toBe(false);
    const result = await getFilmData('testVideoId');
    expect(result).toBeNull();
    expect(fetchMock).toHaveBeenCalledTimes(1);
  });

  it('rejects nested slashes, backslashes, query/hash suffixes, double dots, and non-json5 paths', async () => {
    const fetchMock = vi.fn(async (input: RequestInfo | URL) => {
      const url = new URL(typeof input === 'string' ? input : input.toString());
      if (url.pathname === '/layered-cinema/index.json') {
        return new Response(
          JSON.stringify({
            nested: 'subdir/film.json5',
            backslash: 'subdir\\film.json5',
            query: 'my-film.json5?x=1',
            hash: 'my-film.json5#frag',
            doubleDot: 'foo..bar.json5',
            leadingDoubleDot: '..json5',
            encodedTraversal: '%2e%2e%2fother.json5',
            wrongExt: 'my-film.json',
            emptyStem: '.json5',
            absoluteUrl: 'https://evil.example/film.json5',
          }),
          { status: 200 },
        );
      }
      throw new Error(`Unexpected fetch: ${url.href}`);
    });
    globalThis.fetch = fetchMock as unknown as typeof fetch;

    const { hasFilmData, getFilmData } = await loadFilmIndexModule();

    const invalidIds = [
      'nested',
      'backslash',
      'query',
      'hash',
      'doubleDot',
      'leadingDoubleDot',
      'encodedTraversal',
      'wrongExt',
      'emptyStem',
      'absoluteUrl',
    ];

    for (const id of invalidIds) {
      expect(await hasFilmData(id)).toBe(false);
      expect(await getFilmData(id)).toBeNull();
    }
    expect(fetchMock).toHaveBeenCalledTimes(1);
  });

  it('rejects non-string values in index.json', async () => {
    const fetchMock = vi.fn(async (input: RequestInfo | URL) => {
      const url = new URL(typeof input === 'string' ? input : input.toString());
      if (url.pathname === '/layered-cinema/index.json') {
        return new Response(
          JSON.stringify({
            num: 123,
            bool: true,
            nil: null,
            arr: ['my-film.json5'],
            obj: { file: 'my-film.json5' },
          }),
          { status: 200 },
        );
      }
      throw new Error(`Unexpected fetch: ${url.href}`);
    });
    globalThis.fetch = fetchMock as unknown as typeof fetch;

    const { hasFilmData, getFilmData } = await loadFilmIndexModule();

    for (const id of ['num', 'bool', 'nil', 'arr', 'obj']) {
      expect(await hasFilmData(id)).toBe(false);
      expect(await getFilmData(id)).toBeNull();
    }
    expect(fetchMock).toHaveBeenCalledTimes(1);
  });

  it('does not match Object.prototype keys like toString or constructor', async () => {
    const fetchMock = vi.fn(async (input: RequestInfo | URL) => {
      const url = new URL(typeof input === 'string' ? input : input.toString());
      if (url.pathname === '/layered-cinema/index.json') {
        return new Response(JSON.stringify({ validId123: 'my-film.json5' }), {
          status: 200,
        });
      }
      throw new Error(`Unexpected fetch: ${url.href}`);
    });
    globalThis.fetch = fetchMock as unknown as typeof fetch;

    const { hasFilmData, getFilmData } = await loadFilmIndexModule();

    for (const protoKey of [
      'toString',
      'constructor',
      'valueOf',
      'hasOwnProperty',
      '__proto__',
    ]) {
      expect(await hasFilmData(protoKey)).toBe(false);
      expect(await getFilmData(protoKey)).toBeNull();
    }
    expect(fetchMock).toHaveBeenCalledTimes(1);
  });

  it.each([
    ['null', 'null'],
    ['array', '["my-film.json5"]'],
    ['string', '"my-film.json5"'],
    ['number', '42'],
    ['invalid JSON', '{not valid json'],
  ])('handles malformed or non-object index.json (%s) without throwing', async (_label, body) => {
    const fetchMock = vi.fn(async (input: RequestInfo | URL) => {
      const url = new URL(typeof input === 'string' ? input : input.toString());
      if (url.pathname === '/layered-cinema/index.json') {
        return new Response(body, { status: 200 });
      }
      throw new Error(`Unexpected fetch: ${url.href}`);
    });
    globalThis.fetch = fetchMock as unknown as typeof fetch;

    const { hasFilmData, getFilmData } = await loadFilmIndexModule();

    expect(await hasFilmData('validId123')).toBe(false);
    expect(await getFilmData('validId123')).toBeNull();
    expect(fetchMock).toHaveBeenCalledTimes(1);
  });
});
