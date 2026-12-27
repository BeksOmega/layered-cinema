import { useState, useEffect, useCallback } from 'react';
import CinemaModeToggle, { CinemaModeToggleView } from './CinemaModeToggle';
import Details from './components/Details';
import { getFilmData } from '@/lib/filmIndex';
import type { Film, Artifact } from '@/lib/schema';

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
  if (h > 0) return `${h}:${String(m).padStart(2, '0')}:${String(s).padStart(2, '0')}`;
  return `${m}:${String(s).padStart(2, '0')}`;
}

export function parseTimeToSeconds(time: string): number {
  const parts = time.split(':').map(Number);
  return parts.length === 3
    ? parts[0] * 3600 + parts[1] * 60 + parts[2]
    : parts[0] * 60 + parts[1];
}

function ArtifactList({
  artifacts,
  onTimestampClick,
}: {
  artifacts: Artifact[];
  onTimestampClick: (ts: { time: string }) => void;
}) {
  return (
    <>
      {artifacts.map((artifact) => (
        <Details
          key={artifact.id}
          inline
          title={artifact.title}
          description={artifact.description ?? ''}
          timestamps={artifact.timestamps.map((ts) => ({ time: formatTime(ts.time) }))}
          tags={artifact.tags}
          onTimestampClick={onTimestampClick}
        />
      ))}
    </>
  );
}

export interface SidebarViewProps {
  cinemaOn: boolean;
  artifacts: Artifact[];
  onToggleCinema: (checked: boolean) => void;
  onTimestampClick: (timestamp: { time: string }) => void;
}

export function SidebarView({
  cinemaOn,
  artifacts,
  onToggleCinema,
  onTimestampClick,
}: SidebarViewProps) {
  return (
    <div>
      <CinemaModeToggleView cinemaOn={cinemaOn} onToggle={onToggleCinema} />
      {cinemaOn && (
        <ArtifactList
          artifacts={artifacts}
          onTimestampClick={onTimestampClick}
        />
      )}
    </div>
  );
}

interface Props {
  videoId: string;
}

export default function Sidebar({ videoId }: Props) {
  const [cinemaOn, setCinemaOn] = useState(
    () => document.documentElement.dataset.layeredCinema === 'on',
  );
  const [film, setFilm] = useState<Film | null>(null);
  const [artifacts, setArtifacts] = useState<Artifact[]>([]);

  useEffect(() => {
    const obs = new MutationObserver(() => {
      setCinemaOn(document.documentElement.dataset.layeredCinema === 'on');
    });
    obs.observe(document.documentElement, {
      attributes: true,
      attributeFilter: ['data-layered-cinema'],
    });
    return () => obs.disconnect();
  }, []);

  useEffect(() => {
    if (!cinemaOn) {
      setFilm(null);
      setArtifacts([]);
      return;
    }
    let cancelled = false;
    getFilmData(videoId).then((data) => {
      if (cancelled) return;
      setFilm(data);
      setArtifacts(data ? defaultArtifactsFor(data) : []);
    });
    return () => {
      cancelled = true;
    };
  }, [cinemaOn, videoId]);

  useEffect(() => {
    const handler = (e: Event) => {
      const { artifactIndex } = (e as CustomEvent<{ artifactIndex: number }>).detail;
      const clicked = film?.artifacts[artifactIndex];
      if (!clicked) return;
      setArtifacts((prev) =>
        prev.some((a) => a.id === clicked.id)
          ? prev.filter((a) => a.id !== clicked.id)
          : [...prev, clicked],
      );
    };
    document.addEventListener('layered-cinema:artifact-select', handler);
    return () => document.removeEventListener('layered-cinema:artifact-select', handler);
  }, [film]);

  const handleTimestampClick = useCallback((ts: { time: string }) => {
    const seconds = parseTimeToSeconds(ts.time);
    const video = document.querySelector('video');
    if (video) video.currentTime = seconds;
  }, []);

  return (
    <div>
      <CinemaModeToggle videoId={videoId} />
      {cinemaOn && (
        <ArtifactList
          artifacts={artifacts}
          onTimestampClick={handleTimestampClick}
        />
      )}
    </div>
  );
}
