import { fireEvent, render, screen, waitFor } from '@testing-library/react';
import { describe, expect, it, vi } from 'vitest';
import type { Film } from '@/lib/schema';
import { fetchFilmByFilename, fetchFilmCatalog, submitFilmEdit } from './api';
import EditorApp, {
  extractStartParam,
  normalizeYoutubeShortLink,
  parseFlexibleTime,
  slugifyTitle,
} from './EditorApp';

const sampleFilm: Film = {
  title: 'Spirited Away',
  youtubeLink: 'https://youtu.be/ByXuk9QqQkk',
  defaultTimelineTags: ['bathhouse'],
  artifacts: [
    {
      id: 'bathhouse-motif',
      title: 'Bathhouse Architecture',
      description: 'Inspired by Dogo Onsen and Edo-Tokyo Open Air Museum.',
      tags: ['bathhouse', 'architecture'],
      timestamps: [{ time: 120, endTime: 180, label: 'Crossing the bridge' }],
      videos: [],
      links: [
        {
          url: 'https://www.bfi.org.uk/example',
          title: 'BFI Analysis',
          type: 'article',
        },
      ],
    },
  ],
};

describe('slugifyTitle & normalizeYoutubeShortLink', () => {
  it('slugifies titles cleanly', () => {
    expect(slugifyTitle('Spirited Away (2001)!')).toBe('spirited-away-2001');
    expect(slugifyTitle('Amélie')).toBe('amelie');
  });

  it('normalizes YouTube watch/embed/shorts URLs to youtu.be share links', () => {
    expect(
      normalizeYoutubeShortLink(
        'https://www.youtube.com/watch?v=dQw4w9WgXcQ&t=42s',
      ),
    ).toBe('https://youtu.be/dQw4w9WgXcQ?t=42s');
    expect(normalizeYoutubeShortLink('https://youtu.be/dQw4w9WgXcQ')).toBe(
      'https://youtu.be/dQw4w9WgXcQ',
    );
    expect(
      normalizeYoutubeShortLink('https://www.youtube.com/shorts/dQw4w9WgXcQ'),
    ).toBe('https://youtu.be/dQw4w9WgXcQ');
    expect(
      normalizeYoutubeShortLink(
        'https://www.youtube.com/embed/dQw4w9WgXcQ?start=30',
      ),
    ).toBe('https://youtu.be/dQw4w9WgXcQ?t=30');
  });
});

describe('parseFlexibleTime', () => {
  it('parses MM:SS, H:MM:SS, and raw seconds', () => {
    expect(parseFlexibleTime('1:30')).toBe(90);
    expect(parseFlexibleTime('1:02:05')).toBe(3725);
    expect(parseFlexibleTime('142')).toBe(142);
    expect(parseFlexibleTime('bad')).toBeNull();
  });
});

describe('extractStartParam', () => {
  it('parses plain seconds and YouTube h/m/s formats and rejects malformed values', () => {
    expect(extractStartParam('https://youtu.be/ByXuk9QqQkk?t=90')).toBe(90);
    expect(extractStartParam('https://youtu.be/ByXuk9QqQkk?t=90s')).toBe(90);
    expect(extractStartParam('https://youtu.be/ByXuk9QqQkk?t=1m30s')).toBe(90);
    expect(extractStartParam('https://youtu.be/ByXuk9QqQkk?t=1h2m3s')).toBe(
      3723,
    );
    expect(extractStartParam('https://youtu.be/ByXuk9QqQkk?t=2m')).toBe(120);
    expect(
      extractStartParam('https://www.youtube.com/embed/ByXuk9QqQkk?start=30'),
    ).toBe(30);
    expect(
      extractStartParam('https://youtu.be/ByXuk9QqQkk?t=1m30sfoo'),
    ).toBeUndefined();
    expect(
      extractStartParam('https://youtu.be/ByXuk9QqQkk?t=abc'),
    ).toBeUndefined();
    expect(extractStartParam('not-a-url')).toBeUndefined();
  });
});

describe('EditorApp', () => {
  it('renders valid film with YouTubeEmbed, editable Timeline, and Details', async () => {
    const mockFetch = vi.fn().mockResolvedValue({
      ok: true,
      json: async () => ({ ByXuk9QqQkk: 'spirited-away.json5' }),
    }) as unknown as typeof fetch;

    render(
      <EditorApp
        initialFilm={sampleFilm}
        initialSlug="spirited-away"
        dataBaseUrl="https://example.com"
        submitApiUrl="https://worker.example.com"
        turnstileSiteKey=""
        fetchImpl={mockFetch}
      />,
    );

    expect(screen.getByTestId('validation-badge')).toHaveTextContent(
      'Valid — Ready',
    );
    expect(screen.getByDisplayValue('Spirited Away')).toBeInTheDocument();
    expect(screen.getByDisplayValue('spirited-away')).toBeInTheDocument();
    expect(screen.getByTitle('Spirited Away')).toHaveAttribute(
      'src',
      expect.stringContaining('youtube.com/embed/ByXuk9QqQkk'),
    );
    expect(
      screen.getByRole('slider', { name: 'Playback timeline' }),
    ).toBeInTheDocument();

    await waitFor(() => {
      expect(mockFetch).toHaveBeenCalledWith('https://example.com/index.json');
    });
  });

  it('shows validation errors when film title or URL is invalid', async () => {
    const mockFetch = vi.fn().mockResolvedValue({
      ok: true,
      json: async () => ({}),
    }) as unknown as typeof fetch;

    render(
      <EditorApp
        initialFilm={{
          ...sampleFilm,
          title: '',
          youtubeLink: 'http://evil.com/x',
        }}
        initialSlug="INVALID SLUG"
        dataBaseUrl="https://example.com"
        submitApiUrl="https://worker.example.com"
        turnstileSiteKey=""
        fetchImpl={mockFetch}
      />,
    );

    expect(screen.getByTestId('validation-badge')).toHaveTextContent(/issue/);
    expect(
      screen.getByRole('button', { name: 'Submit Edit to Wiki' }),
    ).toBeDisabled();

    await waitFor(() => {
      expect(mockFetch).toHaveBeenCalledWith('https://example.com/index.json');
    });
  });

  it('submits valid film edits to the Worker API and displays the PR link', async () => {
    const mockFetch = vi
      .fn()
      .mockResolvedValueOnce({
        ok: true,
        json: async () => ({}),
      })
      .mockResolvedValueOnce({
        ok: true,
        json: async () => ({
          prUrl: 'https://github.com/BeksOmega/layered-cinema/pull/99',
          prNumber: 99,
          branch: 'wiki/spirited-away-123',
          path: 'data/spirited-away.json5',
        }),
      }) as unknown as typeof fetch;

    render(
      <EditorApp
        initialFilm={sampleFilm}
        initialSlug="spirited-away"
        dataBaseUrl="https://example.com"
        submitApiUrl="https://worker.example.com"
        turnstileSiteKey=""
        fetchImpl={mockFetch}
      />,
    );

    const submitBtn = screen.getByRole('button', {
      name: 'Submit Edit to Wiki',
    });
    expect(submitBtn).not.toBeDisabled();
    fireEvent.click(submitBtn);

    await waitFor(() => {
      expect(screen.getByRole('status')).toHaveTextContent('Pull request #99');
    });
    expect(
      screen.getByRole('link', { name: /View Pull Request on GitHub/i }),
    ).toHaveAttribute(
      'href',
      'https://github.com/BeksOmega/layered-cinema/pull/99',
    );
  });

  it('preserves remaining timestamp labels, fractional times, and omitted endTime when deleting an earlier timeline event', async () => {
    const mockFetch = vi.fn().mockResolvedValue({
      ok: true,
      json: async () => ({}),
    }) as unknown as typeof fetch;

    const twoTimestampFilm: Film = {
      ...sampleFilm,
      artifacts: [
        {
          ...sampleFilm.artifacts[0],
          timestamps: [
            { time: 60, endTime: 120, label: 'First scene' },
            { time: 240.5, label: 'Second scene' },
          ],
        },
      ],
    };

    render(
      <EditorApp
        initialFilm={twoTimestampFilm}
        initialSlug="spirited-away"
        dataBaseUrl="https://example.com"
        submitApiUrl="https://worker.example.com"
        turnstileSiteKey=""
        fetchImpl={mockFetch}
      />,
    );

    // Select the first event on the timeline and delete it via keyboard
    fireEvent.click(screen.getByRole('button', { name: 'First scene' }));
    fireEvent.keyDown(
      screen.getByRole('slider', { name: 'Playback timeline' }),
      { key: 'Delete' },
    );

    // Only the second timestamp should remain, with its original label, fractional time, and no endTime
    expect(screen.getByLabelText('Timestamp 1 label')).toHaveValue(
      'Second scene',
    );
    expect(screen.getByLabelText('Timestamp 1 end')).toHaveValue('');
    expect(
      screen.queryByLabelText('Timestamp 2 label'),
    ).not.toBeInTheDocument();

    fireEvent.click(screen.getByRole('button', { name: 'Preview JSON5' }));
    expect(screen.getByText(/time: 240\.5/)).toBeInTheDocument();
    expect(screen.queryByText(/endTime:/)).not.toBeInTheDocument();

    await waitFor(() => {
      expect(mockFetch).toHaveBeenCalledWith('https://example.com/index.json');
    });
  });

  it('resets playhead, submit banner, and slug state on import, and allows re-selecting the same catalog film', async () => {
    const mockFetch = vi.fn(async (url: string | URL | Request) => {
      const urlStr = String(url);
      if (urlStr.endsWith('/index.json')) {
        return {
          ok: true,
          json: async () => ({ ByXuk9QqQkk: 'spirited-away.json5' }),
        } as Response;
      }
      if (urlStr.endsWith('/spirited-away.json5')) {
        return {
          ok: true,
          text: async () => JSON.stringify(sampleFilm),
        } as Response;
      }
      return {
        ok: true,
        json: async () => ({
          prUrl: 'https://github.com/BeksOmega/layered-cinema/pull/42',
          prNumber: 42,
          branch: 'wiki/spirited-away',
          path: 'data/spirited-away.json5',
        }),
      } as Response;
    }) as unknown as typeof fetch;

    render(
      <EditorApp
        initialFilm={sampleFilm}
        initialSlug="spirited-away"
        dataBaseUrl="https://example.com"
        submitApiUrl="https://worker.example.com"
        turnstileSiteKey=""
        fetchImpl={mockFetch}
      />,
    );

    await waitFor(() => {
      expect(
        screen.getByRole('option', { name: /spirited-away/ }),
      ).toBeInTheDocument();
    });

    // Move playhead and submit to create stale state
    fireEvent.change(screen.getByLabelText('Playhead scrubber'), {
      target: { value: '300' },
    });
    fireEvent.click(
      screen.getByRole('button', { name: 'Submit Edit to Wiki' }),
    );
    await waitFor(() => {
      expect(screen.getByRole('status')).toHaveTextContent('Pull request #42');
    });

    // Import another film via JSON5
    fireEvent.click(screen.getByRole('button', { name: 'Import JSON5' }));
    const importedFilm: Film = {
      ...sampleFilm,
      title: 'My Neighbor Totoro',
    };
    fireEvent.change(screen.getByPlaceholderText(/Paste contents of a data/), {
      target: { value: JSON.stringify(importedFilm) },
    });
    fireEvent.click(screen.getByRole('button', { name: 'Load into Editor' }));

    expect(screen.queryByRole('status')).not.toBeInTheDocument();
    expect(screen.getByLabelText('Playhead scrubber')).toHaveValue('0');
    expect(screen.getByLabelText(/File Slug/)).toHaveValue(
      'my-neighbor-totoro',
    );

    // Select existing film, switch to New Film, then re-select the same film
    const select = screen.getByLabelText('Load existing film');
    fireEvent.change(select, { target: { value: 'spirited-away.json5' } });
    await waitFor(() => {
      expect(screen.getByDisplayValue('Spirited Away')).toBeInTheDocument();
    });
    expect(select).toHaveValue('');

    fireEvent.click(screen.getByRole('button', { name: '+ New Film' }));
    expect(screen.getByDisplayValue('my-new-film')).toBeInTheDocument();

    fireEvent.change(select, { target: { value: 'spirited-away.json5' } });
    await waitFor(() => {
      expect(screen.getByDisplayValue('Spirited Away')).toBeInTheDocument();
    });
  });

  it('clears catalogError when a subsequent film load succeeds', async () => {
    let filmCalls = 0;
    const mockFetch = vi.fn(async (url: string | URL | Request) => {
      const urlStr = String(url);
      if (urlStr.endsWith('/index.json')) {
        return {
          ok: true,
          json: async () => ({ ByXuk9QqQkk: 'spirited-away.json5' }),
        } as Response;
      }
      filmCalls += 1;
      if (filmCalls === 1) {
        return { ok: false, status: 500 } as Response;
      }
      return {
        ok: true,
        text: async () => JSON.stringify(sampleFilm),
      } as Response;
    }) as unknown as typeof fetch;

    render(
      <EditorApp
        dataBaseUrl="https://example.com"
        submitApiUrl=""
        turnstileSiteKey=""
        fetchImpl={mockFetch}
      />,
    );

    await waitFor(() => {
      expect(
        screen.getByRole('option', { name: /spirited-away/ }),
      ).toBeInTheDocument();
    });

    const select = screen.getByLabelText('Load existing film');
    fireEvent.change(select, { target: { value: 'spirited-away.json5' } });
    await waitFor(() => {
      expect(screen.getByText(/Catalog note:/)).toBeInTheDocument();
    });

    fireEvent.change(select, { target: { value: 'spirited-away.json5' } });
    await waitFor(() => {
      expect(screen.queryByText(/Catalog note:/)).not.toBeInTheDocument();
    });
  });

  it('reverts unparseable timestamp inputs on blur and keeps untouched fractional times intact', async () => {
    const mockFetch = vi.fn().mockResolvedValue({
      ok: true,
      json: async () => ({}),
    }) as unknown as typeof fetch;

    const fractionalFilm: Film = {
      ...sampleFilm,
      artifacts: [
        {
          ...sampleFilm.artifacts[0],
          timestamps: [{ time: 60.5, endTime: 120.75, label: 'Fractional' }],
        },
      ],
    };

    render(
      <EditorApp
        initialFilm={fractionalFilm}
        initialSlug="spirited-away"
        dataBaseUrl="https://example.com"
        submitApiUrl=""
        turnstileSiteKey=""
        fetchImpl={mockFetch}
      />,
    );

    const startInput = screen.getByLabelText(
      'Timestamp 1 start',
    ) as HTMLInputElement;
    const endInput = screen.getByLabelText(
      'Timestamp 1 end',
    ) as HTMLInputElement;

    // Tabbing through untouched fractional inputs must not overwrite them
    fireEvent.blur(startInput);
    fireEvent.blur(endInput);

    // Typing unparseable text must revert to defaultValue on blur
    fireEvent.change(startInput, { target: { value: 'not-a-time' } });
    fireEvent.blur(startInput);
    expect(startInput.value).toBe('1:00');

    fireEvent.change(endInput, { target: { value: 'bad-end' } });
    fireEvent.blur(endInput);
    expect(endInput.value).toBe('2:00');

    fireEvent.click(screen.getByRole('button', { name: 'Preview JSON5' }));
    expect(screen.getByText(/time: 60\.5/)).toBeInTheDocument();
    expect(screen.getByText(/endTime: 120\.75/)).toBeInTheDocument();

    await waitFor(() => {
      expect(mockFetch).toHaveBeenCalledWith('https://example.com/index.json');
    });
  });

  it('chooses a non-colliding artifact ID after deleting a middle artifact', async () => {
    const mockFetch = vi.fn().mockResolvedValue({
      ok: true,
      json: async () => ({}),
    }) as unknown as typeof fetch;

    const multiArtifactFilm: Film = {
      ...sampleFilm,
      artifacts: [
        { ...sampleFilm.artifacts[0], id: 'artifact-1', title: 'Art 1' },
        { ...sampleFilm.artifacts[0], id: 'artifact-2', title: 'Art 2' },
        { ...sampleFilm.artifacts[0], id: 'artifact-3', title: 'Art 3' },
      ],
    };

    render(
      <EditorApp
        initialFilm={multiArtifactFilm}
        initialSlug="spirited-away"
        dataBaseUrl="https://example.com"
        submitApiUrl=""
        turnstileSiteKey=""
        fetchImpl={mockFetch}
      />,
    );

    fireEvent.click(screen.getByLabelText('Delete artifact Art 2'));
    fireEvent.click(screen.getByRole('button', { name: '+ Add Artifact' }));

    expect(screen.getByLabelText(/Artifact ID/)).toHaveValue('artifact-2');
    expect(screen.getByTestId('validation-badge')).toHaveTextContent(
      'Valid — Ready',
    );

    await waitFor(() => {
      expect(mockFetch).toHaveBeenCalledWith('https://example.com/index.json');
    });
  });

  it('keeps the selected artifact selected when deleting an earlier artifact', async () => {
    const mockFetch = vi.fn().mockResolvedValue({
      ok: true,
      json: async () => ({}),
    }) as unknown as typeof fetch;

    const multiArtifactFilm: Film = {
      ...sampleFilm,
      artifacts: [
        { ...sampleFilm.artifacts[0], id: 'artifact-1', title: 'Art 1' },
        { ...sampleFilm.artifacts[0], id: 'artifact-2', title: 'Art 2' },
        { ...sampleFilm.artifacts[0], id: 'artifact-3', title: 'Art 3' },
      ],
    };

    render(
      <EditorApp
        initialFilm={multiArtifactFilm}
        initialSlug="spirited-away"
        dataBaseUrl="https://example.com"
        submitApiUrl=""
        turnstileSiteKey=""
        fetchImpl={mockFetch}
      />,
    );

    // Select Art 2 (index 1), then delete Art 1 (index 0)
    fireEvent.click(screen.getByRole('button', { name: 'Art 2' }));
    expect(screen.getByLabelText(/Artifact ID/)).toHaveValue('artifact-2');

    fireEvent.click(screen.getByLabelText('Delete artifact Art 1'));
    expect(screen.getByLabelText(/Artifact ID/)).toHaveValue('artifact-2');

    await waitFor(() => {
      expect(mockFetch).toHaveBeenCalledWith('https://example.com/index.json');
    });
  });

  it('shows an error message next to Copy JSON5 when clipboard copy fails', async () => {
    const mockFetch = vi.fn().mockResolvedValue({
      ok: true,
      json: async () => ({}),
    }) as unknown as typeof fetch;

    const originalClipboard = navigator.clipboard;
    Object.defineProperty(navigator, 'clipboard', {
      value: {
        writeText: vi.fn().mockRejectedValue(new Error('Permission denied')),
      },
      configurable: true,
    });

    try {
      render(
        <EditorApp
          initialFilm={sampleFilm}
          initialSlug="spirited-away"
          dataBaseUrl="https://example.com"
          submitApiUrl=""
          turnstileSiteKey=""
          fetchImpl={mockFetch}
        />,
      );

      fireEvent.click(screen.getByRole('button', { name: 'Preview JSON5' }));
      fireEvent.click(screen.getByRole('button', { name: 'Copy JSON5' }));

      await waitFor(() => {
        expect(screen.getByRole('alert')).toHaveTextContent(
          'Copy failed. Select the text below and copy it manually.',
        );
      });
    } finally {
      Object.defineProperty(navigator, 'clipboard', {
        value: originalClipboard,
        configurable: true,
      });
    }
  });

  it('commits timeline duration on blur without clamping mid-typing', async () => {
    const mockFetch = vi.fn().mockResolvedValue({
      ok: true,
      json: async () => ({}),
    }) as unknown as typeof fetch;

    render(
      <EditorApp
        initialFilm={sampleFilm}
        initialSlug="spirited-away"
        dataBaseUrl="https://example.com"
        submitApiUrl=""
        turnstileSiteKey=""
        fetchImpl={mockFetch}
      />,
    );

    const durationInput = screen.getByLabelText(
      /Timeline duration/,
    ) as HTMLInputElement;

    // Typing a leading digit smaller than 60 must not clamp immediately
    fireEvent.change(durationInput, { target: { value: '5' } });
    expect(durationInput.value).toBe('5');

    // Finishing the multi-digit value and blurring commits it
    fireEvent.change(durationInput, { target: { value: '5400' } });
    fireEvent.blur(durationInput);
    expect(screen.getByLabelText(/Timeline duration/)).toHaveValue(5400);

    // Blurring with a value below 60 clamps to 60
    const updatedInput = screen.getByLabelText(
      /Timeline duration/,
    ) as HTMLInputElement;
    fireEvent.change(updatedInput, { target: { value: '10' } });
    fireEvent.blur(updatedInput);
    expect(screen.getByLabelText(/Timeline duration/)).toHaveValue(60);

    await waitFor(() => {
      expect(mockFetch).toHaveBeenCalledWith('https://example.com/index.json');
    });
  });

  it('keeps the Details media carousel visible when removing the currently viewed last video', async () => {
    const mockFetch = vi.fn().mockResolvedValue({
      ok: true,
      json: async () => ({}),
    }) as unknown as typeof fetch;

    const filmWithTwoVideos: Film = {
      ...sampleFilm,
      artifacts: [
        {
          ...sampleFilm.artifacts[0],
          videos: [
            { youtubeLink: 'https://youtu.be/aaaaaaaaaaa', type: 'bts' },
            { youtubeLink: 'https://youtu.be/bbbbbbbbbbb', type: 'interview' },
          ],
        },
      ],
    };

    render(
      <EditorApp
        initialFilm={filmWithTwoVideos}
        initialSlug="spirited-away"
        dataBaseUrl="https://example.com"
        submitApiUrl=""
        turnstileSiteKey=""
        fetchImpl={mockFetch}
      />,
    );

    // Navigate to the second video in the Details carousel
    fireEvent.click(screen.getByRole('button', { name: 'Next' }));
    expect(
      screen
        .getByTitle('Bathhouse Architecture (interview)')
        .getAttribute('src'),
    ).toContain('bbbbbbbbbbb');

    // Remove the second video — carousel should clamp to index 0 and keep showing the first video
    const removeButtons = screen.getAllByRole('button', {
      name: 'Remove video',
    });
    fireEvent.click(removeButtons[1]);

    expect(
      screen.getByTitle('Bathhouse Architecture (bts)').getAttribute('src'),
    ).toContain('aaaaaaaaaaa');

    await waitFor(() => {
      expect(mockFetch).toHaveBeenCalledWith('https://example.com/index.json');
    });
  });
});

describe('editor api catalog validation', () => {
  it('filters unsafe filenames from the catalog index via parseFilmIndex', async () => {
    const errorSpy = vi.spyOn(console, 'error').mockImplementation(() => {});
    const mockFetch = vi.fn().mockResolvedValue({
      ok: true,
      json: async () => ({
        goodId: 'spirited-away.json5',
        badPath: '../secrets.json5',
        badExt: 'script.js',
      }),
    }) as unknown as typeof fetch;

    const entries = await fetchFilmCatalog('https://example.com', mockFetch);
    expect(entries).toEqual([
      {
        videoId: 'goodId',
        filename: 'spirited-away.json5',
        slug: 'spirited-away',
      },
    ]);
    errorSpy.mockRestore();
  });

  it('rejects unsafe filenames in fetchFilmByFilename', async () => {
    const mockFetch = vi.fn() as unknown as typeof fetch;
    await expect(
      fetchFilmByFilename('../evil.json5', 'https://example.com', mockFetch),
    ).rejects.toThrow(/Invalid film filename/);
    expect(mockFetch).not.toHaveBeenCalled();
  });

  it('throws when submitFilmEdit receives a 200 with non-JSON or incomplete JSON', async () => {
    const nonJsonFetch = vi.fn().mockResolvedValue({
      ok: true,
      status: 200,
      json: async () => {
        throw new SyntaxError('Unexpected token <');
      },
    }) as unknown as typeof fetch;

    await expect(
      submitFilmEdit(
        {
          slug: 'spirited-away',
          film: sampleFilm,
          turnstileToken: '',
        },
        'https://worker.example.com',
        nonJsonFetch,
      ),
    ).rejects.toThrow('Submission endpoint returned an unexpected response');

    const incompleteFetch = vi.fn().mockResolvedValue({
      ok: true,
      status: 200,
      json: async () => ({ prUrl: 'https://github.com/org/repo/pull/1' }),
    }) as unknown as typeof fetch;

    await expect(
      submitFilmEdit(
        {
          slug: 'spirited-away',
          film: sampleFilm,
          turnstileToken: '',
        },
        'https://worker.example.com',
        incompleteFetch,
      ),
    ).rejects.toThrow('Submission endpoint returned an unexpected response');
  });
});
