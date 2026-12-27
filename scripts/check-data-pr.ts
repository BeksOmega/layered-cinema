import { execSync } from 'node:child_process';
import { existsSync, readdirSync, readFileSync } from 'node:fs';
import { basename, resolve } from 'node:path';
import JSON5 from 'json5';
import {
  type ChangedFileStat,
  checkChangedFilesAndDiff,
  DEFAULT_MAX_CHANGED_FILES,
  DEFAULT_MAX_DIFF_LINES,
  validateSubmissionSafety,
} from '../src/lib/submissionSafety';

const ROOT = process.cwd();
const DATA_DIR = resolve(ROOT, 'data');

function parseNumstat(output: string): ChangedFileStat[] {
  const stats: ChangedFileStat[] = [];
  for (const line of output.split('\n')) {
    const trimmed = line.trim();
    if (!trimmed) continue;
    const [addRaw, delRaw, ...pathParts] = trimmed.split('\t');
    const filename = pathParts.join('\t').trim();
    if (!filename) continue;
    // Binary files report '-' for additions/deletions; treat as over limit
    const additions =
      addRaw === '-' ? DEFAULT_MAX_DIFF_LINES + 1 : Number(addRaw) || 0;
    const deletions =
      delRaw === '-' ? DEFAULT_MAX_DIFF_LINES + 1 : Number(delRaw) || 0;
    stats.push({ filename, additions, deletions });
  }
  return stats;
}

function getChangedFiles(): ChangedFileStat[] {
  if (process.env.CHANGED_FILES_JSON) {
    return JSON.parse(process.env.CHANGED_FILES_JSON) as ChangedFileStat[];
  }
  const baseRef = process.env.PR_BASE_SHA || process.env.GITHUB_BASE_REF;
  if (baseRef) {
    const diffTarget = process.env.PR_BASE_SHA ? baseRef : `origin/${baseRef}`;
    const out = execSync(`git diff --numstat ${diffTarget}...HEAD`, {
      encoding: 'utf-8',
    });
    return parseNumstat(out);
  }
  // Fallback for local runs (`pnpm check:data-pr --all`)
  if (!existsSync(DATA_DIR)) return [];
  return readdirSync(DATA_DIR)
    .filter((f) => f.endsWith('.json5'))
    .sort()
    .map((f) => ({ filename: `data/${f}`, additions: 1, deletions: 0 }));
}

function main() {
  const maxDiffLines =
    Number(process.env.MAX_DIFF_LINES) || DEFAULT_MAX_DIFF_LINES;
  const maxFiles =
    Number(process.env.MAX_CHANGED_FILES) || DEFAULT_MAX_CHANGED_FILES;

  const changedFiles = getChangedFiles();
  const diffCheck = checkChangedFilesAndDiff(changedFiles, {
    maxDiffLines,
    maxFiles,
  });

  const errors: string[] = [...diffCheck.issues];

  for (const file of changedFiles) {
    const fullPath = resolve(ROOT, file.filename);
    if (!existsSync(fullPath)) {
      errors.push(
        `${file.filename}: file was deleted or missing (deletions require manual review)`,
      );
      continue;
    }

    let raw: unknown;
    try {
      raw = JSON5.parse(readFileSync(fullPath, 'utf-8'));
    } catch (err) {
      errors.push(`${file.filename}: JSON5 parse error (${err})`);
      continue;
    }

    const slug = basename(file.filename, '.json5');
    const safety = validateSubmissionSafety(raw, slug);
    if (!safety.valid) {
      for (const issue of safety.issues) {
        errors.push(`${file.filename} [${issue.path}]: ${issue.message}`);
      }
    } else {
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
}

main();
