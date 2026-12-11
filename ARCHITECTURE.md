# ParaPane Architecture & AI Extension Blueprint

**ParaPane** is designed from the ground up as an **open, AI-extensible underlying template** for multi-layer depth-of-field (`景深感`) and transparent acrylic card (`亚克力透卡`) creation. It intentionally avoids locking users or AI agents into any single vendor API, model ID, or rigid prompting framework.

---

## 1. Core Architectural Layers

```text
src/
├── types/card.ts               # Open schemas: CardProjectState, SavedCardRecord, VaultAssetRecord, RelayApiProfile, ParaPaneSplitPlan
├── utils/
│   ├── resourceStore.ts        # Local-first IndexedDB multi-card & reusable asset vault CRUD + workspace backups
│   ├── parallaxMath.ts         # Pure 60fps sleek 3mm Z-stack + Atropos XY counter-parallax + living motion
│   ├── relayImageApi.ts        # Zero-lock-in API adapter (openai-chat, gemini-native, openai-images, custom-json)
│   │                           # + autonomous AI layer planner (planLayersAutonomouslyViaRelay)
│   ├── alphaMatting.ts         # Pure client-side edge flood-fill & luminance matting fallback
│   ├── layerLayout.ts          # Shared WYSIWYG cover/contain aspect geometry between live stage & exporter
│   ├── templates.ts            # 6 built-in UV acrylic templates (with unified L1 wordmark) + sanitizeCustomSvg()
│   ├── samplePacks.ts          # 5 AI-girl 4-layer RGBA showcase packs + Sakura Glass procedural effect pack
│   ├── projectSerializer.ts    # Portable parapane.project.v1 JSON round-trip serializer (incl. craft.pureMode)
│   ├── canvasExporter.ts       # High-DPI Share PNG (1×/2×/3×), Copy PNG, Individual Layer PNGs, 3mm Die-Cut & WebP Thumbnail
│   ├── wallpaperExporter.ts    # Wallpaper Engine .zip (PC Web + Android Scene), seamless loop video & full-bleed Depth PNG
│   ├── zipBuilder.ts           # Zero-dependency standard PKZIP STORE builder with CRC-32
│   └── agentBridge.ts          # Programmatic window.__PARAPANE__ runtime bridge for external AI agents
└── components/
    ├── TopBar.tsx              # Frosted-glass top header, Pure 3D toggle (P), Showcase launcher, Quick PNG & Library
    ├── ShowcaseGalleryModal.tsx# Interactive 5-card AI-girl 4D showcase wall with Pure 3D toggle & per-card PNG export
    ├── ResourceManagerDrawer.tsx # IndexedDB multi-card library & reusable PNG/SVG asset vault drawer
    ├── AcrylicCardStage.tsx    # Sleek 3mm crystal-clear 5-plane 3D engine, Pure Mode filter & 3D exploded click-to-solo view
    ├── ParticleFxOverlay.tsx   # Tilt-synced 2.5D depth particle canvas
    ├── AiSplitPanel.tsx        # Unlocked API config + Autonomous AI Planner + editable L1–L4 blueprints
    ├── ExportModal.tsx         # Unified export modal (Share PNG, Clipboard Copy, Individual Layers, Die-Cut Proof, JSON)
    └── inspector/              # Modular frosted-glass inspector tabs (Layers, Templates, Copy, Optical, Craft)
```

---

## 2. Sleek 3mm Crystal-Clear Acrylic Engine (`L1–L5`) & Pure 3D Mode

In normal 4D viewing mode, ParaPane keeps physical slab thickness tight and cohesive like real **3mm optical cast acrylic** (`-12px` to `+14px` internal Z-span, `26px` total), preventing the front and back plates from separating like a thick brick while preserving crisp, vivid **internal depth-of-field parallax** via opposing Atropos XY counter-shifts:

| Plane | Z-Depth (Normal 3mm) | XY Parallax Factor | Role |
| :--- | :---: | :---: | :--- |
| `L1` | `-12px` | `-0.92×` | Far translucent atmosphere + rear UV watermark / custom behind SVG *(hidden in Pure Mode)* |
| `L2` | `-4px` | `-0.40×` | Mid-rear split elements (tails, capes, hair back-strands, waves, decor) |
| `L3` | `+4px` | `+0.34×` | Primary focal subject inside the crystal-clear showcase window |
| `L4` | `+10px` | `+0.86×` | Refined near-foreground dynamic accents / companions / floating details |
| `L5` | `+14px` | `+0.10×` | Front crystal UV glass, collector profile card / custom front SVG, particle FX & optical glint *(hidden in Pure Mode)* |

- **3D Exploded Mode (`3D 拆解`)**: All 5 planes expand monotonically (`-108px` → `+122px`) with interactive click-to-solo focus.
- **Pure 3D Mode (`craft.pureMode`, shortcut `P`)**: Suppresses rear & front SVGs, particle FX overlays, `.optical-layer` foil sheen, and `.acrylic-front-glass` reflections in both live CSS 3D rendering (`AcrylicCardStage.tsx`) and static canvas rasterization (`canvasExporter.ts`), leaving pure 4-layer depth parallax.

---

## 3. Pure PNG Sharing & Multi-Format Export

`src/utils/canvasExporter.ts` exposes WYSIWYG export pipelines built over shared `layerLayout.ts` framing math:
- `renderShareCardCanvas` / `exportShareCardPNG`: Renders crisp transparent-capable or gallery-framed `1× / 2× / 3×` PNGs respecting `craft.pureMode`, custom millimeter dimensions, and custom layer scales.
- `copyCardPNGToClipboard`: Copies the live rendered card PNG directly to the system clipboard via `ClipboardItem`.
- `exportIndividualLayersPNG`: Downloads separated transparent `L1–L4` PNG layers cleanly for external compositing.
- `exportDieCutProofPNG` / `exportGalleryScenePNG`: Outputs 300DPI `#EC008C` laser die-cut proofs with 3mm bleed & corner registration marks, or scene-lit gallery PNGs.

---

## 4. Unlocked API & Autonomous AI Splitting Contracts

ParaPane **never hardcodes a vendor API URL or locks you into a fixed model**. You can connect:
- Any OpenAI-compatible multimodal gateway (`openai-chat`)
- Any Gemini-native relay (`gemini-native`)
- Any OpenAI Images edit endpoint (`openai-images`)
- **Any custom HTTP/JSON gateway or local proxy (`custom-json`)** — posts `{ mode, model, layerKey, role, zOffset, aspectRatio, prompt, image, imageBase64, mimeType }` directly to your URL and extracts returned base64/URL images flexibly.

See ready-to-import templates under `public/templates/`:
- `public/templates/parapane-relay.example.json` (`parapane.relay.v1`)
- `public/templates/parapane-split-plan.example.json` (`parapane.split-plan.v1`)

---

## 5. Static Deployment (GitHub Pages)

ParaPane is bundled as a static client app by Vite (`vite.config.ts`) using conditional `base`:
- Root (`/`): default for `npm run dev`, `npm run preview`, Vercel, Netlify, and Cloudflare Pages.
- Subpath (`/parapane/`): enabled automatically in `.github/workflows/deploy-pages.yml` via `GITHUB_PAGES=true npm run build`.

---

## 6. Driving ParaPane from External AI Agents (`window.__PARAPANE__`)

Any AI coding agent, skill (e.g., Banana3, ComfyUI, Claude Code, Codex), or browser script can orchestrate ParaPane programmatically at runtime:

```ts
// Inject custom split RGBA PNGs generated by any external AI pipeline
window.__PARAPANE__.setLayerImage('l1', farAtmosphereDataUrl, { opacity: 0.72 });
window.__PARAPANE__.setLayerImage('l2', rearSplitElementsDataUrl);
window.__PARAPANE__.setLayerImage('l3', heroSubjectDataUrl);
window.__PARAPANE__.setLayerImage('l4', foregroundAccentsDataUrl);

// Optionally supply AI-authored custom SVG rear/front acrylic frames (auto-sanitized)
window.__PARAPANE__.setCustomSvg(customBehindSvg, customFrontSvg);

// Or update card profile copy, pure 3D mode & depth parameters directly
window.__PARAPANE__.setCopy({ title: 'My Character', subtitle: 'SERIES 01' });
window.__PARAPANE__.setCraft({ depth: 1.2, fx: 'fairy_motes', livingMotion: true, pureMode: false });
```
