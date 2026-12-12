<div align="center">

# ParaPane

**Open-Source 4D Parallax Transparent Acrylic Card Studio & Autonomous AI Layering Engine**
<br />
**开源动态景深与亚克力透卡创作工坊 · 面向 AI 自主拆层的无锁定底层引擎**

[![Live Demo](https://img.shields.io/badge/Live%20Demo-GitHub%20Pages-0EA5E9?logo=githubpages&logoColor=white)](https://tera-dark.github.io/parapane/)
[![Release](https://img.shields.io/badge/Release-v1.2.0-1F356B.svg)](https://github.com/Tera-Dark/parapane/releases/tag/v1.2.0)
[![License: MIT](https://img.shields.io/badge/License-MIT-0F766E.svg)](./LICENSE)
[![React 19](https://img.shields.io/badge/React-19-38BDF8.svg)](https://react.dev/)
[![TypeScript](https://img.shields.io/badge/TypeScript-Strict-3178C6.svg)](https://www.typescriptlang.org/)
[![Zero API Lock-In](https://img.shields.io/badge/AI%20Relay-Zero%20Lock--In-6366F1.svg)](#-ai-layer-splitting--agent-bridge)

[**🚀 Live Preview / 在线预览**](https://tera-dark.github.io/parapane/) · [中文简介](#-中文简介) · [English Overview](#-english-overview) · [Core Features](#-core-features--核心特性) · [Quick Start](#-quick-start--快速开始) · [AI & Agent API](#-ai-layer-splitting--agent-bridge) · [Architecture](./ARCHITECTURE.md)

</div>

---

## 🇨🇳 中文简介

**ParaPane** 是一款完全开源、纯前端本地运行的 **动态景深与亚克力透卡创作引擎**，采用苹果磨砂玻璃质感（Frosted Glass）工作台与按需懒加载架构，覆盖从多图拆层、透卡精调、高清打印导出到动态壁纸制作的全流程：

- **纯享模式（Pure 3D Mode，`P`）**：顶部显眼开关一键隐藏前景/背板排版、示例文案、粒子与光学镀膜，只保留纯净的 4 层 3D 景深视差；切换至模板/文案/材质面板时提供清晰的纯享状态提示与一键退出入口。
- **内置 5 位 AI 娘 + 4 套精选实拍 2.5D 作品**：预置 **GPT · 银龙、Claude · 琥珀、Grok · 猩红、Gemini · 星猫、DeepSeek · 鲸仆** 与 **浮光樱落**（RGBA WebP 瘦身至 1.58 MB），并精选 **雪夜烟火、暮光回眸、百叶午后、天台** 4 套实拍 2.5D 作品自动预置进访客「作品库」，支持 `?pack=<id>&pure=1` URL 链接直达分享。
- **双模型 AI 自主拆层 & 零锁定接入**：不硬编码内置接口或模型，支持 `OpenAI Chat`、`Gemini Native`、`OpenAI Images` 与完全自定义 JSON 端点；支持可选配 **独立拆层规划模型（如 DeepSeek + Banana3 协同）**、**一键测试连接**、非敏感端点缓存（密钥严格仅驻留页面内存）与 11 种画幅比例精确透传。
- **高透 3mm 亚克力引擎 & 图层精修**：真实 3mm 亚克力 Z 轴堆叠（`-12px` 至 `+14px`）配合 Atropos XY 反向视差、窄屏智能自适应 SVG 排版（防超框/重叠）、**600ms 连续操作合并撤销/重做**、`L1–L4` 一键上下互换及本地去底 `edgeChoke`（`0–2px` 去白边）。
- **4D 动态壁纸 & 矢量刀版输出**：内置 `9:20`（`1220×2712` ★）、`9:19.5`、`9:16`、`16:9`（`2560×1440` ★）、`16:10`、`21:9` 6 种设备模板与 **动态锁屏/桌面安全区参考线**、**全屏沉浸预览 (`F`)**；支持导出 **Wallpaper Engine `.zip`**、**可随时取消并自动检测 `MP4/WebM` 的闭环动态视频**、**无边框锁屏景深 PNG** 与 **`#EC008C` 毫米级矢量刀版 `.svg`**。
- **IndexedDB 全量草稿与多卡库**：浏览器 IndexedDB 持久化存储多卡作品（`cards`）、复用素材（`assets`）及全量画布自动草稿（`drafts`），大尺寸本地传图刷新不丢，并支持 `.parapane.json` / `.workspace.v1` 整库备份导入导出。

---

## 🌐 English Overview

**ParaPane** is an open-source, 100% client-side **4D transparent acrylic card & depth-of-field studio** crafted with an Apple-inspired frosted-glass workspace and code-split performance (`454 kB` core JS bundle).

Instead of locking creators into proprietary SaaS tools or fixed vendor APIs, ParaPane delivers:
- A **sleek 3mm crystal acrylic engine (`L1–L5`)** with opposing XY counter-parallax, living micro-motion, optical foil simulations, **3D Exploded Mode (`Space`)**, **Pure 3D Mode (`P`)**, layer-swap controls, and coalesced Undo/Redo across every edit.
- **Dual showcases & URL deep-linking**: 5 4-layer RGBA WebP AI-girl packs (`GPT`, `Claude`, `Grok`, `Gemini`, `DeepSeek`), `Sakura Glass`, and 4 curated **Real-Photo 2.5D** packs (`snow-fireworks-25d`, `twilight-glance-25d`, `blinds-afternoon-25d`, `cosplay-rooftop-25d`) auto-seeded into every visitor's IndexedDB Library and shareable via `?pack=<id>&pure=1`.
- **Zero-lock-in dual-model AI layering** (`parapane.relay.v1`, `parapane.split-plan.v1`, `window.__PARAPANE__`): pair any reasoning LLM planner (e.g., DeepSeek) with any image model, test connectivity inline, map all 11 aspect ratios, and author custom XSS-sanitized SVG frames.
- **Print-grade & 4D Wallpaper outputs**: `1×–3×` Share PNG, Clipboard Copy, Per-Layer PNGs, **300DPI Die-Cut Proof PNG + Millimeter Vector `.SVG`**, **Wallpaper Engine `.zip`**, abortable **looping `MP4 / WebM` video**, and borderless Lock-Screen Depth PNG.

---

## ✨ Core Features / 核心特性

| Module | Capabilities |
| :--- | :--- |
| **3mm Crystal Acrylic Engine (`L1–L5`) & Pure Mode** | Compact 3mm optical Z-stack (`-12px` to `+14px`) with Atropos XY counter-parallax, adaptive-aspect `ParticleFxOverlay`, independent living motion, mobile gyroscope, 5 lighting scenes, 5 optical coatings, interactive **3D Exploded** solo view (`Space`), **Pure 3D Mode (`P`)** with inspector exit banners, and coalesced 600ms Undo/Redo across all sliders & copy. |
| **Frosted-Glass Studio, Showcase & URL Sharing** | Apple frosted-glass TopBar (with mobile Undo/Redo), **Dual-Tab Showcase (`AI 娘系列 (5)` / `实拍 2.5D (4)`)** with zero-rerender `useRef` tilt and `3×` PNG export, right-side **Real-Photo 2.5D** quick switcher, and `?pack=<id>&pure=1&scene=<id>` one-click shareable links. |
| **4D Wallpaper Studio & Zero-Install Mobile** | **6 device resolution templates** (`9:20` 1220×2712, `9:19.5` 1179×2556, `9:16` 1080×1920, `16:9` 2560×1440, `16:10` 2560×1600, `21:9` 3440×1440), locale-aware **Lock-Screen / Taskbar Safe-Zone Preview**, **Fullscreen Mode (`F`)**, **Wallpaper Engine `.zip`** (with WYSIWYG offsets, `zOffset` parallax & correct `overlay-behind` Z-order), abortable **looping video (`MP4 / WebM` codec badge)**, and borderless Depth PNG. |
| **Print & Share Export (`导出`)** | Share PNG (`1× / 2× / 3×`), `Copy PNG`, Gallery Scene PNG, individual `L1–L4` PNGs, **3mm Bleed Die-Cut Proof PNG**, **Millimeter-Scaled Vector Die-Cut `.SVG` (`#EC008C`)**, and `.parapane.json` project files. |
| **Dual-Model Unlocked AI Split (`AI 拆层`)** | Connect `OpenAI Chat`, `Gemini Native`, `OpenAI Images`, or `Custom JSON` endpoints with optional **separate Planner LLM** (e.g., DeepSeek + Banana3), inline **Test Connection**, non-secret URL/model caching (API keys stay in memory only), full wallpaper/custom aspect ratio mapping, and offline `prompts.md` export. |
| **IndexedDB Workspace, Auto-Draft & Vault (`作品库`)** | Local-first **IndexedDB (`parapane_studio_db` v2)** stores unlimited cards (`cards`), reusable PNG/SVG assets (`assets`), and full **auto-drafts (`drafts`)** so heavy uploads survive reloads. Auto-seeds the 4 public Real-Photo 2.5D cards and supports full `.workspace.v1` JSON backup/restore. |
| **Layer Tools & Client Smart Matting** | `L1–L4` forward/backward layer swap (`ArrowUp` / `ArrowDown`), custom SVG editor with XSS sanitization, narrow-card adaptive SVG typography, custom millimeter sizing (`40–160 × 40–180 mm`), **Edge Flood-Fill** (`tolerance`, `feather`, `edgeChoke 0–2px`), **Luminance Key**, and drag-drop / `Ctrl/Cmd+V` paste. |

---

## 🚀 Quick Start / 快速开始

### Prerequisites
- Node.js `>= 20` and `npm`

### Local Development

```bash
# 1. Install dependencies
npm install

# 2. Start the studio locally at http://localhost:3000
npm run dev
```

### Verification & GitHub Pages Deployment

ParaPane compiles to a 100% static SPA with zero backend server required. An automated workflow (`.github/workflows/deploy-pages.yml`) publishes `main` directly to **GitHub Pages** (`https://tera-dark.github.io/parapane/`):

```bash
# Typecheck
npm run lint

# Run unit tests (57 tests via tsx / node:test)
npm test

# Standard root production build
npm run build

# GitHub Pages subpath build (/parapane/)
GITHUB_PAGES=true npm run build
```

---

## 🤖 AI Layer Splitting & Agent Bridge

ParaPane ships with open JSON schemas and starter templates under `public/templates/`:
- `public/templates/parapane-relay.example.json` (`parapane.relay.v1`) — Bring any OpenAI/Gemini/custom HTTP relay (including optional separate `plannerProtocol` / `plannerBaseUrl` / `plannerModel`).
- `public/templates/parapane-split-plan.example.json` (`parapane.split-plan.v1`) — Autonomous 4-layer decomposition plan editable by both humans and AI.

External AI skills, browser agents, or scripts can control the studio directly via `window.__PARAPANE__`:

```ts
// Inject split transparent PNG layers from any external AI workflow
window.__PARAPANE__.setLayerImage('l1', farAtmosphereUrl, { opacity: 0.78 });
window.__PARAPANE__.setLayerImage('l2', rearElementsUrl);
window.__PARAPANE__.setLayerImage('l3', heroSubjectUrl);
window.__PARAPANE__.setLayerImage('l4', foregroundAccentsUrl);

// Mount custom AI-authored SVG frames (automatically XSS-sanitized)
window.__PARAPANE__.setCustomSvg(customBehindSvg, customFrontSvg);

// Customize copy, pure 3D mode & physical card dimensions
window.__PARAPANE__.setCopy({ title: 'SPECIMEN 01', accentColor: '#1B2A4A' });
window.__PARAPANE__.setCraft({ aspectRatio: 'custom', customWidthMm: 70, customHeightMm: 105, pureMode: true });
```

URL deep-linking also works out of the box (e.g., `?pack=snow-fireworks-25d&pure=1&scene=abyss`). See **[ARCHITECTURE.md](./ARCHITECTURE.md)** for full optical math, Z-plane specifications, IndexedDB schemas, and relay contracts.

---

## ⌨️ Keyboard Shortcuts / 快捷键

| Shortcut | Action |
| :--- | :--- |
| `Ctrl/Cmd + S` | Save active card to local Library / 保存当前透卡到作品库 |
| `P` | Toggle Pure 3D Mode (hide text/coatings/FX) / 切换纯享模式 |
| `F` | Toggle Fullscreen Immersive Preview / 切换全屏沉浸试看 |
| `Space` | Toggle 3D Exploded Layer Inspection / 切换 3D 图层拆解 |
| `1` – `5` | Switch Ambient Gallery Lighting Scene / 切换环境光影场景 |
| `R` | Reset 4D Camera Tilt / 重置视角 |
| `Ctrl/Cmd + V` | Paste clipboard image into L3 Subject / 粘贴图片到主体层 |
| `Ctrl/Cmd + Z` / `Shift + Z` | Undo / Redo / 撤销与重做 |
| `Ctrl/Cmd + E` | Open Export & Wallpaper Studio / 打开导出面板 |

---

## 📁 Project Structure / 目录结构

```text
.github/workflows/
├── ci.yml                            # Typecheck, 57 unit tests & production build
└── deploy-pages.yml                  # Automated GitHub Pages build & deployment
AGENTS.md                             # Concise AI contributor rules & redlines
ARCHITECTURE.md                       # Optical stack, schemas, IndexedDB & deployment notes
CONTRIBUTING.md                       # Local dev & template contribution guide
public/
├── photo-25d/                        # 4 curated Real-Photo 2.5D WebP sets (auto-seeded to Library)
└── templates/
    ├── parapane-relay.example.json   # Unlocked dual-model API relay template
    └── parapane-split-plan.example.json
src/
├── assets/images/                    # 5 AI-girl 4-layer RGBA WebP packs (GPT, Claude, Grok, Gemini, DeepSeek)
├── components/
│   ├── TopBar.tsx                    # Frosted-glass header, Pure 3D toggle, showcase, quick PNG & mobile Undo/Redo
│   ├── ShowcaseGalleryModal.tsx      # Lazy dual-tab 4D Showcase (AI-Girls + Photo 2.5D) with zero-rerender tilt
│   ├── ResourceManagerDrawer.tsx     # Lazy IndexedDB multi-card library & reusable asset vault
│   ├── AcrylicCardStage.tsx          # 60fps sleek 3mm 4D card renderer, Pure Mode, Safe-Zone & drag-drop stage
│   ├── ParticleFxOverlay.tsx         # Aspect-adaptive 2.5D depth particle canvas
│   ├── AiSplitPanel.tsx              # Lazy dual-model relay config, connection test & autonomous AI planner
│   ├── inspector/                    # Inspector tabs (Layers w/ swap & choke, Templates, Copy, Optical, Craft, PureModeNotice)
│   └── ExportModal.tsx               # Lazy export studio (PNG 1×–3×, Vector Die-Cut SVG, WE .zip, abortable Video)
├── hooks/
│   ├── useCardProject.ts             # Coalesced Undo/Redo, URL deep-linking, IndexedDB auto-draft & pack loader
│   └── useWorkspaceLibrary.ts        # IndexedDB library, public photo seeding & vault CRUD
├── i18n/translations.ts              # Simplified Chinese & English dictionary
├── types/card.ts                     # Core schemas (project.v1, workspace.v1, relay.v1, split-plan.v1)
└── utils/
    ├── resourceStore.ts              # IndexedDB (v2: cards/assets/drafts) + workspace backup parser
    ├── agentBridge.ts                # window.__PARAPANE__ external agent runtime bridge
    ├── relayImageApi.ts              # Unlocked dual-model relay client, connection test & autonomous AI planner
    ├── alphaMatting.ts               # Pure pixel-buffer flood-fill (with edgeChoke) & luminance matting
    ├── layerLayout.ts                # Shared WYSIWYG framing spec for stage & exporter
    ├── cardProjectReducer.ts         # Atomic Undo/Redo reducer
    ├── parallaxMath.ts               # Pure sleek 3mm Z-stack, XY counter-parallax & damping math
    ├── projectSerializer.ts          # .parapane.json validation, Pure Mode & lightweight draft persistence
    ├── templates.ts                  # 6 SVG templates (smart narrow typography) & SVG XSS sanitizer
    ├── samplePacks.ts                # 5 AI-girl 4-layer WebP packs + 4 Real-Photo 2.5D packs + Sakura Glass
    ├── canvasExporter.ts             # Share PNG, Copy PNG, Layer PNGs, Vector Die-Cut SVG & Die-Cut PNG
    ├── wallpaperExporter.ts          # Wallpaper Engine .zip, abortable 4D loop video (.mp4/.webm) & Depth PNG
    └── zipBuilder.ts                 # Zero-dependency PKZIP archive builder with CRC-32 & UTF-8 support
```

---

## 🤝 Contributing & License

Contributions—new card templates, optical coatings, AI split skills, matting improvements, and bug fixes—are warmly welcome! Please see **[CONTRIBUTING.md](./CONTRIBUTING.md)** and **[ARCHITECTURE.md](./ARCHITECTURE.md)** before opening a pull request.

Released under the **[MIT License](./LICENSE)**.
