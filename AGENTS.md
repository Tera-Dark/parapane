# ParaPane Agent Rules

Open-source, 100% client-side 4D parallax transparent acrylic card & dynamic wallpaper studio (React 19, TypeScript, Vite, IndexedDB).

## Hard Boundaries & Redlines

- **Privacy redline (`public/local-library/`)**: NEVER copy, reference, commit, deploy, or package files inside git-ignored `public/local-library/` (such as private local cards) into `src/`, `public/photo-25d/`, Git history, GitHub Releases, or GitHub Pages. When building offline zip archives from `dist/`, explicitly exclude `local-library`.
- **Credential security**: API keys (`apiKey`, `plannerApiKey`) stay strictly in React page memory (`AiSplitPanel` / `App` state). Only non-secret endpoint metadata may use `saveNonSecretRelayProfile()` (`parapane:relay-nonsecret:v1`). Never write API secrets into `localStorage`, IndexedDB, `.parapane.json`, or example templates.
- **XSS safety**: Custom imported SVGs and AI-authored overlays MUST pass `sanitizeCustomSvg()` (`src/utils/templates.ts`) before stage rendering or Canvas rasterization. Never accept `image/svg+xml` data URIs in `extractImageFromRelayResponse()`.
- **GitHub Pages subpath safety**: `vite.config.ts` sets `base: '/parapane/'` when `GITHUB_PAGES=true`. Always resolve `public/` paths with `import.meta.env.BASE_URL` (using safe optional access for Node tests) — never hardcode bare root-relative `/photo-25d/...` paths.
- **Node test purity**: `npm test` runs `src/utils/*.test.ts` via `tsx --test` in Node without Vite asset loaders or DOM. Keep tested utilities free of top-level `.png`/`.webp` static imports and guard `import.meta.env` / `window` safely.
- **Undo/Redo discipline**: Route discrete toggles/swaps through `commitChange` and continuous sliders/text inputs through `commitCoalesced` (`600ms` burst window) in `src/hooks/useCardProject.ts`.
- **IndexedDB error transparency**: Never swallow `idbPut` quota/storage failures in `saveCardRecord()` or `saveVaultAsset()` (`src/utils/resourceStore.ts`); let UI callers catch and notify the user.

## Commands

| Command | Purpose |
| :--- | :--- |
| `npm run dev` | Start local Vite dev server on port `3000` |
| `npm run lint` | Run strict TypeScript check (`tsc --noEmit`) |
| `npm test` | Run all `57` unit tests via `tsx --test` |
| `npm run build` | Standard root `/` production build (use for offline packages) |
| `$env:GITHUB_PAGES='true'; npm run build` | GitHub Pages `/parapane/` subpath build (`dist/assets/index-*.js` must stay `< 500 kB`) |

## Key Storage & Contracts

- **IndexedDB (`parapane_studio_db`, v2)**: stores `cards`, `assets`, `drafts` (`id: 'active'` full auto-draft snapshot).
- **`localStorage`**: `parapane:draft:v8`, `parapane:locale`, `parapane:relay-nonsecret:v1`, `parapane:public-photo-seed:<id>:v1`.
- **Schemas**: `parapane.project.v1`, `parapane.workspace.v1`, `parapane.relay.v1`, `parapane.split-plan.v1`.
- **External runtime bridge**: `window.__PARAPANE__` (`src/utils/agentBridge.ts`) & URL params `?pack=<id>&pure=1&scene=<id>`.

## Deep Docs

| Doc | Scope |
| :--- | :--- |
| [README.md](./README.md) | User overview, feature matrix, shortcuts, project layout & quick start |
| [ARCHITECTURE.md](./ARCHITECTURE.md) | 3mm Z-stack physics, exporter parity, IndexedDB stores, AI relay & agent contracts |
| [CONTRIBUTING.md](./CONTRIBUTING.md) | Development workflow, adding new templates & coding guidelines |
