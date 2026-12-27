# Contributing Film Data to Layered Cinema

Layered Cinema stores film commentary layers as JSON5 files in `data/<slug>.json5`.

## Submitting a Pull Request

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
