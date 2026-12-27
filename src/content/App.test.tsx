import { act, cleanup, render, screen } from '@testing-library/react';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import type { Film } from '@/lib/schema';
import App, { formatTag } from './App';

const { mockGetFilmData, mockExtractYoutubeVideoId } = vi.hoisted(() => ({
  mockGetFilmData: vi.fn(),
  mockExtractYoutubeVideoId: vi.fn(),
}));

vi.mock('@/lib/filmIndex', () => ({
  getFilmData: mockGetFilmData,
  extractYoutubeVideoId: mockExtractYoutubeVideoId,
}));

describe('formatTag', () => {
  it('formats standard kebab-case tags into title case', () => {
    expect(formatTag('behind-the-scenes')).toBe('Behind The Scenes');
    expect(formatTag('rainbow')).toBe('Rainbow');
    expect(formatTag('scene-1')).toBe('Scene 1');
  });

  it('handles leading, trailing, consecutive, and lone hyphens without throwing', () => {
    expect(formatTag('-marker')).toBe('Marker');
    expect(formatTag('marker-')).toBe('Marker');
    expect(formatTag('a--b')).toBe('A B');
    expect(formatTag('-')).toBe('');
    expect(formatTag('--')).toBe('');
    expect(formatTag('')).toBe('');
  });
});

describe('App', () => {
  beforeEach(() => {
    document.documentElement.dataset.layeredCinema = 'on';
    mockExtractYoutubeVideoId.mockReturnValue('dQw4w9WgXcQ');
  });

  afterEach(() => {
    cleanup();
    delete document.documentElement.dataset.layeredCinema;
    vi.clearAllMocks();
  });

  it('renders without throwing when defaultTimelineTags contain malformed hyphen-edge tags', async () => {
    const filmWithEdgeCaseTags: Film = {
      title: 'Test Film',
      youtubeLink: 'https://youtu.be/dQw4w9WgXcQ',
      defaultTimelineTags: ['-marker', 'a--b', '-'],
      artifacts: [
        {
          id: 'scene-1',
          title: 'Opening Scene',
          tags: ['-marker', 'a--b', '-'],
          timestamps: [{ time: 10 }],
          videos: [],
          links: [],
        },
      ],
    };
    mockGetFilmData.mockResolvedValue(filmWithEdgeCaseTags);

    await act(async () => {
      render(<App />);
    });

    expect(screen.getByText('Marker')).toBeInTheDocument();
    expect(screen.getByText('A B')).toBeInTheDocument();
  });
});
