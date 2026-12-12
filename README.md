<div align="center">

# ParaPane

**Open-Source 4D Parallax Transparent Acrylic Card Studio & Autonomous AI Layering Engine**
<br />
**开源动态景深与亚克力透卡创作工坊 · 面向 AI 自主拆层的无锁定底层引擎**

[![Live Demo](https://img.shields.io/badge/Live%20Demo-GitHub%20Pages-0EA5E9?logo=githubpages&logoColor=white)](https://tera-dark.github.io/parapane/)
[![License: MIT](https://img.shields.io/badge/License-MIT-1F356B.svg)](./LICENSE)
[![React 19](https://img.shields.io/badge/React-19-38BDF8.svg)](https://react.dev/)
[![TypeScript](https://img.shields.io/badge/TypeScript-Strict-3178C6.svg)](https://www.typescriptlang.org/)
[![Local-First](https://img.shields.io/badge/Storage-Local%20IndexedDB-0F766E.svg)](#multi-card-workspace--asset-vault)
[![Zero API Lock-In](https://img.shields.io/badge/AI%20Relay-Zero%20Lock--In-6366F1.svg)](#ai-layer-splitting--agent-bridge)

[**🚀 Live Preview / 在线预览**](https://tera-dark.github.io/parapane/) · [中文简介](#-中文简介) · [English Overview](#-english-overview) · [Core Features](#-core-features--核心特性) · [Quick Start](#-quick-start--快速开始) · [AI & Agent API](#-ai-layer-splitting--agent-bridge) · [Architecture](./ARCHITECTURE.md)

</div>

---

## 🇨🇳 中文简介

**ParaPane** 是一款完全开源、纯前端本地运行的 **动态景深与亚克力透卡创作引擎**，内置苹果磨砂玻璃质感（Frosted Glass）工作台与高清 PNG 一键导出分享流程。

与封闭的在线生成器不同，ParaPane 定位于 **“不限制 AI 发挥的透卡底层模板与光学引擎”**：
- **纯享模式（Pure 3D Mode，`P`）**：顶部显眼胶囊开关一键开启纯享模式，隐藏前景/背板文字、水印、例词、粒子特效与镀膜反光层，只保留纯粹的 4 层 3D 景深视差与透明透卡结构。
- **零 API 锁定**：不硬编码内置接口或特定模型，支持自由接入任意中转站（OpenAI 兼容、Gemini 原生、OpenAI Images 或自定义 HTTP/JSON 代理），让 AI 自主分析构图、规划 4 层景深拆图蓝图、编辑分镜提示词甚至直接编写前后层自定义 SVG 排版。
- **高透 3mm 亚克力景深**：收紧物理厚度至真实 3mm 浇筑亚克力比例，消除厚砖感与泛白雾层，通过 5 层反向视差（Atropos XY）、独立呼吸微动、光学镀膜与 3D 拆解点选独显，还原清晰通透的裸眼立体透卡效果。
- **5 款 AI 娘 4 层透明示范展柜**：内置 **GPT · 银龙、Claude · 琥珀、Grok · 猩红、Gemini · 星猫、DeepSeek · 鲸仆** 五位角色的完整 4 层 RGBA 透明拆分素材与 **浮光樱落** 工艺卡，支持统一模型背板水印与一键导出分享。
- **4D 动态壁纸 & Wallpaper Engine 支持**：内置 `9:20`（`1220×2712` 小米/安卓 ★）、`9:19.5`（`1179×2556` iPhone/华为）、`9:16`（`1080×1920`）、`16:9`（`2560×1440` 电脑 2K ★）、`16:10`（`2560×1600`）与 `21:9`（`3440×1440`）6 种常见设备分辨率模板、**锁屏时钟/桌面任务栏安全区预览参考线**以及 **全屏沉浸试看 (`F`)**；支持一键导出 **Wallpaper Engine 4D 壁纸包 (`.zip`)**、**零安装 `1080×2400 @ 14Mbps` 无缝循环动态视频 (`.mp4/.webm`)** 与 **无边框锁屏景深高清 PNG**。
- **多作品与素材本地管理**：内置基于浏览器 IndexedDB 的 **作品库** 与 **素材资源库**，无需登录、零云端依赖，支持同时制作与管理多张透卡、纯 PNG 分享图导出与剪贴板复制、分图层独立导出及 300DPI 印刷刀版输出。

---

## 🌐 English Overview

**ParaPane** is an open-source, 100% client-side **4D transparent acrylic card & depth-of-field studio** crafted with an Apple-inspired frosted glass workspace, built for **autonomous AI creative workflows** and collector-grade card sharing.

Instead of locking creators into proprietary APIs or rigid presets, ParaPane provides:
- A **crystal-clear 3mm optical acrylic rendering stack (`L1–L5`)** with opposing XY counter-parallax, living micro-motion, optical foil simulations, interactive **3D Exploded Mode**, and **Pure 3D Mode (`P`)** to strip all text/watermarks/coatings down to pure depth layers.
- **5 built-in 4-layer RGBA AI-girl showcase packs** (`GPT`, `Claude`, `Grok`, `Gemini`, `DeepSeek`) plus `Sakura Glass` in an interactive **4D Showcase Gallery (`AI 娘展柜`)**.
- An **unlocked AI splitting & agent runtime** (`parapane.relay.v1`, `parapane.split-plan.v1`, and `window.__PARAPANE__`) that lets any multimodal model or external agent plan layers, generate RGBA cutouts, and author custom SVG card frames.
- A **local-first IndexedDB workspace** and high-DPI **Share PNG / Clipboard / Per-Layer PNG / 3mm Bleed Laser Die-Cut Exporter**.

---

## ✨ Core Features / 核心特性

| Module | Capabilities |
| :--- | :--- |
| **3mm Crystal Acrylic Engine (`L1–L5`) & Pure 3D Mode** | Sleek 3mm optical Z-stack (`-12px` to `+14px`) with Atropos XY counter-parallax, zero milky fog, independent per-layer living micro-motion, mobile gyroscope tilt, 5 gallery lighting scenes, 5 optical coatings, interactive **3D Exploded** click-to-solo inspection (`Space`), and one-click **Pure 3D Mode (`P`)** to hide all overlays/text/coatings in both live preview and PNG exports. |
| **Frosted-Glass Studio & 4D Showcase (`AI 娘展柜`)** | Apple-inspired translucent frosted-glass TopBar, inspector tabs, and floating cards paired with an opaque high-contrast bottom lighting rail. Browse all 5 AI-girl 4-layer packs (`GPT · 银龙`, `Claude · 琥珀`, `Grok · 猩红`, `Gemini · 星猫`, `DeepSeek · 鲸仆`) in a 4D wall with instant **PNG** sharing per card. |
| **4D Wallpaper Studio & Zero-Install Mobile** | Built-in **6 device resolution templates** (`9:20` 1220×2712, `9:19.5` 1179×2556, `9:16` 1080×1920, `16:9` 2560×1440, `16:10` 2560×1600, `21:9` 3440×1440) with **Lock-Screen / Taskbar Safe-Zone Preview**, **Fullscreen Immersive Mode (`F`)**, and 1-click Pure 3D auto-cover bleed. Export **Wallpaper Engine 4D `.zip`** (PC Web + pre-aligned 14% bleed `L1–L4` PNGs for Android/Xiaomi 2D Scene gyroscope), **Zero-Install `1080×2400 @ 14Mbps` Looping 4D Video (`.mp4 / .webm`)**, and **Borderless Depth PNG**. |
| **Pure PNG Sharing & Print Export (`导出 PNG`)** | One-click TopBar & Showcase **PNG** export (`1× / 2× / 3×`), clipboard image copy (`Copy PNG`), individual `L1–L4` transparent layer export, **3mm Bleed Print Die-Cut Proof (`#EC008C`)**, Gallery Scene PNG, and `.parapane.json` project export. |
| **Zero-Lock-In AI Layering (`AI 拆层`)** | Connect any `OpenAI Chat`, `Gemini Native`, `OpenAI Images`, or `Universal Custom JSON` relay endpoint (credentials stay strictly in page memory). Run the **Autonomous AI 4-Layer Planner** to invent bespoke `parapane.split-plan.v1` blueprints, edit any layer role/prompt, generate individually or in batch, or export offline `prompts.md`. |
| **Multi-Card Workspace & Asset Vault (`作品库`)** | Local-first browser **IndexedDB** storage for unlimited cards with rendered WebP thumbnails—save (`Ctrl/Cmd + S`), switch, create blank cards, rename, duplicate, search, and export/import full `parapane.workspace.v1` backups. Collect `L1–L4` & SVG assets into the **Reusable Asset Vault** and apply them to any layer with 1 click. |
| **Unlocked Custom Controls & Client Matting** | Live **Custom SVG Frame & Overlay Editor** (with automatic XSS sanitization), **Custom Card Dimensions** (`40–160 × 40–180 mm`), Print Ink Color Picker + Hex, wide transforms (`scale 20–250%`, `offset ±160px`, `rotation ±180°`, `zOffset ±24px`), plus client-side **Edge Flood-Fill** & **Luminance Key** matting and drag-drop / clipboard paste (`Ctrl/Cmd + V`). |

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
- `public/templates/parapane-relay.example.json` (`parapane.relay.v1`) — Bring any OpenAI/Gemini/custom HTTP relay without hardcoded vendors.
- `public/templates/parapane-split-plan.example.json` (`parapane.split-plan.v1`) — Autonomous 4-layer decomposition plan editable by both humans and AI.

External AI skills, browser agents, or scripts can also control the studio directly via `window.__PARAPANE__`:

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

URL deep-linking also works out of the box (e.g., `?pack=snow-fireworks-25d&pure=1`). See **[ARCHITECTURE.md](./ARCHITECTURE.md)** for full optical math, Z-plane specifications, and custom JSON relay protocol details.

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
| `Ctrl/Cmd + E` | Open Export & Project Modal / 打开导出面板 |

---

## 📁 Project Structure / 目录结构

```text
.github/workflows/
├── ci.yml                            # Typecheck, 40 unit tests & production build
└── deploy-pages.yml                  # Automated GitHub Pages build & deployment
public/
└── templates/
    ├── parapane-relay.example.json   # Unlocked custom API relay template
    └── parapane-split-plan.example.json
src/
├── assets/images/                    # 5 AI-girl 4-layer RGBA packs (GPT, Claude, Grok, Gemini, DeepSeek)
├── components/
│   ├── TopBar.tsx                    # Frosted-glass header, Pure 3D toggle, showcase, quick PNG & library
│   ├── ShowcaseGalleryModal.tsx      # 5 AI-girl 4D showcase wall, Pure 3D toggle & per-card PNG export
│   ├── ResourceManagerDrawer.tsx     # IndexedDB multi-card library & reusable asset vault
│   ├── AcrylicCardStage.tsx          # 60fps sleek 3mm 4D card renderer, Pure Mode & drag-drop stage
│   ├── ParticleFxOverlay.tsx         # Tilt-synced 2.5D depth particle canvas
│   ├── AiSplitPanel.tsx              # Unlocked relay config, AI planner & prompt editor
│   ├── inspector/                    # Modular inspector tabs (Layers, Templates, Copy, Optical, Craft)
│   └── ExportModal.tsx               # Share PNG (1×–3×), Copy PNG, Layer PNGs, Die-Cut Proof & JSON export
├── hooks/
│   ├── useCardProject.ts             # Project history, matting pipeline & sample pack loader
│   └── useWorkspaceLibrary.ts        # IndexedDB library & vault CRUD with error guards
├── i18n/translations.ts              # Simplified Chinese & English dictionary
├── types/card.ts                     # Core schemas (project.v1, workspace.v1, relay.v1, split-plan.v1)
└── utils/
    ├── resourceStore.ts              # IndexedDB multi-card, asset vault & full auto-draft persistence
    ├── agentBridge.ts                # window.__PARAPANE__ external agent runtime bridge
    ├── relayImageApi.ts              # Unlocked dual-model relay client + autonomous AI layer planner
    ├── alphaMatting.ts               # Pure pixel-buffer flood-fill (with edgeChoke) & luminance matting
    ├── layerLayout.ts                # Shared WYSIWYG framing spec for stage & exporter
    ├── cardProjectReducer.ts         # Atomic Undo/Redo reducer
    ├── parallaxMath.ts               # Pure sleek 3mm Z-stack, XY counter-parallax & damping math
    ├── projectSerializer.ts          # .parapane.json validation, Pure Mode & draft persistence
    ├── templates.ts                  # 6 SVG templates (smart narrow typography) & SVG sanitizer
    ├── samplePacks.ts                # 5 AI-girl 4-layer WebP packs + 4 Real-Photo 2.5D packs + Sakura Glass
    ├── canvasExporter.ts             # Share PNG, Copy PNG, Layer PNGs, Vector Die-Cut SVG & Die-Cut PNG
    ├── wallpaperExporter.ts          # Wallpaper Engine .zip, abortable 4D loop video (.mp4/.webm) & Depth PNG
    └── zipBuilder.ts                 # Zero-dependency PKZIP archive builder with CRC-32 & UTF-8 support
```

---

## 🤝 Contributing & License

Contributions—new card templates, optical coatings, AI split skills, matting improvements, and bug fixes—are warmly welcome! Please see **[CONTRIBUTING.md](./CONTRIBUTING.md)** and **[ARCHITECTURE.md](./ARCHITECTURE.md)** before opening a pull request.

Released under the **[MIT License](./LICENSE)**.
