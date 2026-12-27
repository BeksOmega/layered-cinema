import { existsSync, readdirSync, readFileSync } from 'node:fs';
import { basename, resolve } from 'node:path';
import JSON5 from 'json5';
import { extractYoutubeVideoId, type Film } from '../src/lib/schema';
import {
  type ChangedFileStat,
  checkChangedFilesAndDiff,
  DATA_FILE_PATH_RE,
  DEFAULT_MAX_CHANGED_FILES,
  DEFAULT_MAX_DIFF_LINES,
  MAX_JSON5_BYTES,
  validateSubmissionSafety,
} from '../src/lib/submissionSafety';

const ROOT = process.cwd();
const DATA_DIR = resolve(ROOT, 'data');

function getLocalDataFiles(): string[] {
  if (!existsSync(DATA_DIR)) return [];
  return readdirSync(DATA_DIR)
    .filter((f) => f.endsWith('.json5'))
    .sort()
    .map((f) => `data/${f}`);
}

function collectYoutubeVideoIds(files: string[]): Map<string, string[]> {
  const videoIdToFiles = new Map<string, string[]>();
  for (const filename of files) {
    const fullPath = resolve(ROOT, filename);
    if (!existsSync(fullPath)) continue;
    try {
      const raw = JSON5.parse(readFileSync(fullPath, 'utf-8')) as unknown;
      if (
        typeof raw === 'object' &&
        raw !== null &&
        'youtubeLink' in raw &&
        typeof (raw as { youtubeLink?: unknown }).youtubeLink === 'string'
      ) {
        const videoId = extractYoutubeVideoId(
          (raw as { youtubeLink: string }).youtubeLink,
        );
        if (videoId) {
          const existing = videoIdToFiles.get(videoId) ?? [];
          existing.push(filename);
          videoIdToFiles.set(videoId, existing);
        }
      }
    } catch {
      // Malformed files are reported during validation
    }
  }
  return videoIdToFiles;
}

function validateDataFile(filename: string, errors: string[]): Film | null {
  const fullPath = resolve(ROOT, filename);
  if (!existsSync(fullPath)) {
    errors.push(
      `${filename}: file was deleted or missing (deletions require manual review)`,
    );
    return null;
  }

  const rawBuffer = readFileSync(fullPath);
  if (rawBuffer.byteLength > MAX_JSON5_BYTES) {
    errors.push(
      `${filename}: raw file size (${rawBuffer.byteLength} bytes) exceeds limit of ${MAX_JSON5_BYTES} bytes`,
    );
    return null;
  }

  let raw: unknown;
  try {
    raw = JSON5.parse(rawBuffer.toString('utf-8'));
  } catch (err) {
    errors.push(`${filename}: JSON5 parse error (${err})`);
    return null;
  }

  const slug = basename(filename, '.json5');
  const safety = validateSubmissionSafety(raw, slug);
  if (!safety.valid || !safety.film) {
    for (const issue of safety.issues) {
      errors.push(`${filename} [${issue.path}]: ${issue.message}`);
    }
    return null;
  }

  return safety.film;
}

function main() {
  const errors: string[] = [];
  let filesToValidate: string[];
  let diffSummary = '';
  const statsByFile = new Map<string, ChangedFileStat>();

  if (process.env.CHANGED_FILES_JSON) {
    const maxDiffLines =
      Number(process.env.MAX_DIFF_LINES) || DEFAULT_MAX_DIFF_LINES;
    const maxFiles =
      Number(process.env.MAX_CHANGED_FILES) || DEFAULT_MAX_CHANGED_FILES;

    const changedFiles = JSON.parse(
      process.env.CHANGED_FILES_JSON,
    ) as ChangedFileStat[];
    const diffCheck = checkChangedFilesAndDiff(changedFiles, {
      maxDiffLines,
      maxFiles,
    });
    errors.push(...diffCheck.issues);

    for (const file of changedFiles) {
      statsByFile.set(file.filename, file);
    }

    filesToValidate = changedFiles
      .filter(
        (file) =>
          DATA_FILE_PATH_RE.test(file.filename) &&
          (file.status === 'added' || file.status === 'modified'),
      )
      .map((file) => file.filename);
    diffSummary = ` (total diff: ${diffCheck.totalDiffLines} lines <= ${maxDiffLines})`;
  } else {
    // Local scan: run per-file safety checks without PR file-count or diff-line limits
    filesToValidate = getLocalDataFiles();
  }

  const videoIdToFiles = collectYoutubeVideoIds(getLocalDataFiles());

  for (const filename of filesToValidate) {
    const film = validateDataFile(filename, errors);
    if (!film) continue;

    const videoId = extractYoutubeVideoId(film.youtubeLink);
    const duplicates = videoId
      ? (videoIdToFiles.get(videoId) ?? []).filter((f) => f !== filename)
      : [];
    if (duplicates.length > 0) {
      errors.push(
        `${filename} [youtubeLink]: duplicate YouTube video ID "${videoId}" (already used by ${duplicates.join(', ')})`,
      );
      continue;
    }

    const stat = statsByFile.get(filename);
    const diffInfo = stat ? ` (${stat.additions}+ / ${stat.deletions}-)` : '';
    console.log(`  ✓  ${filename}${diffInfo} passed safety & URL checks`);
  }

  if (errors.length > 0) {
    console.error('\nData safety check failed:');
    for (const err of errors) {
      console.error(`  ✗  ${err}`);
    }
    process.exit(1);
  }

  console.log(
    `\nAll ${filesToValidate.length} data file(s) passed safety checks${diffSummary}.\n`,
  );
}

main();
