# layered-cinema

A Chrome extension that injects UI into YouTube.

## Stack

- **Vite** + **CRXJS** — bundling and Chrome extension tooling
- **TypeScript** + **React** — content script UI
- **Tailwind v4** — styling, isolated in Shadow DOM to avoid conflicts with YouTube's styles
- **shadcn** + **@base-ui/react** — component primitives
- **Vitest** — unit tests
- **Storybook** — component development in isolation ([live Storybook](https://beksomega.github.io/layered-cinema/storybook/))

## Dev workflow

### First-time setup

```bash
pnpm install
```

Load the extension in Chrome:
1. Run `pnpm dev`
2. Open `chrome://extensions/` and enable **Developer mode**
3. Click **Load unpacked** and select the `dist/` folder
4. Navigate to YouTube — the extension is active

### Making changes

```bash
pnpm dev   # rebuilds dist/ on every save (~1s)
```

After saving a file, click the **reload icon** on the extension card in `chrome://extensions/`. The background service worker will automatically reload any open YouTube tabs so the new content script injects immediately.

CSS and component changes hot-reload in place without needing an extension reload.

### Other commands

```bash
pnpm build          # production Chrome extension build (dist/)
pnpm dev:editor     # local visual wiki editor dev server
pnpm build:editor   # static visual wiki editor build (dist-editor/)
pnpm test           # run unit tests
pnpm test:ui        # vitest UI
pnpm storybook      # component dev server on :6006
pnpm validate       # validate all data/*.json5 files against FilmSchema
pnpm check:data-pr  # run URL/domain, path, and diff-size safety checks on data/*.json5
pnpm build:data     # validate data/*.json5 and generate data/index.json
```

### Contributing film data & Visual Wiki Editor

Film commentary data lives in `data/<slug>.json5` and is published to `https://beksomega.github.io/layered-cinema` on pushes to `main`. See [CONTRIBUTING.md](./CONTRIBUTING.md) for schema rules and authoring steps.

The repository includes an **auto-merged Git diff wiki** pipeline:
1. **Static Visual Editor** (`src/editor/`, built via `pnpm build:editor`, deployed by `.github/workflows/deploy-editor.yml` to `https://beksomega.github.io/layered-cinema/editor/`): Reuses `Timeline`, `Details`, and `YouTubeEmbed` so contributors can visually edit films without Git, JSON5, or a GitHub account.
2. **Cloudflare Worker GitHub App Endpoint** (`worker/`): Stateless Worker that verifies Cloudflare Turnstile, enforces per-IP rate limits, validates `FilmSchema` and URL/size safety rules, and opens a PR touching only `data/<slug>.json5`.
3. **Auto-Merge GitHub Action** (`.github/workflows/auto-merge-data.yml`): Strictly verifies that a bot PR touches only `data/*.json5`, passes `pnpm validate` and `pnpm check:data-pr` (HTTPS-only URLs, blocked domain/shortener checks, bounded diff size), and squash-merges into `main`.

#### Deploying the Cloudflare Worker (`worker/`)

1. Create a GitHub App with `Contents: Read & write` and `Pull requests: Read & write` permissions on this repository and install it.
2. Create a Cloudflare Turnstile widget for `https://beksomega.github.io`.
3. From `worker/`, set the required Worker secrets and deploy:

```bash
cd worker
npx wrangler secret put TURNSTILE_SECRET_KEY
npx wrangler secret put GITHUB_APP_ID
npx wrangler secret put GITHUB_APP_PRIVATE_KEY
npx wrangler secret put GITHUB_INSTALLATION_ID
npx wrangler deploy
```

4. Configure repository variables/secrets for the editor and auto-merge workflows:
   - `WIKI_SUBMIT_API_URL` (variable) — deployed Worker URL (e.g. `https://layered-cinema-wiki-worker.<account>.workers.dev`)
   - `WIKI_TURNSTILE_SITE_KEY` (variable) — Cloudflare Turnstile site key
   - `WIKI_BOT_LOGIN` (variable) — exact GitHub App bot login (e.g. `layered-cinema-wiki[bot]`) allowed to auto-merge `data/*.json5` PRs
   - `WIKI_APP_ID` & `WIKI_APP_PRIVATE_KEY` (optional secrets) — used by `auto-merge-data.yml` so squash-merges automatically trigger `deploy-data.yml`

### Testing local film data (`VITE_DATA_BASE_URL`)

By default, the extension fetches film data from `https://beksomega.github.io/layered-cinema`. To test local edits to `data/*.json5` or `src/lib/schema.ts` without merging to `main`:

1. Build the data index: `pnpm build:data`
2. Serve `data/` over HTTP with CORS headers (e.g. `npx serve --cors data -l 8080`)
3. Build or run dev with `VITE_DATA_BASE_URL`:

```bash
VITE_DATA_BASE_URL=http://localhost:8080 pnpm dev
```

`vite.config.ts` validates `VITE_DATA_BASE_URL` at build time and automatically adds its origin to `host_permissions` in the built `dist/manifest.json` without modifying `manifest.json` on disk.

### PR preview builds

The `.github/workflows/pr-preview.yml` workflow builds `data/index.json`, deploys `data/` to Cloudflare Pages with `Access-Control-Allow-Origin: *`, and uploads a downloadable extension artifact pointed at the preview URL.

Configure the following repository secrets (and optional variable) to enable PR data previews:
- `CLOUDFLARE_API_TOKEN` (secret) — Cloudflare API token with Pages edit permissions
- `CLOUDFLARE_ACCOUNT_ID` (secret) — Cloudflare account ID
- `CLOUDFLARE_PAGES_PROJECT` (optional variable, defaults to `layered-cinema-data`)

The Pages project must already exist. Create it once with `npx wrangler pages project create layered-cinema-data --production-branch main`.

Fork pull requests or repositories without these secrets gracefully skip preview deployment and build the extension against production data with a CI notice.
