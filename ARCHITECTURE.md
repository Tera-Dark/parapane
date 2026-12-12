# ParaPane Architecture & AI Extension Blueprint

**ParaPane** is designed from the ground up as an **open, AI-extensible underlying template** for multi-layer depth-of-field (`景深感`) and transparent acrylic card (`亚克力透卡`) creation. It intentionally avoids locking users or AI agents into any single vendor API, model ID, or rigid prompting framework.

---

## 1. Core Architectural Layers

```text
src/
├── types/card.ts               # Open schemas: CardProjectState, SavedCardRecord, VaultAssetRecord, RelayApiProfile, ParaPaneSplitPlan
├── utils/
│   ├── resourceStore.ts        # IndexedDB (v2: cards, assets, drafts) CRUD + workspace backup serialization
│   ├── parallaxMath.ts         # Pure 60fps sleek 3mm Z-stack + Atropos XY counter-parallax + living motion
│   ├── relayImageApi.ts        # Zero-lock-in dual-model API adapter + testRelayConnection + non-secret storage
│   │                           # + autonomous AI layer planner (planLayersAutonomouslyViaRelay)
│   ├── alphaMatting.ts         # Pure client-side edge flood-fill (with edgeChoke 0..2px) & luminance matting
│   ├── layerLayout.ts          # Shared WYSIWYG cover/contain aspect geometry between live stage & exporter
│   ├── templates.ts            # 6 built-in UV acrylic templates (smart adaptive typography) + sanitizeCustomSvg()
│   ├── samplePacks.ts          # 5 AI-girl 4-layer WebP packs + 4 curated Real-Photo 2.5D packs + Sakura Glass
│   ├── projectSerializer.ts    # Portable parapane.project.v1 JSON round-trip serializer (incl. pureMode, edgeChoke)
│   ├── canvasExporter.ts       # High-DPI Share PNG (1×/2×/3×), Copy PNG, Layer PNGs, Print Die-Cut PNG & Vector SVG
│   ├── wallpaperExporter.ts    # Lazy-loaded Wallpaper Engine .zip, abortable loop video & full-bleed Depth PNG
│   ├── zipBuilder.ts           # Zero-dependency standard PKZIP STORE builder with CRC-32
│   └── agentBridge.ts          # Programmatic window.__PARAPANE__ runtime bridge for external AI agents
└── components/
    ├── TopBar.tsx              # Frosted-glass top header, Pure 3D toggle (P), Showcase launcher, Quick PNG & mobile Undo/Redo
    ├── ShowcaseGalleryModal.tsx# Lazy dual-tab 4D exhibition modal (AI-Girls + Real-Photo 2.5D) with ref-based hover tilt
    ├── ResourceManagerDrawer.tsx # Lazy IndexedDB multi-card library & reusable PNG/SVG asset vault drawer
    ├── AcrylicCardStage.tsx    # Sleek 3mm crystal-clear 5-plane 3D engine, Pure Mode, Safe-Zone & 3D exploded solo view
    ├── ParticleFxOverlay.tsx   # Aspect-ratio-adaptive tilt-synced 2.5D depth particle canvas
    ├── AiSplitPanel.tsx        # Lazy unlocked dual-model API config + connection test + autonomous AI planner
    ├── ExportModal.tsx         # Lazy unified export studio (PNG 1×–3×, Vector Die-Cut SVG, WE .zip, abortable Video)
    └── inspector/              # Inspector tabs (Layers w/ swap & choke, Templates, Copy, Optical, Craft, PureModeNotice)
```

---

## 2. Sleek 3mm Crystal-Clear Acrylic Engine (`L1–L5`) & Pure 3D Mode

In normal 4D viewing mode, ParaPane keeps physical slab thickness tight and cohesive like real **3mm optical cast acrylic** (`-12px` to `+14px` internal Z-span, `26px` total), preventing front and back plates from separating like a thick brick while preserving crisp **internal depth-of-field parallax** via opposing Atropos XY counter-shifts:

| Plane | Z-Depth (Normal 3mm) | XY Parallax Factor | Role |
| :--- | :---: | :---: | :--- |
| `L1` | `-12px` | `-0.92×` | Far translucent atmosphere + rear UV watermark / custom behind SVG *(hidden in Pure Mode)* |
| `L2` | `-4px` | `-0.40×` | Mid-rear split elements (tails, capes, hair back-strands, waves, decor) |
| `L3` | `+4px` | `+0.34×` | Primary focal subject inside the crystal-clear showcase window |
| `L4` | `+10px` | `+0.86×` | Refined near-foreground dynamic accents / companions / floating details |
| `L5` | `+14px` | `+0.10×` | Front crystal UV glass, collector frame / custom front SVG, particle FX & optical glint *(hidden in Pure Mode)* |

- **3D Exploded Mode (`3D 拆解`)**: All 5 planes expand monotonically (`-108px` → `+122px`) with interactive click-to-solo focus.
- **Pure 3D Mode (`craft.pureMode`, shortcut `P`)**: Suppresses rear & front SVGs, particle FX overlays, `.optical-layer` foil sheen, and `.acrylic-front-glass` reflections in both live CSS 3D rendering (`AcrylicCardStage.tsx`) and static canvas rasterization (`canvasExporter.ts`), leaving pure 4-layer depth parallax.
- **Coalesced Undo/Redo (`useCardProject.ts`)**: Discrete toggles dispatch `COMMIT` immediately, while continuous slider/input bursts dispatch a single pre-burst `COMMIT` followed by `UPDATE_TRANSIENT` across a `600ms` window so users can undo every fine adjustment cleanly.

---

## 3. Pure PNG Sharing, Vector Die-Cut & 4D Wallpaper Exporters

`src/utils/canvasExporter.ts` and dynamically loaded `src/utils/wallpaperExporter.ts` share `layerLayout.ts` framing math and `svgToImage()`:

- `renderShareCardCanvas` / `exportShareCardPNG` / `copyCardPNGToClipboard`: Renders `1× / 2× / 3×` PNGs respecting `craft.pureMode`, custom millimeter dimensions, and custom layer transforms.
- `exportIndividualLayersPNG`: Downloads separated transparent `L1–L4` PNG layers cleanly.
- `exportPrintDieCutPNG` & `buildDieCutVectorSVG` / `exportDieCutVectorSVG`: Outputs 300DPI `#EC008C` laser die-cut proofs with 3mm bleed & corner registration marks, or a millimeter-scaled `.svg` vector cutline file.
- `exportWallpaperEnginePackage`: Generates PC Web (`index.html`, `project.json`, `preview.jpg`, `README-WallpaperEngine.txt`) + pre-aligned `14%` overscan bleed `assets/l1..l4.png` honoring `offsetX/Y` and `zOffset` parallax weights, with `overlay-behind` Z-ordered strictly between `layer-l1` and `layer-l2`.
- `exportLoopingVideoWallpaper`: Records closed-loop 30fps `MP4 / WebM` video wallpapers (`14 Mbps`, capped at `2400px` long edge) with optional `AbortSignal` cancellation.

---

## 4. Storage, Auto-Drafts & Public vs Local Assets

| Store | Keys / Stores | Purpose & Privacy Rules |
| :--- | :--- | :--- |
| **IndexedDB** (`parapane_studio_db`, v2) | `cards`, `assets`, `drafts` | Persists saved cards (incl. auto-seeded 4 public Photo-2.5D cards), reusable PNG/SVG vault assets, and full active canvas auto-drafts (`id: 'active'`). IndexedDB write errors surface directly instead of silently succeeding. |
| **`localStorage`** | `parapane:draft:v8`, `parapane:locale`, `parapane:relay-nonsecret:v1`, `parapane:public-photo-seed:<id>:v1` | Stores lightweight draft metadata, UI locale, non-secret AI endpoint fields (`baseUrl`, `model`, `plannerBaseUrl`, `plannerModel` — **never `apiKey` or `plannerApiKey`**), and public seed markers. |
| **Static Assets & Deep-Linking** | `public/photo-25d/<slug>/l{1..4}.webp` vs git-ignored `public/local-library/` | All `public/photo-25d/` URLs resolve via `import.meta.env.BASE_URL` for GitHub Pages subpath compatibility and support `?pack=<id>&pure=1&scene=<id>` launch overrides. Private local packs remain strictly inside git-ignored `public/local-library/`. |

---

## 5. Unlocked Dual-Model AI & Autonomous Splitting Contracts

ParaPane **never hardcodes a vendor API URL or locks you into a fixed model**. You can connect:
- Any OpenAI-compatible multimodal gateway (`openai-chat`)
- Any Gemini-native relay (`gemini-native`)
- Any OpenAI Images edit endpoint (`openai-images`)
- **Any custom HTTP/JSON gateway or local proxy (`custom-json`)**
- **Optional Separate Reasoning Planner** (`plannerProtocol`, `plannerBaseUrl`, `plannerModel`, `plannerApiKey`): pair a reasoning LLM (such as DeepSeek) for 4-layer decomposition planning with a dedicated image model for rendering, verify reachability via `testRelayConnection()`, and map all 11 preset/custom ratios via `aspectRatioToApiString()`.

See ready-to-import templates under `public/templates/`:
- `public/templates/parapane-relay.example.json` (`parapane.relay.v1`)
- `public/templates/parapane-split-plan.example.json` (`parapane.split-plan.v1`)

---

## 6. Static Deployment & External Agent Bridge (`window.__PARAPANE__`)

ParaPane is bundled by Vite (`vite.config.ts`) using conditional `base`:
- Root (`/`): `npm run dev`, `npm run preview`, offline static releases, Vercel, Netlify, and Cloudflare Pages.
- Subpath (`/parapane/`): enabled automatically in `.github/workflows/deploy-pages.yml` via `GITHUB_PAGES=true npm run build`.

External AI skills, browser agents, or scripts can drive ParaPane at runtime:

```ts
window.__PARAPANE__.setLayerImage('l1', farAtmosphereDataUrl, { opacity: 0.72 });
window.__PARAPANE__.setLayerImage('l2', rearSplitElementsDataUrl);
window.__PARAPANE__.setLayerImage('l3', heroSubjectDataUrl);
window.__PARAPANE__.setLayerImage('l4', foregroundAccentsDataUrl);
window.__PARAPANE__.setCustomSvg(customBehindSvg, customFrontSvg);
window.__PARAPANE__.setCopy({ title: 'My Character', subtitle: 'SERIES 01', accentColor: '#1F356B' });
window.__PARAPANE__.setCraft({ depth: 1.2, fx: 'fairy_motes', livingMotion: true, pureMode: false });
```
