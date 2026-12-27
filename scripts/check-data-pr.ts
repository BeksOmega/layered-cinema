import { existsSync, readdirSync, readFileSync } from 'node:fs';
import { basename, resolve } from 'node:path';
import JSON5 from 'json5';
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

function validateDataFile(filename: string, errors: string[]): boolean {
  const fullPath = resolve(ROOT, filename);
  if (!existsSync(fullPath)) {
    errors.push(
      `${filename}: file was deleted or missing (deletions require manual review)`,
    );
    return false;
  }

  const rawBuffer = readFileSync(fullPath);
  if (rawBuffer.byteLength > MAX_JSON5_BYTES) {
    errors.push(
      `${filename}: raw file size (${rawBuffer.byteLength} bytes) exceeds limit of ${MAX_JSON5_BYTES} bytes`,
    );
    return false;
  }

  let raw: unknown;
  try {
    raw = JSON5.parse(rawBuffer.toString('utf-8'));
  } catch (err) {
    errors.push(`${filename}: JSON5 parse error (${err})`);
    return false;
  }

  const slug = basename(filename, '.json5');
  const safety = validateSubmissionSafety(raw, slug);
  if (!safety.valid) {
    for (const issue of safety.issues) {
      errors.push(`${filename} [${issue.path}]: ${issue.message}`);
    }
    return false;
  }

  return true;
}

function main() {
  const errors: string[] = [];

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
      if (
        !DATA_FILE_PATH_RE.test(file.filename) ||
        (file.status !== 'added' && file.status !== 'modified')
      ) {
        continue;
      }
      if (validateDataFile(file.filename, errors)) {
        console.log(
          `  ✓  ${file.filename} (${file.additions}+ / ${file.deletions}-) passed safety & URL checks`,
        );
      }
    }

    if (errors.length > 0) {
      console.error('\nData PR safety check failed:');
      for (const err of errors) {
        console.error(`  ✗  ${err}`);
      }
      process.exit(1);
    }

    console.log(
      `\nAll ${changedFiles.length} data file(s) passed safety checks (total diff: ${diffCheck.totalDiffLines} lines <= ${maxDiffLines}).\n`,
    );
    return;
  }

  // Local scan: run per-file safety checks without PR file-count or diff-line limits
  const localFiles = getLocalDataFiles();
  for (const filename of localFiles) {
    if (validateDataFile(filename, errors)) {
      console.log(`  ✓  ${filename} passed safety & URL checks`);
    }
  }

  if (errors.length > 0) {
    console.error('\nData safety check failed:');
    for (const err of errors) {
      console.error(`  ✗  ${err}`);
    }
    process.exit(1);
  }

  console.log(
    `\nAll ${localFiles.length} data file(s) passed safety checks.\n`,
  );
}

main();
