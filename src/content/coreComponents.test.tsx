import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { TEST_FILM, TEST_FILM_DURATION } from '@/stories/testFilm';
import { FilmTimelines } from './App';
import { CinemaModeToggleView } from './CinemaModeToggle';
import { defaultArtifactsFor, SidebarView } from './Sidebar';

describe('TEST_FILM fixture', () => {
  it('loads and validates data/test-film.json5 against FilmSchema', () => {
    expect(TEST_FILM.title).toBe('Test Film');
    expect(TEST_FILM.defaultTimelineTags).toEqual(['danger', 'duality']);
    expect(TEST_FILM.artifacts).toHaveLength(4);
  });
});

describe('CinemaModeToggleView', () => {
  afterEach(() => {
    localStorage.clear();
    document.documentElement.removeAttribute('dark');
    delete document.documentElement.dataset.layeredCinema;
  });

  it('invokes onToggle without mutating localStorage or documentElement', async () => {
    const user = userEvent.setup();
    const onToggle = vi.fn();

    render(<CinemaModeToggleView cinemaOn={false} onToggle={onToggle} />);

    const toggle = screen.getByRole('switch', { name: /cinema mode/i });
    expect(toggle).toHaveAttribute('aria-checked', 'false');

    await user.click(toggle);

    expect(onToggle).toHaveBeenCalledWith(true);
    expect(localStorage.length).toBe(0);
    expect(document.documentElement.hasAttribute('dark')).toBe(false);
    expect(document.documentElement.dataset.layeredCinema).toBeUndefined();
  });
});

describe('SidebarView', () => {
  it('renders default artifacts when cinemaOn is true without fetching', () => {
    const fetchSpy = vi.spyOn(globalThis, 'fetch');

    render(
      <SidebarView
        toggle={<CinemaModeToggleView cinemaOn onToggle={vi.fn()} />}
        cinemaOn
        artifacts={defaultArtifactsFor(TEST_FILM)}
        onTimestampClick={vi.fn()}
      />,
    );

    expect(screen.getByText('Red as danger')).toBeInTheDocument();
    expect(screen.getByText('Mirror compositions')).toBeInTheDocument();
    expect(screen.queryByText('Diegetic silence')).not.toBeInTheDocument();
    expect(fetchSpy).not.toHaveBeenCalled();

    fetchSpy.mockRestore();
  });

  it('hides Details cards when cinemaOn is false and forwards toggle clicks', async () => {
    const user = userEvent.setup();
    const onToggleCinema = vi.fn();

    render(
      <SidebarView
        toggle={
          <CinemaModeToggleView cinemaOn={false} onToggle={onToggleCinema} />
        }
        cinemaOn={false}
        artifacts={defaultArtifactsFor(TEST_FILM)}
        onTimestampClick={vi.fn()}
      />,
    );

    expect(screen.queryByText('Red as danger')).not.toBeInTheDocument();

    await user.click(screen.getByRole('switch', { name: /cinema mode/i }));
    expect(onToggleCinema).toHaveBeenCalledWith(true);
  });

  it('forwards timestamp clicks via onTimestampClick', async () => {
    const user = userEvent.setup();
    const onTimestampClick = vi.fn();

    render(
      <SidebarView
        toggle={<CinemaModeToggleView cinemaOn onToggle={vi.fn()} />}
        cinemaOn
        artifacts={[TEST_FILM.artifacts[0]]}
        onTimestampClick={onTimestampClick}
      />,
    );

    await user.click(screen.getByRole('button', { name: '5:20' }));
    expect(onTimestampClick).toHaveBeenCalledWith({ time: '5:20' });
  });
});

describe('FilmTimelines', () => {
  it('renders nothing when film has no artifacts', () => {
    const { container } = render(
      <FilmTimelines
        film={{ ...TEST_FILM, artifacts: [] }}
        currentTime={0}
        duration={TEST_FILM_DURATION}
        onSeek={vi.fn()}
        onArtifactSelect={vi.fn()}
      />,
    );

    expect(container).toBeEmptyDOMElement();
  });

  it('renders default tag strips without fetching', () => {
    const fetchSpy = vi.spyOn(globalThis, 'fetch');

    render(
      <FilmTimelines
        film={TEST_FILM}
        currentTime={1850}
        duration={TEST_FILM_DURATION}
        onSeek={vi.fn()}
        onArtifactSelect={vi.fn()}
      />,
    );

    expect(screen.getByText('Danger')).toBeInTheDocument();
    expect(screen.getByText('Duality')).toBeInTheDocument();
    expect(fetchSpy).not.toHaveBeenCalled();

    fetchSpy.mockRestore();
  });

  it('falls back to a single unlabeled strip when defaultTimelineTags is empty', () => {
    render(
      <FilmTimelines
        film={{ ...TEST_FILM, defaultTimelineTags: [] }}
        currentTime={1200}
        duration={TEST_FILM_DURATION}
        onSeek={vi.fn()}
        onArtifactSelect={vi.fn()}
      />,
    );

    expect(screen.queryByText('Danger')).not.toBeInTheDocument();
    expect(screen.queryByText('Duality')).not.toBeInTheDocument();
    expect(screen.getAllByRole('slider')).toHaveLength(1);
  });
});
