import { useCallback, useEffect, useState } from 'react';
import { getFilmData } from '@/lib/filmIndex';
import type { Artifact, Film } from '@/lib/schema';
import CinemaModeToggle from './CinemaModeToggle';
import Details from './components/Details';

export function defaultArtifactsFor(film: Film): Artifact[] {
  const seen = new Set<string>();
  const result: Artifact[] = [];
  for (const tag of film.defaultTimelineTags) {
    const matches = film.artifacts.filter((a) => a.tags.includes(tag));
    if (matches.length === 1 && !seen.has(matches[0].id)) {
      seen.add(matches[0].id);
      result.push(matches[0]);
    }
  }
  return result;
}

export function formatTime(seconds: number): string {
  const h = Math.floor(seconds / 3600);
  const m = Math.floor((seconds % 3600) / 60);
  const s = Math.floor(seconds % 60);
  if (h > 0)
    return `${h}:${String(m).padStart(2, '0')}:${String(s).padStart(2, '0')}`;
  return `${m}:${String(s).padStart(2, '0')}`;
}

export function parseTimeToSeconds(time: string): number {
  const parts = time.split(':').map(Number);
  return parts.length === 3
    ? parts[0] * 3600 + parts[1] * 60 + parts[2]
    : parts[0] * 60 + parts[1];
}

export interface SidebarProps {
  videoId?: string;
  cinemaOn?: boolean;
  film?: Film | null;
  artifacts?: Artifact[];
  onToggleCinema?: (checked: boolean) => void;
  onTimestampClick?: (timestamp: { time: string }) => void;
}

export default function Sidebar({
  videoId,
  cinemaOn: cinemaOnProp,
  film: filmProp,
  artifacts: artifactsProp,
  onToggleCinema,
  onTimestampClick,
}: SidebarProps) {
  const isCinemaControlled = cinemaOnProp !== undefined;
  const isFilmControlled = filmProp !== undefined;
  const isArtifactsControlled = artifactsProp !== undefined;

  const [internalCinemaOn, setInternalCinemaOn] = useState(() =>
    isCinemaControlled
      ? cinemaOnProp
      : document.documentElement.dataset.layeredCinema === 'on',
  );
  const [internalFilm, setInternalFilm] = useState<Film | null>(null);
  const [internalArtifacts, setInternalArtifacts] = useState<Artifact[]>(() =>
    cinemaOnProp && filmProp ? defaultArtifactsFor(filmProp) : [],
  );

  const cinemaOn = cinemaOnProp ?? internalCinemaOn;
  const film = isFilmControlled ? filmProp : internalFilm;
  const artifacts = artifactsProp ?? internalArtifacts;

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
    if (isArtifactsControlled) return;
    if (!cinemaOn) {
      if (!isFilmControlled) setInternalFilm(null);
      setInternalArtifacts([]);
      return;
    }
    if (isFilmControlled) {
      setInternalArtifacts(filmProp ? defaultArtifactsFor(filmProp) : []);
      return;
    }
    if (!videoId) return;
    let cancelled = false;
    getFilmData(videoId).then((data) => {
      if (cancelled) return;
      setInternalFilm(data);
      setInternalArtifacts(data ? defaultArtifactsFor(data) : []);
    });
    return () => {
      cancelled = true;
    };
  }, [cinemaOn, videoId, isFilmControlled, isArtifactsControlled, filmProp]);

  useEffect(() => {
    if (isArtifactsControlled) return;
    const handler = (e: Event) => {
      const { artifactIndex } = (e as CustomEvent<{ artifactIndex: number }>)
        .detail;
      const clicked = film?.artifacts[artifactIndex];
      if (!clicked) return;
      setInternalArtifacts((prev) =>
        prev.some((a) => a.id === clicked.id)
          ? prev.filter((a) => a.id !== clicked.id)
          : [...prev, clicked],
      );
    };
    document.addEventListener('layered-cinema:artifact-select', handler);
    return () =>
      document.removeEventListener('layered-cinema:artifact-select', handler);
  }, [film, isArtifactsControlled]);

  const handleTimestampClick = useCallback(
    (ts: { time: string }) => {
      if (onTimestampClick) {
        onTimestampClick(ts);
        return;
      }
      const seconds = parseTimeToSeconds(ts.time);
      const video = document.querySelector('video');
      if (video) video.currentTime = seconds;
    },
    [onTimestampClick],
  );

  const toggleProps =
    isCinemaControlled || onToggleCinema !== undefined
      ? { cinemaOn, onToggle: onToggleCinema }
      : { videoId };

  return (
    <div>
      <CinemaModeToggle {...toggleProps} />
      {cinemaOn &&
        artifacts.map((artifact) => (
          <Details
            key={artifact.id}
            inline
            title={artifact.title}
            description={artifact.description ?? ''}
            timestamps={artifact.timestamps.map((ts) => ({
              time: formatTime(ts.time),
            }))}
            tags={artifact.tags}
            onTimestampClick={handleTimestampClick}
          />
        ))}
    </div>
  );
}
