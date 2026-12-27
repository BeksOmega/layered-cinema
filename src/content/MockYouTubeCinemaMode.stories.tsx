import type { Meta, StoryObj } from '@storybook/react';
import { useCallback, useState } from 'react';
import type { Artifact } from '@/lib/schema';
import { formatTime } from '@/lib/time';
import { TEST_FILM, TEST_FILM_DURATION } from '@/stories/testFilm';
import { FilmTimelines } from './App';
import { CinemaModeToggleView } from './CinemaModeToggle';
import {
  defaultArtifactsFor,
  parseTimeToSeconds,
  SidebarView,
} from './Sidebar';

interface MockYouTubeCinemaModeProps {
  initialCinemaOn?: boolean;
  initialTime?: number;
}

function MockYouTubeCinemaMode({
  initialCinemaOn = false,
  initialTime = 320,
}: MockYouTubeCinemaModeProps) {
  const [cinemaOn, setCinemaOn] = useState(initialCinemaOn);
  const [currentTime, setCurrentTime] = useState(initialTime);
  const [artifacts, setArtifacts] = useState<Artifact[]>(() =>
    initialCinemaOn ? defaultArtifactsFor(TEST_FILM) : [],
  );

  const handleToggleCinema = useCallback((next: boolean) => {
    setCinemaOn(next);
    setArtifacts(next ? defaultArtifactsFor(TEST_FILM) : []);
  }, []);

  const handleArtifactSelect = useCallback((artifactIndex: number) => {
    const clicked = TEST_FILM.artifacts[artifactIndex];
    if (!clicked) return;
    setArtifacts((prev) =>
      prev.some((a) => a.id === clicked.id)
        ? prev.filter((a) => a.id !== clicked.id)
        : [...prev, clicked],
    );
  }, []);

  const handleTimestampClick = useCallback((ts: { time: string }) => {
    setCurrentTime(parseTimeToSeconds(ts.time));
  }, []);

  const progressPct = Math.min(
    100,
    Math.max(0, (currentTime / TEST_FILM_DURATION) * 100),
  );

  return (
    <div className="min-h-screen bg-[#0f0f0f] text-zinc-100">
      {/* Mock YouTube top bar — hidden when Cinema Mode is active */}
      {!cinemaOn && (
        <header className="flex h-14 items-center justify-between border-b border-zinc-800 px-6">
          <div className="flex items-center gap-2">
            <span className="inline-block h-4 w-6 rounded-sm bg-red-600" />
            <span className="text-sm font-semibold tracking-tight text-zinc-100">
              YouTube
            </span>
          </div>
          <div className="h-8 w-80 rounded-full border border-zinc-700 bg-zinc-900 px-4 text-xs leading-8 text-zinc-500">
            Search
          </div>
          <div className="h-7 w-7 rounded-full bg-zinc-700" />
        </header>
      )}

      <main className="mx-auto flex max-w-[1360px] gap-6 p-6">
        {/* Primary column: mock player + App timeline overlay */}
        <section className="min-w-0 flex-1">
          <div className="relative flex aspect-video w-full flex-col justify-between overflow-hidden rounded-xl border border-zinc-800 bg-gradient-to-br from-zinc-900 via-black to-zinc-950 p-6">
            <div className="flex items-center justify-between text-xs text-zinc-400">
              <span className="font-[Cinzel] uppercase tracking-widest text-zinc-300">
                {TEST_FILM.title}
              </span>
              <span className="rounded bg-zinc-800/80 px-2 py-0.5 font-mono text-[11px] text-zinc-300">
                {cinemaOn ? 'Cinema Mode Active' : 'Standard Watch Page'}
              </span>
            </div>

            <div className="flex flex-col items-center gap-2 text-center">
              <div className="font-mono text-3xl font-medium tracking-wider text-zinc-100">
                {formatTime(currentTime)}
              </div>
              <p className="text-xs text-zinc-500">
                {cinemaOn
                  ? 'Scrub the timeline below or click an event marker to toggle sidebar Details cards.'
                  : 'Toggle Cinema Mode in the sidebar to reveal timelines and film artifacts.'}
              </p>
            </div>

            <div className="space-y-2">
              <div className="h-1 w-full overflow-hidden rounded-full bg-zinc-800">
                <div
                  className="h-full bg-red-600 transition-all duration-150"
                  style={{ width: `${progressPct}%` }}
                />
              </div>
              <div className="flex items-center justify-between font-mono text-[11px] text-zinc-400">
                <span>
                  {formatTime(currentTime)} / {formatTime(TEST_FILM_DURATION)}
                </span>
                <span>{artifacts.length} sidebar cards open</span>
              </div>
            </div>
          </div>

          {cinemaOn && (
            <FilmTimelines
              film={TEST_FILM}
              currentTime={currentTime}
              duration={TEST_FILM_DURATION}
              onSeek={setCurrentTime}
              onArtifactSelect={handleArtifactSelect}
            />
          )}

          {/* Mock below-player metadata — hidden in Cinema Mode */}
          {!cinemaOn && (
            <div className="mt-4 space-y-3">
              <h1 className="text-lg font-semibold text-zinc-100">
                {TEST_FILM.title} (Full Feature)
              </h1>
              <div className="rounded-xl bg-zinc-900/80 p-4 text-xs leading-relaxed text-zinc-400">
                Mock YouTube video description and comments area. This section
                hides automatically when Cinema Mode is enabled.
              </div>
            </div>
          )}
        </section>

        {/* Secondary column: Sidebar + mock recommendations */}
        <aside className="w-[380px] shrink-0">
          <SidebarView
            toggle={
              <CinemaModeToggleView
                cinemaOn={cinemaOn}
                onToggle={handleToggleCinema}
              />
            }
            cinemaOn={cinemaOn}
            artifacts={artifacts}
            onTimestampClick={handleTimestampClick}
          />

          {!cinemaOn && (
            <div className="mt-2 space-y-3">
              {['Up next: Scene Analysis', 'Related Essay', 'Director Q&A'].map(
                (label) => (
                  <div
                    key={label}
                    className="flex gap-3 rounded-lg bg-zinc-900/60 p-2"
                  >
                    <div className="h-16 w-28 shrink-0 rounded bg-zinc-800" />
                    <div className="space-y-1.5 py-1">
                      <div className="text-xs font-medium text-zinc-300">
                        {label}
                      </div>
                      <div className="text-[11px] text-zinc-500">
                        Mock recommendation
                      </div>
                    </div>
                  </div>
                ),
              )}
            </div>
          )}
        </aside>
      </main>
    </div>
  );
}

const meta = {
  title: 'Content/Mock YouTube Cinema Mode',
  component: MockYouTubeCinemaMode,
  parameters: {
    layout: 'fullscreen',
    backgrounds: {
      default: 'youtube-dark',
      values: [{ name: 'youtube-dark', value: '#0f0f0f' }],
    },
  },
  tags: ['autodocs'],
} satisfies Meta<typeof MockYouTubeCinemaMode>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Default: Story = {
  args: {
    initialCinemaOn: false,
    initialTime: 320,
  },
};

export const CinemaModeActive: Story = {
  args: {
    initialCinemaOn: true,
    initialTime: 1850,
  },
};
