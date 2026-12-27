import { fireEvent, render, screen, waitFor } from '@testing-library/react';
import { describe, expect, it, vi } from 'vitest';
import type { Film } from '@/lib/schema';
import EditorApp, { parseFlexibleTime } from './EditorApp';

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

describe('parseFlexibleTime', () => {
  it('parses MM:SS, H:MM:SS, and raw seconds', () => {
    expect(parseFlexibleTime('1:30')).toBe(90);
    expect(parseFlexibleTime('1:02:05')).toBe(3725);
    expect(parseFlexibleTime('142')).toBe(142);
    expect(parseFlexibleTime('bad')).toBeNull();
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
});
