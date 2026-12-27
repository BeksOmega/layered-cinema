import JSON5 from 'json5';
import { type KeyboardEvent, useEffect, useMemo, useState } from 'react';
import { Timeline, type TimelineEvent } from '@/components/Timeline/Timeline';
import { Button } from '@/components/ui/button';
import Details, { type MediaItem } from '@/content/components/Details';
import YouTubeEmbed from '@/content/components/YouTubeEmbed';
import {
  type Artifact,
  extractYoutubeVideoId,
  type Film,
  FilmSchema,
  KEBAB_RE,
  type Timestamp,
  YOUTUBE_SHORT_HOST,
  YOUTUBE_WATCH_HOSTS,
} from '@/lib/schema';
import {
  MAX_SLUG_LENGTH,
  serializeFilmJson5,
  validateSubmissionSafety,
} from '@/lib/submissionSafety';
import { formatTime } from '@/lib/time';
import { cn } from '@/lib/utils';
import {
  type FilmCatalogEntry,
  fetchFilmByFilename,
  fetchFilmCatalog,
  getEditorDataBaseUrl,
  getSubmitApiUrl,
  getTurnstileSiteKey,
  type SubmitFilmResponse,
  submitFilmEdit,
} from './api';
import TurnstileWidget from './TurnstileWidget';

const DEFAULT_DURATION_SECONDS = 3600;

export interface EditorAppProps {
  initialFilm?: Film;
  initialSlug?: string;
  dataBaseUrl?: string;
  submitApiUrl?: string;
  turnstileSiteKey?: string;
  fetchImpl?: typeof fetch;
}

interface EditorTimelineEvent extends TimelineEvent {
  source?: Timestamp;
  initialStart?: number;
  initialEnd?: number;
}

function createEmptyArtifact(existingArtifacts: Artifact[]): Artifact {
  const usedIds = new Set(existingArtifacts.map((a) => a.id));
  let n = 1;
  while (usedIds.has(`artifact-${n}`)) {
    n += 1;
  }
  return {
    id: `artifact-${n}`,
    title: `Untitled Artifact ${n}`,
    description: '',
    tags: [],
    timestamps: [],
    videos: [],
    links: [],
  };
}

function createDefaultFilm(): Film {
  return {
    title: '',
    youtubeLink: '',
    defaultTimelineTags: [],
    artifacts: [
      {
        id: 'opening-motif',
        title: 'Opening Motif',
        description: '',
        tags: ['motif'],
        timestamps: [{ time: 60, endTime: 120, label: 'Opening scene' }],
        videos: [],
        links: [],
      },
    ],
  };
}

export function slugifyTitle(input: string): string {
  return input
    .toLowerCase()
    .normalize('NFKD')
    .replace(/[\u0300-\u036f]/g, '')
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '')
    .slice(0, MAX_SLUG_LENGTH)
    .replace(/-+$/, '');
}

export function normalizeYoutubeShortLink(rawUrl: string): string {
  const trimmed = rawUrl.trim();
  if (!trimmed) return trimmed;
  try {
    const parsed = new URL(trimmed);
    const host = parsed.hostname.toLowerCase().replace(/\.$/, '');
    let videoId: string | null = null;
    if (host === YOUTUBE_SHORT_HOST) {
      videoId = parsed.pathname.replace(/^\/+/, '').split('/')[0] || null;
    } else if (YOUTUBE_WATCH_HOSTS.has(host)) {
      if (parsed.pathname === '/watch') {
        videoId = parsed.searchParams.get('v');
      } else if (parsed.pathname.startsWith('/embed/')) {
        videoId = parsed.pathname.slice('/embed/'.length).split('/')[0] || null;
      } else if (parsed.pathname.startsWith('/shorts/')) {
        videoId =
          parsed.pathname.slice('/shorts/'.length).split('/')[0] || null;
      }
    }
    if (!videoId || !/^[\w-]+$/.test(videoId)) {
      return trimmed;
    }
    const t = parsed.searchParams.get('t') ?? parsed.searchParams.get('start');
    return t
      ? `https://youtu.be/${videoId}?t=${encodeURIComponent(t)}`
      : `https://youtu.be/${videoId}`;
  } catch {
    return trimmed;
  }
}

export function parseFlexibleTime(input: string): number | null {
  const trimmed = input.trim();
  if (!trimmed) return null;
  if (/^\d+(?:\.\d+)?$/.test(trimmed)) {
    return Math.max(0, Math.round(Number(trimmed)));
  }
  const parts = trimmed.split(':').map((p) => Number(p));
  if (parts.some((n) => !Number.isFinite(n) || n < 0)) return null;
  if (parts.length === 2) {
    return Math.round(parts[0] * 60 + parts[1]);
  }
  if (parts.length === 3) {
    return Math.round(parts[0] * 3600 + parts[1] * 60 + parts[2]);
  }
  return null;
}

export function extractStartParam(url: string): number | undefined {
  try {
    const parsed = new URL(url);
    const t = parsed.searchParams.get('t') ?? parsed.searchParams.get('start');
    if (!t) return undefined;
    if (/^\d+s?$/i.test(t)) {
      return Number.parseInt(t, 10);
    }
    const hms = /^(?:(\d+)h)?(?:(\d+)m)?(?:(\d+)s)?$/i.exec(t);
    if (hms && (hms[1] || hms[2] || hms[3])) {
      return (
        Number(hms[1] ?? 0) * 3600 +
        Number(hms[2] ?? 0) * 60 +
        Number(hms[3] ?? 0)
      );
    }
    return undefined;
  } catch {
    return undefined;
  }
}

const inputClass = cn(
  'font-instrument-sans bg-[#0d0b09] text-[#bdb5a2] text-[13px] leading-[1.6]',
  'border border-[#2a2418] rounded-[2px] px-2.5 py-1.5',
  'placeholder:text-[#554e41]',
  'focus:outline-none focus:border-brick-red-700',
  'transition-colors duration-150 w-full',
);

const labelClass =
  'font-cinzel text-brick-red-500 text-[10px] font-normal tracking-[0.2em] uppercase mb-1.5 block';

const cardClass =
  'rounded-[2px] border border-[#222018] bg-[#0d0b09] p-4 shadow-[0_4px_24px_rgba(0,0,0,0.45)]';

const outlineButtonClass =
  'h-auto rounded-[2px] border-[#2a2418] bg-transparent text-[11px] text-[#bdb5a2] hover:border-brick-red-800 hover:bg-[rgba(214,16,69,0.08)] hover:text-brick-red-400';

export default function EditorApp({
  initialFilm,
  initialSlug,
  dataBaseUrl = getEditorDataBaseUrl(),
  submitApiUrl = getSubmitApiUrl(),
  turnstileSiteKey = getTurnstileSiteKey(),
  fetchImpl = fetch,
}: EditorAppProps) {
  const [catalog, setCatalog] = useState<FilmCatalogEntry[]>([]);
  const [catalogError, setCatalogError] = useState<string | null>(null);
  const [loadingFilm, setLoadingFilm] = useState(false);

  const [film, setFilm] = useState<Film>(
    () => initialFilm ?? createDefaultFilm(),
  );
  const [slug, setSlug] = useState<string>(() => initialSlug ?? 'my-new-film');
  const [slugManuallyEdited, setSlugManuallyEdited] = useState<boolean>(
    Boolean(initialSlug),
  );
  const [selectedArtifactIndex, setSelectedArtifactIndex] = useState(0);
  const [artifactSwitchNonce, setArtifactSwitchNonce] = useState(0);

  const [duration, setDuration] = useState<number>(DEFAULT_DURATION_SECONDS);
  const [currentTime, setCurrentTime] = useState<number>(0);
  const [embedStart, setEmbedStart] = useState<number | undefined>(undefined);
  const [embedNonce, setEmbedNonce] = useState<number>(0);

  const [defaultTagInput, setDefaultTagInput] = useState('');
  const [defaultTagError, setDefaultTagError] = useState('');

  const [showJsonPreview, setShowJsonPreview] = useState(false);
  const [showImportPanel, setShowImportPanel] = useState(false);
  const [importText, setImportText] = useState('');
  const [importError, setImportError] = useState<string | null>(null);
  const [copiedJson, setCopiedJson] = useState(false);
  const [copyError, setCopyError] = useState<string | null>(null);

  const [summary, setSummary] = useState('');
  const [turnstileToken, setTurnstileToken] = useState('');
  const [turnstileResetSignal, setTurnstileResetSignal] = useState(0);
  const [submitting, setSubmitting] = useState(false);
  const [submitError, setSubmitError] = useState<string | null>(null);
  const [submitResult, setSubmitResult] = useState<SubmitFilmResponse | null>(
    null,
  );

  useEffect(() => {
    let cancelled = false;
    fetchFilmCatalog(dataBaseUrl, fetchImpl)
      .then((entries) => {
        if (!cancelled) {
          setCatalog(entries);
          setCatalogError(null);
        }
      })
      .catch((err) => {
        if (!cancelled) {
          setCatalogError(
            err instanceof Error ? err.message : 'Failed to load film catalog',
          );
        }
      });
    return () => {
      cancelled = true;
    };
  }, [dataBaseUrl, fetchImpl]);

  const safeSelectedIndex = Math.min(
    selectedArtifactIndex,
    Math.max(0, film.artifacts.length - 1),
  );
  const selectedArtifact: Artifact | undefined =
    film.artifacts[safeSelectedIndex];

  const mainVideoId = useMemo(
    () => (film.youtubeLink ? extractYoutubeVideoId(film.youtubeLink) : null),
    [film.youtubeLink],
  );

  // Ensure timeline duration covers the furthest timestamp
  const effectiveDuration = useMemo(() => {
    const maxTs = film.artifacts.reduce((maxAcc, artifact) => {
      const aMax = artifact.timestamps.reduce(
        (tAcc, ts) => Math.max(tAcc, ts.endTime ?? ts.time + 15),
        0,
      );
      return Math.max(maxAcc, aMax);
    }, 0);
    return Math.max(duration, Math.ceil(maxTs + 60), 60);
  }, [duration, film.artifacts]);

  const validation = useMemo(
    () => validateSubmissionSafety(film, slug),
    [film, slug],
  );

  const json5Output = useMemo(() => serializeFilmJson5(film), [film]);

  const timelineEvents: EditorTimelineEvent[] = useMemo(() => {
    if (!selectedArtifact) return [];
    return selectedArtifact.timestamps.map((ts) => {
      const start = ts.time;
      const end = ts.endTime ?? Math.min(ts.time + 15, effectiveDuration);
      return {
        start,
        end,
        label: ts.label || `${selectedArtifact.title} (${formatTime(ts.time)})`,
        source: ts,
        initialStart: start,
        initialEnd: end,
      };
    });
  }, [selectedArtifact, effectiveDuration]);

  const artifactMedia: MediaItem[] = useMemo(() => {
    if (!selectedArtifact) return [];
    const items: MediaItem[] = [];
    for (const v of selectedArtifact.videos) {
      const vid = extractYoutubeVideoId(v.youtubeLink);
      if (!vid) continue;
      const start = extractStartParam(v.youtubeLink);
      const end =
        start != null && v.duration != null ? start + v.duration : undefined;
      items.push({
        type: 'youtube',
        videoId: vid,
        start,
        end,
        title: v.type
          ? `${selectedArtifact.title} (${v.type})`
          : selectedArtifact.title,
      });
    }
    return items;
  }, [selectedArtifact]);

  function loadFilm(nextFilm: Film, nextSlug: string, slugIsManual: boolean) {
    setFilm(nextFilm);
    setSlug(nextSlug);
    setSlugManuallyEdited(slugIsManual);
    setSelectedArtifactIndex(0);
    setArtifactSwitchNonce((n) => n + 1);
    setDuration(DEFAULT_DURATION_SECONDS);
    setCurrentTime(0);
    setEmbedStart(undefined);
    setEmbedNonce((n) => n + 1);
    setDefaultTagInput('');
    setDefaultTagError('');
    setSummary('');
    setCopyError(null);
    setSubmitResult(null);
    setSubmitError(null);
  }

  async function handleSelectExistingFilm(filename: string) {
    if (!filename) return;
    setLoadingFilm(true);
    setCatalogError(null);
    try {
      const loaded = await fetchFilmByFilename(
        filename,
        dataBaseUrl,
        fetchImpl,
      );
      loadFilm(loaded, filename.replace(/\.json5$/i, ''), true);
    } catch (err) {
      setCatalogError(
        err instanceof Error ? err.message : `Failed to load ${filename}`,
      );
    } finally {
      setLoadingFilm(false);
    }
  }

  function handleNewFilm() {
    loadFilm(createDefaultFilm(), 'my-new-film', false);
  }

  function handleFilmTitleChange(nextTitle: string) {
    setFilm((prev) => ({ ...prev, title: nextTitle }));
    if (!slugManuallyEdited) {
      const derived = slugifyTitle(nextTitle);
      if (derived) setSlug(derived);
    }
  }

  function handleAddDefaultTag(e: KeyboardEvent<HTMLInputElement>) {
    if (e.key !== 'Enter') return;
    e.preventDefault();
    const tag = defaultTagInput.trim();
    if (!tag) return;
    if (!KEBAB_RE.test(tag)) {
      setDefaultTagError('Use lowercase kebab-case (e.g. visual-motif)');
      return;
    }
    if (film.defaultTimelineTags.includes(tag)) {
      setDefaultTagError('Tag already added');
      return;
    }
    setFilm((prev) => ({
      ...prev,
      defaultTimelineTags: [...prev.defaultTimelineTags, tag],
    }));
    setDefaultTagInput('');
    setDefaultTagError('');
  }

  function handleRemoveDefaultTag(tag: string) {
    setFilm((prev) => ({
      ...prev,
      defaultTimelineTags: prev.defaultTimelineTags.filter((t) => t !== tag),
    }));
  }

  function updateSelectedArtifact(updater: (artifact: Artifact) => Artifact) {
    setFilm((prev) => ({
      ...prev,
      artifacts: prev.artifacts.map((a, idx) =>
        idx === safeSelectedIndex ? updater(a) : a,
      ),
    }));
  }

  function handleDetailsArtifactChange(partial: Partial<Artifact>) {
    updateSelectedArtifact((current) => ({
      ...current,
      title: partial.title ?? current.title,
      description: partial.description ?? current.description,
      tags: partial.tags ?? current.tags,
      videos: (partial.videos ?? current.videos).map((v) => ({
        ...v,
        youtubeLink: v.youtubeLink ?? '',
      })),
      links: (partial.links ?? current.links).map((l) => ({
        ...l,
        url: l.url ?? '',
        title: l.title ?? '',
      })),
    }));
  }

  function handleTimelineEventsChange(nextEvents: TimelineEvent[]) {
    updateSelectedArtifact((current) => {
      const nextTimestamps: Timestamp[] = nextEvents.map((ev) => {
        const editorEv = ev as EditorTimelineEvent;
        if (
          editorEv.source &&
          editorEv.start === editorEv.initialStart &&
          editorEv.end === editorEv.initialEnd
        ) {
          return editorEv.source;
        }
        const start = Math.max(0, Math.round(editorEv.start));
        const end = Math.max(start + 1, Math.round(editorEv.end));
        const existingLabel = editorEv.source?.label;
        return {
          time: start,
          endTime: end,
          ...(existingLabel ? { label: existingLabel } : {}),
        };
      });
      return { ...current, timestamps: nextTimestamps };
    });
  }

  function handleAddTimestampAtPlayhead() {
    if (!selectedArtifact) return;
    const start = Math.max(0, Math.round(currentTime));
    const end = Math.min(effectiveDuration, start + 15);
    updateSelectedArtifact((current) => ({
      ...current,
      timestamps: [
        ...current.timestamps,
        { time: start, endTime: end > start ? end : start + 1, label: '' },
      ],
    }));
  }

  function handleUpdateTimestamp(index: number, patch: Partial<Timestamp>) {
    updateSelectedArtifact((current) => ({
      ...current,
      timestamps: current.timestamps.map((ts, idx) =>
        idx === index ? { ...ts, ...patch } : ts,
      ),
    }));
  }

  function handleRemoveTimestamp(index: number) {
    updateSelectedArtifact((current) => ({
      ...current,
      timestamps: current.timestamps.filter((_, idx) => idx !== index),
    }));
  }

  function handleJumpToTime(seconds: number) {
    setCurrentTime(seconds);
    setEmbedStart(Math.floor(seconds));
    setEmbedNonce((n) => n + 1);
  }

  function handleAddArtifact() {
    const nextArtifact = createEmptyArtifact(film.artifacts);
    setFilm((prev) => ({
      ...prev,
      artifacts: [...prev.artifacts, nextArtifact],
    }));
    setSelectedArtifactIndex(film.artifacts.length);
    setArtifactSwitchNonce((n) => n + 1);
  }

  function handleRemoveArtifact(index: number) {
    setFilm((prev) => {
      const next = prev.artifacts.filter((_, idx) => idx !== index);
      return { ...prev, artifacts: next };
    });
    setSelectedArtifactIndex((prevIdx) =>
      index < prevIdx
        ? prevIdx - 1
        : Math.max(0, Math.min(prevIdx, film.artifacts.length - 2)),
    );
    setArtifactSwitchNonce((n) => n + 1);
  }

  function handleNormalizeAllYoutubeLinks() {
    setFilm((prev) => ({
      ...prev,
      youtubeLink: normalizeYoutubeShortLink(prev.youtubeLink),
      artifacts: prev.artifacts.map((artifact) => ({
        ...artifact,
        videos: artifact.videos.map((v) => ({
          ...v,
          youtubeLink: normalizeYoutubeShortLink(v.youtubeLink),
        })),
      })),
    }));
    setArtifactSwitchNonce((n) => n + 1);
  }

  function handleImportJson5() {
    try {
      const parsed = JSON5.parse(importText);
      const result = FilmSchema.safeParse(parsed);
      if (!result.success) {
        setImportError(
          result.error.issues
            .map((i) => `${i.path.join('.') || 'film'}: ${i.message}`)
            .join('; '),
        );
        return;
      }
      const derived = slugifyTitle(result.data.title);
      loadFilm(result.data, derived || 'my-new-film', false);
      setImportError(null);
      setShowImportPanel(false);
      setImportText('');
    } catch (err) {
      setImportError(err instanceof Error ? err.message : 'Invalid JSON5');
    }
  }

  async function handleCopyJson5() {
    setCopyError(null);
    try {
      await navigator.clipboard.writeText(json5Output);
      setCopiedJson(true);
      setTimeout(() => setCopiedJson(false), 1800);
    } catch {
      setCopiedJson(false);
      setCopyError('Copy failed. Select the text below and copy it manually.');
    }
  }

  function handleDownloadJson5() {
    const blob = new Blob([json5Output], { type: 'text/plain;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `${slug || 'film'}.json5`;
    a.click();
    URL.revokeObjectURL(url);
  }

  async function handleSubmit() {
    if (!validation.valid || !validation.film) return;
    setSubmitting(true);
    setSubmitError(null);
    setSubmitResult(null);
    try {
      const response = await submitFilmEdit(
        {
          slug,
          film: validation.film,
          summary: summary.trim() || undefined,
          turnstileToken,
        },
        submitApiUrl,
        fetchImpl,
      );
      setSubmitResult(response);
      setSummary('');
      setTurnstileResetSignal((s) => s + 1);
    } catch (err) {
      setSubmitError(
        err instanceof Error ? err.message : 'Failed to submit film edit',
      );
      setTurnstileResetSignal((s) => s + 1);
    } finally {
      setSubmitting(false);
    }
  }

  const canSubmit =
    validation.valid &&
    !submitting &&
    Boolean(submitApiUrl) &&
    (!turnstileSiteKey || Boolean(turnstileToken));

  return (
    <div className="min-h-screen bg-[#090807] text-[#bdb5a2]">
      {/* Top Bar */}
      <header className="sticky top-0 z-30 border-b border-[#222018] bg-[#0d0b09]/95 backdrop-blur">
        <div
          className="h-px w-full"
          style={{
            background:
              'linear-gradient(90deg, transparent 5%, var(--color-brick-red-700) 30%, var(--color-brick-red-700) 70%, transparent 95%)',
            opacity: 0.7,
          }}
        />
        <div className="mx-auto flex max-w-[1440px] flex-wrap items-center justify-between gap-3 px-5 py-3">
          <div className="flex items-center gap-3">
            <span className="font-cinzel text-[14px] tracking-[0.24em] text-brick-red-500 uppercase">
              Layered Cinema
            </span>
            <span className="text-[#3a3428]">/</span>
            <span className="font-cinzel text-[11px] tracking-[0.18em] text-[#8d8472] uppercase">
              Visual Wiki Editor
            </span>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <select
              aria-label="Load existing film"
              className="rounded-[2px] border border-[#2a2418] bg-[#13110e] px-2.5 py-1.5 text-[12px] text-[#bdb5a2] focus:border-brick-red-700 focus:outline-none"
              value=""
              disabled={loadingFilm}
              onChange={(e) => {
                void handleSelectExistingFilm(e.target.value);
              }}
            >
              <option value="">
                {loadingFilm
                  ? 'Loading film…'
                  : catalog.length > 0
                    ? `Edit existing film (${catalog.length})…`
                    : 'No catalog films loaded'}
              </option>
              {catalog.map((entry) => (
                <option key={entry.filename} value={entry.filename}>
                  {entry.slug} ({entry.videoId})
                </option>
              ))}
            </select>

            <Button
              type="button"
              variant="outline"
              onClick={handleNewFilm}
              className={cn(outlineButtonClass, 'px-3 py-1.5')}
            >
              + New Film
            </Button>

            <Button
              type="button"
              variant="outline"
              onClick={() => setShowImportPanel((v) => !v)}
              className={cn(outlineButtonClass, 'px-3 py-1.5')}
            >
              Import JSON5
            </Button>

            <Button
              type="button"
              variant="outline"
              onClick={() => {
                setShowJsonPreview((v) => !v);
                setCopyError(null);
              }}
              className={cn(outlineButtonClass, 'px-3 py-1.5')}
            >
              {showJsonPreview ? 'Hide JSON5' : 'Preview JSON5'}
            </Button>

            <span
              data-testid="validation-badge"
              className={cn(
                'rounded-[2px] border px-2.5 py-1 text-[11px] font-medium',
                validation.valid
                  ? 'border-emerald-900/80 bg-emerald-950/40 text-emerald-400'
                  : 'border-brick-red-900 bg-[#1a0c10] text-brick-red-400',
              )}
            >
              {validation.valid
                ? 'Valid — Ready'
                : `${validation.issues.length} issue${validation.issues.length === 1 ? '' : 's'}`}
            </span>
          </div>
        </div>
      </header>

      <main className="mx-auto max-w-[1440px] space-y-5 px-5 py-5">
        {catalogError && (
          <div className="rounded-[2px] border border-[#2a2418] bg-[#13110e] px-3 py-2 text-[12px] text-[#8d8472]">
            Catalog note: {catalogError}. You can still author a new film or
            import JSON5 directly.
          </div>
        )}

        {showImportPanel && (
          <section className={cardClass}>
            <div className="mb-2 flex items-center justify-between">
              <span className={labelClass}>Import JSON5 Film Data</span>
              <button
                type="button"
                onClick={() => setShowImportPanel(false)}
                className="text-[12px] text-[#6b6254] hover:text-brick-red-400"
              >
                Close
              </button>
            </div>
            <textarea
              className={cn(inputClass, 'font-mono text-[12px]')}
              rows={7}
              placeholder="Paste contents of a data/*.json5 file here…"
              value={importText}
              onChange={(e) => setImportText(e.target.value)}
            />
            {importError && (
              <p className="mt-1.5 text-[12px] text-brick-red-400">
                {importError}
              </p>
            )}
            <div className="mt-2.5 flex justify-end">
              <Button
                type="button"
                variant="outline"
                onClick={handleImportJson5}
                className="h-auto rounded-[2px] border-brick-red-800 bg-brick-red-950/40 px-4 py-1.5 text-[11.5px] text-brick-red-300 hover:bg-brick-red-900/40"
              >
                Load into Editor
              </Button>
            </div>
          </section>
        )}

        {showJsonPreview && (
          <section className={cardClass}>
            <div className="mb-2 flex items-center justify-between gap-2">
              <span className={labelClass}>
                Generated File: data/{slug || 'film'}.json5
              </span>
              <div className="flex flex-wrap items-center gap-2">
                {copyError && (
                  <span role="alert" className="text-[11px] text-brick-red-400">
                    {copyError}
                  </span>
                )}
                <Button
                  type="button"
                  variant="outline"
                  onClick={() => {
                    void handleCopyJson5();
                  }}
                  className={cn(outlineButtonClass, 'px-3 py-1')}
                >
                  {copiedJson ? 'Copied!' : 'Copy JSON5'}
                </Button>
                <Button
                  type="button"
                  variant="outline"
                  onClick={handleDownloadJson5}
                  className={cn(outlineButtonClass, 'px-3 py-1')}
                >
                  Download .json5
                </Button>
              </div>
            </div>
            <pre className="max-h-72 overflow-auto rounded-[2px] border border-[#1c1a14] bg-[#090807] p-3 font-mono text-[11.5px] leading-relaxed text-[#bdb5a2]">
              {json5Output}
            </pre>
          </section>
        )}

        <div className="grid grid-cols-1 gap-5 lg:grid-cols-12">
          {/* LEFT COLUMN: Film Metadata + YouTube Preview + Editable Timeline */}
          <div className="space-y-5 lg:col-span-7">
            {/* Film Metadata */}
            <section className={cardClass}>
              <div className="mb-3 flex items-center justify-between">
                <span className={labelClass}>Film Metadata</span>
                <button
                  type="button"
                  onClick={handleNormalizeAllYoutubeLinks}
                  className="text-[11px] text-[#7a7160] underline decoration-[#3a3428] underline-offset-4 hover:text-brick-red-400"
                >
                  Normalize YouTube links to youtu.be
                </button>
              </div>

              <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                <div>
                  <label htmlFor="film-title" className={labelClass}>
                    Film Title
                  </label>
                  <input
                    id="film-title"
                    className={inputClass}
                    placeholder="e.g. Spirited Away"
                    value={film.title}
                    onChange={(e) => handleFilmTitleChange(e.target.value)}
                  />
                </div>

                <div>
                  <label htmlFor="film-slug" className={labelClass}>
                    File Slug (data/&lt;slug&gt;.json5)
                  </label>
                  <input
                    id="film-slug"
                    className={inputClass}
                    placeholder="e.g. spirited-away"
                    value={slug}
                    onChange={(e) => {
                      setSlug(e.target.value);
                      setSlugManuallyEdited(true);
                    }}
                  />
                </div>
              </div>

              <div className="mt-3">
                <label htmlFor="film-youtube-link" className={labelClass}>
                  Main Film YouTube URL
                </label>
                <input
                  id="film-youtube-link"
                  className={inputClass}
                  placeholder="https://youtu.be/VIDEO_ID or https://www.youtube.com/watch?v=VIDEO_ID"
                  value={film.youtubeLink}
                  onChange={(e) =>
                    setFilm((prev) => ({
                      ...prev,
                      youtubeLink: e.target.value,
                    }))
                  }
                />
              </div>

              <div className="mt-3">
                <label htmlFor="default-timeline-tags" className={labelClass}>
                  Default Timeline Tags
                </label>
                {film.defaultTimelineTags.length > 0 && (
                  <div className="mb-2 flex flex-wrap gap-1.5">
                    {film.defaultTimelineTags.map((tag) => (
                      <span
                        key={tag}
                        className="inline-flex items-center gap-1 rounded-[2px] border border-[#2a2418] px-2.5 py-0.5 text-[10.5px] uppercase tracking-[0.07em] text-[#8d8472]"
                      >
                        {tag}
                        <button
                          type="button"
                          onClick={() => handleRemoveDefaultTag(tag)}
                          aria-label={`Remove default tag ${tag}`}
                          className="ml-0.5 text-[#554e41] hover:text-brick-red-400"
                        >
                          ×
                        </button>
                      </span>
                    ))}
                  </div>
                )}
                <input
                  id="default-timeline-tags"
                  className={inputClass}
                  placeholder="add-default-tag (press Enter)"
                  value={defaultTagInput}
                  onChange={(e) => {
                    setDefaultTagInput(e.target.value);
                    setDefaultTagError('');
                  }}
                  onKeyDown={handleAddDefaultTag}
                />
                {defaultTagError && (
                  <p className="mt-1 text-[11px] text-brick-red-400">
                    {defaultTagError}
                  </p>
                )}
              </div>
            </section>

            {/* Video Playback Stage */}
            <section className={cardClass}>
              <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
                <span className={labelClass}>YouTube Playback Preview</span>
                <div className="flex items-center gap-2 text-[11.5px] text-[#7a7160]">
                  <label htmlFor="film-duration" className="whitespace-nowrap">
                    Timeline duration (s):
                  </label>
                  <input
                    id="film-duration"
                    type="number"
                    min={60}
                    step={60}
                    key={duration}
                    defaultValue={duration}
                    onBlur={(e) => {
                      const next = Math.max(60, Number(e.target.value) || 60);
                      e.target.value = String(next);
                      setDuration(next);
                    }}
                    className="w-24 rounded-[2px] border border-[#2a2418] bg-[#13110e] px-2 py-0.5 text-[12px] text-[#bdb5a2] focus:border-brick-red-700 focus:outline-none"
                  />
                </div>
              </div>

              <div
                className="relative w-full overflow-hidden rounded-[2px] border border-[#1c1a14] bg-black"
                style={{ aspectRatio: '16 / 9' }}
              >
                {mainVideoId ? (
                  <YouTubeEmbed
                    key={`${mainVideoId}-${embedNonce}`}
                    videoId={mainVideoId}
                    start={embedStart}
                    title={film.title || 'Film preview'}
                  />
                ) : (
                  <div className="flex h-full flex-col items-center justify-center gap-2 px-6 text-center text-[#6b6254]">
                    <p className="font-cinzel text-[12px] tracking-[0.18em] uppercase text-[#8d8472]">
                      Paste a YouTube URL above to preview the film
                    </p>
                    <p className="text-[12px]">
                      Supports{' '}
                      <code className="text-[#9e9480]">youtu.be/ID</code> and{' '}
                      <code className="text-[#9e9480]">
                        youtube.com/watch?v=ID
                      </code>
                    </p>
                  </div>
                )}
              </div>

              {/* Playhead scrubber + Interactive Timeline */}
              <div className="mt-4 space-y-3">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div className="flex items-center gap-2.5 text-[12px]">
                    <span className="font-mono text-brick-red-400">
                      {formatTime(currentTime)}
                    </span>
                    <span className="text-[#4a4438]">/</span>
                    <span className="font-mono text-[#6b6254]">
                      {formatTime(effectiveDuration)}
                    </span>
                    <input
                      aria-label="Playhead scrubber"
                      type="range"
                      min={0}
                      max={effectiveDuration}
                      value={Math.round(currentTime)}
                      onChange={(e) => setCurrentTime(Number(e.target.value))}
                      className="w-36 accent-brick-red-600"
                    />
                    {mainVideoId && (
                      <button
                        type="button"
                        onClick={() => handleJumpToTime(currentTime)}
                        className="rounded-[2px] border border-[#2a2418] px-2 py-0.5 text-[11px] text-[#9e9480] hover:border-brick-red-800 hover:text-brick-red-400"
                      >
                        Seek Embed
                      </button>
                    )}
                  </div>

                  <Button
                    type="button"
                    variant="outline"
                    disabled={!selectedArtifact}
                    onClick={handleAddTimestampAtPlayhead}
                    className={cn(outlineButtonClass, 'px-3 py-1')}
                  >
                    + Add Timestamp at {formatTime(currentTime)}
                  </Button>
                </div>

                <div className="rounded-[2px] border border-[#1c1a14] bg-[#13110e] px-3 py-3">
                  <div className="mb-2 flex items-center justify-between text-[11px] text-[#7a7160]">
                    <span>
                      Timeline for{' '}
                      <strong className="text-[#bdb5a2]">
                        {selectedArtifact?.title || 'No artifact selected'}
                      </strong>
                    </span>
                    <span>
                      Drag track to add span · drag edges to resize · Delete to
                      remove
                    </span>
                  </div>
                  <Timeline
                    duration={effectiveDuration}
                    currentTime={currentTime}
                    events={timelineEvents}
                    editable={Boolean(selectedArtifact)}
                    onChange={setCurrentTime}
                    onEventsChange={handleTimelineEventsChange}
                    onEventClick={(ev) => handleJumpToTime(ev.start)}
                  />
                </div>

                {/* Timestamp Table */}
                {selectedArtifact && (
                  <div className="space-y-1.5">
                    <div className={labelClass}>
                      Timestamps ({selectedArtifact.timestamps.length})
                    </div>
                    {selectedArtifact.timestamps.length === 0 ? (
                      <p className="text-[12px] text-[#6b6254]">
                        No timestamps yet. Drag across the timeline above or
                        click &ldquo;+ Add Timestamp&rdquo;.
                      </p>
                    ) : (
                      selectedArtifact.timestamps.map((ts, idx) => (
                        <div
                          key={idx}
                          className="grid grid-cols-12 items-center gap-1.5 rounded-[2px] border border-[#1c1a14] bg-[#13110e] p-2"
                        >
                          <input
                            aria-label={`Timestamp ${idx + 1} start`}
                            className={cn(
                              inputClass,
                              'col-span-2 font-mono text-[12px]',
                            )}
                            defaultValue={formatTime(ts.time)}
                            key={`start-${safeSelectedIndex}-${idx}-${ts.time}`}
                            onBlur={(e) => {
                              if (e.target.value === e.target.defaultValue)
                                return;
                              const parsed = parseFlexibleTime(e.target.value);
                              if (parsed === null) {
                                e.target.value = e.target.defaultValue;
                                return;
                              }
                              handleUpdateTimestamp(idx, { time: parsed });
                            }}
                            placeholder="0:00"
                          />
                          <input
                            aria-label={`Timestamp ${idx + 1} end`}
                            className={cn(
                              inputClass,
                              'col-span-2 font-mono text-[12px]',
                            )}
                            defaultValue={
                              ts.endTime != null ? formatTime(ts.endTime) : ''
                            }
                            key={`end-${safeSelectedIndex}-${idx}-${ts.endTime ?? 'none'}`}
                            onBlur={(e) => {
                              if (e.target.value === e.target.defaultValue)
                                return;
                              if (!e.target.value.trim()) {
                                handleUpdateTimestamp(idx, {
                                  endTime: undefined,
                                });
                                return;
                              }
                              const parsed = parseFlexibleTime(e.target.value);
                              if (parsed === null) {
                                e.target.value = e.target.defaultValue;
                                return;
                              }
                              handleUpdateTimestamp(idx, { endTime: parsed });
                            }}
                            placeholder="end"
                          />
                          <input
                            aria-label={`Timestamp ${idx + 1} label`}
                            className={cn(inputClass, 'col-span-6 text-[12px]')}
                            value={ts.label ?? ''}
                            onChange={(e) =>
                              handleUpdateTimestamp(idx, {
                                label: e.target.value || undefined,
                              })
                            }
                            placeholder="Scene label (optional)"
                          />
                          <button
                            type="button"
                            onClick={() => handleJumpToTime(ts.time)}
                            className="col-span-1 rounded-[2px] border border-[#2a2418] py-1 text-[11px] text-[#8d8472] hover:border-brick-red-800 hover:text-brick-red-400"
                            title="Jump preview to timestamp"
                          >
                            ▶
                          </button>
                          <button
                            type="button"
                            onClick={() => handleRemoveTimestamp(idx)}
                            aria-label={`Remove timestamp ${idx + 1}`}
                            className="col-span-1 py-1 text-[13px] text-[#554e41] hover:text-brick-red-400"
                          >
                            ×
                          </button>
                        </div>
                      ))
                    )}
                  </div>
                )}
              </div>
            </section>
          </div>

          {/* RIGHT COLUMN: Artifacts Selector + Details Editor + Validation & Submit */}
          <div className="space-y-5 lg:col-span-5">
            {/* Artifact List */}
            <section className={cardClass}>
              <div className="mb-2.5 flex items-center justify-between">
                <span className={labelClass}>
                  Artifacts ({film.artifacts.length})
                </span>
                <Button
                  type="button"
                  variant="outline"
                  onClick={handleAddArtifact}
                  className={cn(outlineButtonClass, 'px-2.5 py-1')}
                >
                  + Add Artifact
                </Button>
              </div>

              <div className="flex flex-wrap gap-1.5">
                {film.artifacts.map((artifact, idx) => {
                  const isActive = idx === safeSelectedIndex;
                  return (
                    <div
                      key={`${artifact.id}-${idx}`}
                      className={cn(
                        'inline-flex items-center gap-1.5 rounded-[2px] border px-2.5 py-1 text-[12px] transition-colors',
                        isActive
                          ? 'border-brick-red-700 bg-[rgba(214,16,69,0.12)] text-[#f2ece0]'
                          : 'border-[#2a2418] bg-[#13110e] text-[#8d8472] hover:border-[#4a3a2a]',
                      )}
                    >
                      <button
                        type="button"
                        onClick={() => {
                          setSelectedArtifactIndex(idx);
                          setArtifactSwitchNonce((n) => n + 1);
                        }}
                        className="text-left"
                      >
                        {artifact.title || artifact.id || `Artifact ${idx + 1}`}
                      </button>
                      {film.artifacts.length > 1 && (
                        <button
                          type="button"
                          onClick={() => handleRemoveArtifact(idx)}
                          aria-label={`Delete artifact ${artifact.title || artifact.id}`}
                          className="text-[#554e41] hover:text-brick-red-400"
                        >
                          ×
                        </button>
                      )}
                    </div>
                  );
                })}
              </div>

              {selectedArtifact && (
                <div className="mt-3 flex items-end gap-2">
                  <div className="flex-1">
                    <label htmlFor="artifact-id" className={labelClass}>
                      Artifact ID (kebab-case)
                    </label>
                    <input
                      id="artifact-id"
                      className={inputClass}
                      value={selectedArtifact.id}
                      onChange={(e) =>
                        updateSelectedArtifact((curr) => ({
                          ...curr,
                          id: e.target.value,
                        }))
                      }
                      placeholder="e.g. rainbow-motif"
                    />
                  </div>
                  <Button
                    type="button"
                    variant="outline"
                    onClick={() => {
                      const derived = slugifyTitle(selectedArtifact.title);
                      if (derived) {
                        updateSelectedArtifact((curr) => ({
                          ...curr,
                          id: derived,
                        }));
                      }
                    }}
                    className={cn(
                      outlineButtonClass,
                      'px-2.5 py-2 text-[#8d8472]',
                    )}
                  >
                    From Title
                  </Button>
                </div>
              )}
            </section>

            {/* Reused Editable Details Component */}
            {selectedArtifact && (
              <Details
                key={`${safeSelectedIndex}-${artifactSwitchNonce}`}
                inline
                editable
                artifact={selectedArtifact}
                title={selectedArtifact.title}
                description={selectedArtifact.description ?? ''}
                tags={selectedArtifact.tags}
                media={artifactMedia}
                onArtifactChange={handleDetailsArtifactChange}
              />
            )}

            {/* Validation & Submit Panel */}
            <section className={cardClass}>
              <span className={labelClass}>Publish to Layered Cinema Wiki</span>

              {!validation.valid && (
                <div className="mb-3 rounded-[2px] border border-brick-red-900/80 bg-[#180c10] p-3">
                  <p className="mb-1.5 text-[11.5px] font-medium text-brick-red-400">
                    Fix these validation issues before submitting:
                  </p>
                  <ul className="list-disc space-y-1 pl-4 text-[11.5px] text-[#d4a5ae]">
                    {validation.issues.map((issue, i) => (
                      <li key={i}>
                        <code className="text-brick-red-300">{issue.path}</code>
                        : {issue.message}
                      </li>
                    ))}
                  </ul>
                </div>
              )}

              <div className="space-y-3">
                <div>
                  <label htmlFor="edit-summary" className={labelClass}>
                    Edit Summary (optional)
                  </label>
                  <input
                    id="edit-summary"
                    className={inputClass}
                    maxLength={300}
                    placeholder="e.g. Added color palette motif and director interview clip"
                    value={summary}
                    onChange={(e) => setSummary(e.target.value)}
                  />
                </div>

                <TurnstileWidget
                  siteKey={turnstileSiteKey}
                  onToken={setTurnstileToken}
                  resetSignal={turnstileResetSignal}
                />

                {!submitApiUrl && (
                  <p className="text-[11.5px] text-[#7a7160]">
                    Live submission endpoint (
                    <code className="text-[#9e9480]">VITE_SUBMIT_API_URL</code>)
                    is not configured in this preview. Use{' '}
                    <button
                      type="button"
                      onClick={handleDownloadJson5}
                      className="text-brick-red-400 underline underline-offset-2"
                    >
                      Download .json5
                    </button>{' '}
                    to export your file.
                  </p>
                )}

                {submitError && (
                  <div
                    role="alert"
                    className="rounded-[2px] border border-brick-red-900 bg-[#180c10] px-3 py-2 text-[12px] text-brick-red-400"
                  >
                    {submitError}
                  </div>
                )}

                {submitResult && (
                  <div
                    role="status"
                    className="rounded-[2px] border border-emerald-900 bg-emerald-950/30 px-3 py-2.5 text-[12px] text-emerald-300"
                  >
                    <p className="font-medium">
                      Submitted! Pull request #{submitResult.prNumber} opened
                      for <code>{submitResult.path}</code>.
                    </p>
                    <p className="mt-1 text-[11.5px] text-emerald-400/90">
                      Auto-merge validation runs automatically.{' '}
                      <a
                        href={submitResult.prUrl}
                        target="_blank"
                        rel="noreferrer"
                        className="underline underline-offset-2 hover:text-emerald-200"
                      >
                        View Pull Request on GitHub →
                      </a>
                    </p>
                  </div>
                )}

                <div className="flex flex-wrap items-center gap-2 pt-1">
                  <Button
                    type="button"
                    disabled={!canSubmit}
                    onClick={() => {
                      void handleSubmit();
                    }}
                    className="flex-1 rounded-[2px] bg-brick-red-700 px-4 py-2 text-[12px] font-medium text-white hover:bg-brick-red-600 disabled:cursor-not-allowed disabled:opacity-40"
                  >
                    {submitting ? 'Submitting Edit…' : 'Submit Edit to Wiki'}
                  </Button>
                  <Button
                    type="button"
                    variant="outline"
                    onClick={handleDownloadJson5}
                    className={cn(outlineButtonClass, 'px-3 py-2 text-[12px]')}
                  >
                    Download .json5
                  </Button>
                </div>
              </div>
            </section>
          </div>
        </div>
      </main>
    </div>
  );
}
