# Contributing Film Data to Layered Cinema

Layered Cinema stores film commentary layers as JSON5 files in `data/<slug>.json5`. You can contribute without using Git at all via the hosted Visual Wiki Editor, or manually via a pull request.

## Option 1: Visual Wiki Editor (No Git or GitHub Account Needed)

1. Open the hosted Visual Wiki Editor at **`https://beksomega.github.io/layered-cinema/editor/`** (or run `pnpm dev:editor` locally).
2. Choose an existing film from the dropdown to edit, or click **+ New Film** to author a new one.
3. Paste the film's YouTube URL, add artifacts, drag timestamp spans directly on the interactive `Timeline`, and fill in descriptions, tags, extra video clips, and external links.
4. Complete the Turnstile check and click **Submit Edit to Wiki**.
   - The Cloudflare Worker validates your submission and opens a pull request modifying only `data/<slug>.json5`.
   - The Auto-Merge GitHub Action verifies schema validity (`pnpm validate`), HTTPS URL/domain safety, and diff size bounds, then squash-merges the PR automatically.
   - `deploy-data.yml` publishes the updated `index.json` and film data to GitHub Pages (~12 minutes total including CDN cache).

## Option 2: Manual Pull Request

1. Create or edit `data/<slug>.json5` (filename must be lowercase `kebab-case`, e.g. `data/spirited-away.json5`).
2. Follow the schema in `src/lib/schema.ts`:
   - `title`: non-empty string.
   - `youtubeLink`: `https://youtu.be/<ID>` or `https://www.youtube.com/watch?v=<ID>`.
   - `defaultTimelineTags`: array of lowercase `kebab-case` tags.
   - `artifacts`: array of objects with unique `kebab-case` `id`, `title`, optional `description`, `kebab-case` `tags`, `timestamps` (`time` in seconds, optional `endTime > time`, optional `label`), `videos` (`https://youtu.be/<ID>` share links, optional integer `duration` in seconds, optional `type`), and `links` (`https://` URLs without URL shorteners, `title`, optional `type`).
3. Run local validation before opening a PR:

```bash
pnpm validate
pnpm check:data-pr
pnpm build:data
```
