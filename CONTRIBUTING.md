# Contributing to ParaPane

Thank you for your interest in contributing to **ParaPane**!

## Development Workflow

1. Fork the repository and create a feature branch (`git checkout -b feat/new-template`).
2. Install dependencies with `npm install`.
3. Run the local studio with `npm run dev`.
4. Verify TypeScript types, unit tests, and production bundle before submitting:
   ```bash
   npm run lint
   npm test
   npm run build
   ```

## Adding a New Card Template

1. Add your template ID to `TemplateId` in `src/types/card.ts`.
2. Add default copy and SVG layer builders in `src/utils/templates.ts` (`buildTemplateBehindSVG` and `buildTemplateFrontSVG`) ensuring responsive support across all `ASPECT_RATIOS` (`64:100`, `2:3`, `3:4`, `1:1`).
3. Add localized labels (`zh` and `en`) in `src/i18n/translations.ts`.
4. Register the template in `src/components/InspectorPanels.tsx`.

## Code Guidelines

- Keep core algorithms (`alphaMatting`, `parallaxMath`, `projectSerializer`) pure and covered by `node:test` unit tests.
- Avoid external image URLs or server-side dependencies; ParaPane is designed to run 100% locally in the browser.
- Ensure all interactive controls remain keyboard-accessible with clear labels.
