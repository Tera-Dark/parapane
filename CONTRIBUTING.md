# Contributing to ParaPane

Thank you for your interest in contributing to **ParaPane**!

## Development Workflow

1. Fork the repository and create a feature branch (`git checkout -b feat/new-template`).
2. Install dependencies with `npm install`.
3. Run the local studio with `npm run dev`.
4. Verify TypeScript types, unit tests (`57` tests via `tsx --test`), and both root and GitHub Pages builds before submitting:
   ```bash
   npm run lint
   npm test
   npm run build
   GITHUB_PAGES=true npm run build
   ```

## Adding a New Card Template

1. Add your template ID to `TemplateId` in `src/types/card.ts`.
2. Add default copy and SVG layer builders in `src/utils/templates.ts` (`buildTemplateBehindSVG` and `buildTemplateFrontSVG`), verifying responsive layout across all `ASPECT_RATIOS` (`64:100`, `2:3`, `3:4`, `1:1`, `9:20`, `9:19.5`, `9:16`, `16:9`, `16:10`, `21:9`, and `custom`).
3. Add localized labels (`zh` and `en`) in `src/i18n/translations.ts`.
4. Register the template in `src/components/inspector/TemplatesTab.tsx`.

## Code Guidelines

- Keep core algorithms (`alphaMatting`, `parallaxMath`, `projectSerializer`, `relayImageApi`, `layerLayout`, `zipBuilder`) pure and covered by `node:test` unit tests without DOM or Vite-only static asset imports.
- Never hardcode vendor AI endpoints or persist API keys (`apiKey`, `plannerApiKey`) to disk.
- Keep `public/local-library/` strictly untracked/private; only curated public packs belong in `public/photo-25d/` or `src/assets/images/` (resolved with `import.meta.env.BASE_URL`).
- Ensure all interactive controls remain keyboard-accessible with clear labels.
