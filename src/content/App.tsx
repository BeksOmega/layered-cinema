import { useCallback, useEffect, useState } from 'react';
import { Timeline, type TimelineEvent } from '@/components/Timeline/Timeline';
import { extractYoutubeVideoId, getFilmData } from '@/lib/filmIndex';
import type { Film } from '@/lib/schema';

interface ArtifactEvent extends TimelineEvent {
  artifactIndex: number;
}

export interface AppProps {
  cinemaOn?: boolean;
  film?: Film | null;
  currentTime?: number;
  duration?: number;
  videoRect?: Pick<DOMRect, 'left' | 'bottom' | 'width'> | null;
  onSeek?: (time: number) => void;
  onArtifactSelect?: (artifactIndex: number) => void;
  /** Render inline in normal document flow instead of as a fixed overlay. */
  inline?: boolean;
}

export default function App({
  cinemaOn: cinemaOnProp,
  film: filmProp,
  currentTime: currentTimeProp,
  duration: durationProp,
  videoRect: videoRectProp,
  onSeek,
  onArtifactSelect,
  inline = false,
}: AppProps) {
  const isCinemaControlled = cinemaOnProp !== undefined;
  const isFilmControlled = filmProp !== undefined;
  const isTimeControlled =
    currentTimeProp !== undefined || durationProp !== undefined;
  const isRectControlled = videoRectProp !== undefined || inline;

  const [internalCinemaOn, setInternalCinemaOn] = useState(() =>
    isCinemaControlled
      ? cinemaOnProp
      : document.documentElement.dataset.layeredCinema === 'on',
  );
  const [internalFilm, setInternalFilm] = useState<Film | null>(null);
  const [internalCurrentTime, setInternalCurrentTime] = useState(0);
  const [internalDuration, setInternalDuration] = useState(0);
  const [internalVideoRect, setInternalVideoRect] = useState<DOMRect | null>(
    null,
  );

  const cinemaOn = cinemaOnProp ?? internalCinemaOn;
  const film = isFilmControlled ? filmProp : internalFilm;
  const currentTime = currentTimeProp ?? internalCurrentTime;
  const duration = durationProp ?? internalDuration;
  const videoRect = videoRectProp ?? internalVideoRect;

  useEffect(() => {
    if (isCinemaControlled) return;
    const obs = new MutationObserver(() => {
      setInternalCinemaOn(
        document.documentElement.dataset.layeredCinema === 'on',
      );
    });
    obs.observe(document.documentElement, {
      attributes: true,
      attributeFilter: ['data-layered-cinema'],
    });
    return () => obs.disconnect();
  }, [isCinemaControlled]);

  useEffect(() => {
    if (isFilmControlled) return;
    if (!cinemaOn) {
      console.log('[layered-cinema] App: cinema mode off, clearing film');
      setInternalFilm(null);
      return;
    }
    const videoId = extractYoutubeVideoId(window.location.href);
    console.log('[layered-cinema] App: cinema mode on, videoId=', videoId);
    if (!videoId) return;
    let cancelled = false;
    getFilmData(videoId).then((data) => {
      if (cancelled) return;
      console.log(
        '[layered-cinema] App: film data result for',
        videoId,
        '->',
        data ? `"${data.title}" (${data.artifacts.length} artifacts)` : 'null',
      );
      setInternalFilm(data);
    });
    return () => {
      cancelled = true;
    };
  }, [cinemaOn, isFilmControlled]);

  useEffect(() => {
    if (isTimeControlled || !cinemaOn) return;
    const id = setInterval(() => {
      const video = document.querySelector('video');
      if (!video) return;
      setInternalCurrentTime(video.currentTime);
      if (Number.isFinite(video.duration)) setInternalDuration(video.duration);
    }, 200);
    return () => clearInterval(id);
  }, [cinemaOn, isTimeControlled]);

  useEffect(() => {
    if (isRectControlled || !cinemaOn) return;
    const player =
      document.querySelector<Element>('#movie_player') ??
      document.querySelector('video');
    if (!player) return;
    const update = () => setInternalVideoRect(player.getBoundingClientRect());
    update();
    const ro = new ResizeObserver(update);
    ro.observe(player);
    window.addEventListener('resize', update);
    return () => {
      ro.disconnect();
      window.removeEventListener('resize', update);
    };
  }, [cinemaOn, isRectControlled]);

  const handleSeek = useCallback(
    (time: number) => {
      if (onSeek) {
        onSeek(time);
        return;
      }
      const video = document.querySelector('video');
      if (video) video.currentTime = time;
    },
    [onSeek],
  );

  if (!cinemaOn || !film || film.artifacts.length === 0) return null;

  const activeFilm = film;

  function makeEvents(artifacts: Film['artifacts']): ArtifactEvent[] {
    return artifacts.flatMap((artifact) => {
      const artifactIndex = activeFilm.artifacts.indexOf(artifact);
      return artifact.timestamps.map((ts) => ({
        start: ts.time,
        end:
          ts.endTime ??
          Math.min(ts.time + 10, duration > 0 ? duration : ts.time + 10),
        label: artifact.title + (ts.label ? ` — ${ts.label}` : ''),
        artifactIndex,
      }));
    });
  }

  function formatTag(tag: string): string {
    return tag
      .split('-')
      .map((w) => w[0].toUpperCase() + w.slice(1))
      .join(' ');
  }

  const timelines =
    activeFilm.defaultTimelineTags.length > 0
      ? activeFilm.defaultTimelineTags.map((tag) => ({
          label: formatTag(tag),
          events: makeEvents(
            activeFilm.artifacts.filter((a) => a.tags.includes(tag)),
          ),
        }))
      : [{ label: '', events: makeEvents(activeFilm.artifacts) }];

  const containerClassName = inline
    ? 'px-6 pt-3 pb-4 flex flex-col gap-2'
    : 'fixed z-[9999999] px-6 pt-3 pb-4 flex flex-col gap-2';

  const containerStyle = inline
    ? undefined
    : videoRect
      ? {
          left: videoRect.left,
          top: videoRect.bottom,
          width: videoRect.width,
        }
      : { left: 0, right: 0, top: 0 };

  return (
    <div className={containerClassName} style={containerStyle}>
      {timelines.map(({ label, events }) => (
        <div key={label || '_all'} className="flex items-center gap-3">
          {label && (
            <span className="w-16 flex-none text-right font-[Cinzel] text-[9px] uppercase tracking-widest text-zinc-500">
              {label}
            </span>
          )}
          <div className="min-w-0 flex-1">
            <Timeline
              duration={duration}
              currentTime={currentTime}
              events={events}
              onChange={handleSeek}
              onEventClick={(_ev, i) => {
                const artifactIndex = events[i].artifactIndex;
                if (onArtifactSelect) {
                  onArtifactSelect(artifactIndex);
                  return;
                }
                document.dispatchEvent(
                  new CustomEvent('layered-cinema:artifact-select', {
                    detail: { artifactIndex },
                  }),
                );
              }}
            />
          </div>
        </div>
      ))}
    </div>
  );
}
