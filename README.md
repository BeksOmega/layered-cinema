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
pnpm build          # production build
pnpm test           # run unit tests
pnpm test:ui        # vitest UI
pnpm storybook      # component dev server on :6006
pnpm build:data     # validate data/*.json5 and generate data/index.json
```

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
