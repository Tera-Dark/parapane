import type { CardProjectState, LayerConfig, LayerKey, SceneId } from '../types/card';
import { resolveAspectSpec } from '../types/card';
import { loadImageElement } from './alphaMatting';
import { sanitizeExportFileName, svgToImage } from './canvasExporter';
import { computeLayerDrawRect } from './layerLayout';
import { buildTemplateBehindSVG, buildTemplateFrontSVG, sanitizeCustomSvg } from './templates';
import { createZipArchive, type ZipFileEntry } from './zipBuilder';

export type WallpaperTargetPreset =
  | 'phone-20x9'
  | 'phone-195x9'
  | 'phone-16x9'
  | 'desktop-16x9'
  | 'desktop-16x10'
  | 'desktop-21x9'
  | 'current';

const OVERSCAN_BLEED = 1.14;
const SCENE_BACKDROP_HEX: Record<SceneId, string> = {
  blinds: '#EFEAE1',
  abyss: '#09101D',
  lighttable: '#F4F6FA',
  concrete: '#DFDDD8',
  botanical: '#E7EBE3',
};

export function resolveWallpaperDimensions(
  state: CardProjectState,
  target: WallpaperTargetPreset
): { width: number; height: number; label: string } {
  if (target === 'phone-20x9') {
    return { width: 1220, height: 2712, label: '1220 × 2712 (9:20 · 1.5K)' };
  }
  if (target === 'phone-195x9') {
    return { width: 1179, height: 2556, label: '1179 × 2556 (9:19.5 · Pro)' };
  }
  if (target === 'phone-16x9') {
    return { width: 1080, height: 1920, label: '1080 × 1920 (9:16 · FHD)' };
  }
  if (target === 'desktop-16x9') {
    return { width: 2560, height: 1440, label: '2560 × 1440 (16:9 · 2K)' };
  }
  if (target === 'desktop-16x10') {
    return { width: 2560, height: 1600, label: '2560 × 1600 (16:10 · Laptop)' };
  }
  if (target === 'desktop-21x9') {
    return { width: 3440, height: 1440, label: '3440 × 1440 (21:9 · Ultrawide)' };
  }
  const spec = resolveAspectSpec(state.craft);
  return {
    width: spec.exportW,
    height: spec.exportH,
    label: `${spec.exportW} × ${spec.exportH}`,
  };
}

/**
 * Caps video encoding resolution along the longest edge while keeping even integer dimensions
 * and exact aspect ratio for smooth real-time H.264 / VP9 browser recording.
 */
export function computeVideoEncodeDimensions(
  width: number,
  height: number,
  maxLongEdge = 2400
): { width: number; height: number } {
  const safeW = Math.max(2, Math.round(width));
  const safeH = Math.max(2, Math.round(height));
  const longEdge = Math.max(safeW, safeH);
  const scale = longEdge > maxLongEdge ? maxLongEdge / longEdge : 1;
  const makeEven = (n: number) => Math.max(2, Math.round(n / 2) * 2);
  return {
    width: makeEven(safeW * scale),
    height: makeEven(safeH * scale),
  };
}

/**
 * Pure closed-loop orbital tilt helper where progress = 0 and progress = 1 produce
 * identical angles and living phases for seamless looping video wallpapers.
 */
export function computeSeamlessLoopTilt(
  progress: number,
  depth: number
): { rotX: number; rotY: number; livingPhaseRad: number } {
  const wrapped = ((progress % 1) + 1) % 1;
  const theta = wrapped * Math.PI * 2;
  const d = Math.max(0.25, Math.min(2.2, depth));
  return {
    rotX: Number((Math.sin(theta) * 5.4 * (d / 1.2)).toFixed(4)),
    rotY: Number((Math.cos(theta) * 8.2 * (d / 1.2)).toFixed(4)),
    livingPhaseRad: theta,
  };
}

function hexToWeColor(hex: string): string {
  const clean = hex.replace('#', '');
  if (clean.length !== 6) return '0.04 0.06 0.11';
  const r = (parseInt(clean.slice(0, 2), 16) / 255).toFixed(3);
  const g = (parseInt(clean.slice(2, 4), 16) / 255).toFixed(3);
  const b = (parseInt(clean.slice(4, 6), 16) / 255).toFixed(3);
  return `${r} ${g} ${b}`;
}

export function buildWallpaperEngineProjectJson(
  state: CardProjectState,
  dims: { width: number; height: number }
): Record<string, unknown> {
  const title = state.copy.title?.trim() || 'ParaPane 4D Wallpaper';
  const bgHex = SCENE_BACKDROP_HEX[state.scene] ?? '#09101D';

  return {
    contentrating: 'Everyone',
    description: `4D Multi-Layer Depth Parallax Wallpaper exported from ParaPane (${dims.width}×${dims.height}). Supports PC desktop mouse parallax, particle FX & 2D Scene gyroscope layers for mobile Wallpaper Engine.`,
    file: 'index.html',
    general: {
      properties: {
        bgcolor: {
          order: 105,
          text: 'Backdrop Color',
          type: 'color',
          value: hexToWeColor(bgHex),
        },
        livingmotion: {
          order: 101,
          text: 'Living Layer Breath',
          type: 'bool',
          value: Boolean(state.craft.livingMotion),
        },
        mousefollow: {
          order: 102,
          text: 'Pointer / Gyroscope Parallax',
          type: 'bool',
          value: true,
        },
        parallaxdepth: {
          fraction: false,
          max: 220,
          min: 20,
          order: 100,
          text: '4D Depth Strength (%)',
          type: 'slider',
          value: Math.round((state.craft.depth || 1.2) * 100),
        },
        particlefx: {
          options: [
            { label: 'None', value: 'none' },
            { label: 'Fairy Motes', value: 'fairy_motes' },
            { label: 'Starlight', value: 'stars' },
            { label: 'Warm Embers', value: 'embers' },
            { label: 'Fine Rain', value: 'rain' },
          ],
          order: 103,
          text: 'Atmosphere Particles',
          type: 'combo',
          value: state.craft.fx || 'fairy_motes',
        },
        puremode: {
          order: 104,
          text: 'Pure 3D Mode (Hide Overlays)',
          type: 'bool',
          value: Boolean(state.craft.pureMode),
        },
      },
    },
    preview: 'preview.jpg',
    tags: ['Anime', 'Abstract', 'Relaxing', 'Customizable'],
    title: `${title} · 4D`,
    type: 'web',
    version: 1,
  };
}

export function buildWallpaperReadme(title: string, dims: { width: number; height: number }): string {
  return [
    `ParaPane — 4D Dynamic Wallpaper Package (${title})`,
    `Target Resolution: ${dims.width} × ${dims.height} px`,
    '====================================================================',
    '',
    '1. PC Desktop (Wallpaper Engine — Zero-Setup Web Wallpaper)',
    '--------------------------------------------------------------------',
    '  1) Unzip this folder to a permanent location.',
    '  2) Open Wallpaper Engine on Windows -> click "Open Wallpaper" -> "Open Offline Wallpaper".',
    '  3) Select `index.html` inside this folder (or import the folder via Wallpaper Editor).',
    '  4) Adjust "4D Depth Strength", "Living Layer Breath", "Atmosphere Particles", and "Pure 3D Mode" live in the right-side panel.',
    '',
    '2. Android / Xiaomi / Mobile Wallpaper Engine (Native Gyroscope 2D Scene — 30 Seconds)',
    '--------------------------------------------------------------------',
    '  Official Wallpaper Engine for Android supports Scene & Video wallpapers (it does not run web wallpapers).',
    '  All 4 layers in `assets/l1.png .. l4.png` are ALREADY pre-aligned & pre-cropped with 14% overscan bleed:',
    '  1) In PC Wallpaper Engine -> Create Wallpaper -> New 2D Scene (match resolution above).',
    '  2) Drag `assets/l1.png`, `assets/l2.png`, `assets/l3.png`, `assets/l4.png` into the canvas in order.',
    '  3) Enable Camera -> Parallax (and check Mobile Gyroscope) with these Camera Parallax Depth values:',
    '     - l1.png (Far Sky / Backdrop)    : 0.20',
    '     - l2.png (Midground Elements)    : 0.55',
    '     - l3.png (Primary Hero Subject)  : 1.00',
    '     - l4.png (Foreground Atmosphere) : 1.45',
    '  4) Click File -> Mobile -> Send to Mobile Device (Xiaomi / Android). Done!',
    '',
    '3. Offline Browser / Mobile Test',
    '--------------------------------------------------------------------',
    '  You can also open `index.html` directly in any desktop or mobile browser (supports pointer, touch drag, and gyroscope).',
    '',
  ].join('\n');
}

export function buildWallpaperEngineHtml(
  state: CardProjectState,
  layerFiles: Partial<Record<LayerKey, string>>,
  overlaySvgs?: { behindSvg?: string | null; frontSvg?: string | null }
): string {
  const title = (state.copy.title || 'ParaPane 4D').replace(/[<>]/g, '');
  const bgHex = SCENE_BACKDROP_HEX[state.scene] ?? '#09101D';
  const initDepth = Math.round((state.craft.depth || 1.2) * 100);
  const initLiving = Boolean(state.craft.livingMotion);
  const initPure = Boolean(state.craft.pureMode);
  const initFx = state.craft.fx || 'none';

  const layerTags: string[] = [];
  (['l1', 'l2', 'l3', 'l4'] as LayerKey[]).forEach((k) => {
    if (!layerFiles[k]) return;
    const opacity = state.layers[k].opacity ?? 1;
    const blend = state.layers[k].blend === 'normal' ? 'normal' : state.layers[k].blend;
    layerTags.push(
      `      <img id="layer-${k}" class="pp-layer" src="${layerFiles[k]}" alt="${k}" style="opacity:${opacity};mix-blend-mode:${blend};" draggable="false" />`
    );
    if (k === 'l1' && overlaySvgs?.behindSvg) {
      const behindUri = `data:image/svg+xml;charset=utf-8,${encodeURIComponent(overlaySvgs.behindSvg)}`;
      layerTags.push(
        `      <img id="overlay-behind" class="pp-overlay${initPure ? ' pp-hidden' : ''}" src="${behindUri}" alt="" />`
      );
    }
  });
  const layerMarkup = layerTags.join('\n');

  const frontDataUri = overlaySvgs?.frontSvg
    ? `data:image/svg+xml;charset=utf-8,${encodeURIComponent(overlaySvgs.frontSvg)}`
    : '';

  const baseFactors: Record<LayerKey, number> = { l1: -0.9, l2: -0.42, l3: 0.36, l4: 0.88 };
  const clampFactor = (v: number) => Number(Math.max(-1.35, Math.min(1.35, v)).toFixed(3));
  const resolvedFactors: Record<LayerKey, number> = {
    l1: clampFactor(baseFactors.l1 + (state.layers.l1.zOffset || 0) * 0.012),
    l2: clampFactor(baseFactors.l2 + (state.layers.l2.zOffset || 0) * 0.012),
    l3: clampFactor(baseFactors.l3 + (state.layers.l3.zOffset || 0) * 0.012),
    l4: clampFactor(baseFactors.l4 + (state.layers.l4.zOffset || 0) * 0.012),
  };

  return `<!doctype html>
<html lang="en">
<head>
  <meta charset="UTF-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1.0, user-scalable=no" />
  <title>${title} — ParaPane 4D Wallpaper</title>
  <style>
    * { box-sizing: border-box; margin: 0; padding: 0; }
    html, body {
      width: 100%; height: 100%; overflow: hidden;
      background: ${bgHex};
      user-select: none; -webkit-user-select: none;
    }
    #pp-stage {
      position: relative; width: 100%; height: 100%; overflow: hidden;
      perspective: 1200px;
    }
    .pp-layer, .pp-overlay {
      position: absolute; left: 50%; top: 50%;
      width: ${(OVERSCAN_BLEED * 100).toFixed(0)}%;
      height: ${(OVERSCAN_BLEED * 100).toFixed(0)}%;
      object-fit: cover;
      transform: translate3d(-50%, -50%, 0);
      will-change: transform;
      pointer-events: none;
    }
    .pp-overlay {
      width: 100%; height: 100%; object-fit: contain;
    }
    #pp-fx {
      position: absolute; inset: 0; width: 100%; height: 100%; pointer-events: none;
    }
    .pp-hidden { display: none !important; }
  </style>
</head>
<body>
  <div id="pp-stage">
${layerMarkup}
${frontDataUri ? `    <img id="overlay-front" class="pp-overlay${initPure ? ' pp-hidden' : ''}" src="${frontDataUri}" alt="" />` : ''}
    <canvas id="pp-fx" class="${initPure ? 'pp-hidden' : ''}"></canvas>
  </div>
  <script>
    (function () {
      var cfg = {
        depth: ${initDepth} / 100,
        living: ${initLiving ? 'true' : 'false'},
        mouseFollow: true,
        fx: ${JSON.stringify(initFx)},
        pureMode: ${initPure ? 'true' : 'false'}
      };

      var stage = document.getElementById('pp-stage');
      var els = {
        l1: document.getElementById('layer-l1'),
        l2: document.getElementById('layer-l2'),
        l3: document.getElementById('layer-l3'),
        l4: document.getElementById('layer-l4'),
        behind: document.getElementById('overlay-behind'),
        front: document.getElementById('overlay-front'),
        fxCanvas: document.getElementById('pp-fx')
      };

      var targetX = 0, targetY = 0, curX = 0, curY = 0, lastInputAt = 0;

      window.addEventListener('pointermove', function (e) {
        if (!cfg.mouseFollow) return;
        targetX = (e.clientX / Math.max(1, window.innerWidth) - 0.5) * 2;
        targetY = (e.clientY / Math.max(1, window.innerHeight) - 0.5) * 2;
        lastInputAt = performance.now();
      }, { passive: true });

      window.addEventListener('deviceorientation', function (e) {
        if (!cfg.mouseFollow) return;
        if (typeof e.gamma === 'number' && typeof e.beta === 'number') {
          targetX = Math.max(-1, Math.min(1, e.gamma / 32));
          targetY = Math.max(-1, Math.min(1, (e.beta - 45) / 32));
          lastInputAt = performance.now();
        }
      });

      function applyOverlayVisibility() {
        var hide = cfg.pureMode;
        if (els.behind) els.behind.classList.toggle('pp-hidden', hide);
        if (els.front) els.front.classList.toggle('pp-hidden', hide);
        if (els.fxCanvas) els.fxCanvas.classList.toggle('pp-hidden', hide || cfg.fx === 'none');
      }
      applyOverlayVisibility();

      window.wallpaperPropertyListener = {
        applyUserProperties: function (props) {
          if (props.parallaxdepth) cfg.depth = props.parallaxdepth.value / 100;
          if (props.livingmotion) cfg.living = Boolean(props.livingmotion.value);
          if (props.mousefollow) cfg.mouseFollow = Boolean(props.mousefollow.value);
          if (props.particlefx) cfg.fx = String(props.particlefx.value);
          if (props.puremode) cfg.pureMode = Boolean(props.puremode.value);
          if (props.bgcolor && props.bgcolor.value) {
            var rgb = props.bgcolor.value.split(' ').map(function (v) {
              return Math.round(parseFloat(v) * 255);
            });
            document.documentElement.style.background = 'rgb(' + rgb.join(',') + ')';
            document.body.style.background = 'rgb(' + rgb.join(',') + ')';
          }
          applyOverlayVisibility();
        }
      };

      // Lightweight particles
      var ctx = els.fxCanvas ? els.fxCanvas.getContext('2d') : null;
      var particles = [];
      for (var i = 0; i < 42; i++) {
        particles.push({
          x: Math.random(), y: Math.random(),
          r: 1.1 + Math.random() * 2.2,
          v: 0.15 + Math.random() * 0.45,
          p: Math.random() * Math.PI * 2
        });
      }
      function resizeFx() {
        if (!els.fxCanvas) return;
        els.fxCanvas.width = window.innerWidth;
        els.fxCanvas.height = window.innerHeight;
      }
      window.addEventListener('resize', resizeFx);
      resizeFx();

      var FACTORS = ${JSON.stringify(resolvedFactors)};

      function tick(now) {
        var t = now * 0.001;
        if (!cfg.mouseFollow || (now - lastInputAt > 3500)) {
          targetX = Math.sin(t * 0.55) * 0.48;
          targetY = Math.cos(t * 0.42) * 0.36;
        }
        curX += (targetX - curX) * 0.08;
        curY += (targetY - curY) * 0.08;

        var ampX = Math.min(window.innerWidth, window.innerHeight) * 0.045 * cfg.depth;
        var ampY = ampX;

        ['l1', 'l2', 'l3', 'l4'].forEach(function (k, idx) {
          var el = els[k];
          if (!el) return;
          var f = FACTORS[k];
          var liveX = 0, liveY = 0, liveRot = 0;
          if (cfg.living) {
            var phase = idx * 1.3;
            liveX = Math.sin(t * 1.15 + phase) * (idx === 3 ? 3.2 : 1.6);
            liveY = Math.cos(t * 0.9 + phase) * (idx === 3 ? 2.4 : 1.4);
            liveRot = idx === 1 ? Math.sin(t * 0.85) * 0.5 : 0;
          }
          var dx = (curX * ampX * f) + liveX;
          var dy = (curY * ampY * f) + liveY;
          el.style.transform = 'translate3d(calc(-50% + ' + dx.toFixed(2) + 'px), calc(-50% + ' + dy.toFixed(2) + 'px), 0) rotate(' + liveRot.toFixed(2) + 'deg)';
        });

        if (ctx && !cfg.pureMode && cfg.fx !== 'none') {
          var w = els.fxCanvas.width, h = els.fxCanvas.height;
          ctx.clearRect(0, 0, w, h);
          for (var j = 0; j < particles.length; j++) {
            var pt = particles[j];
            if (cfg.fx === 'rain') {
              pt.y = (pt.y + 0.008 * pt.v) % 1;
              ctx.strokeStyle = 'rgba(220,238,255,0.34)';
              ctx.lineWidth = 1;
              ctx.beginPath();
              ctx.moveTo(pt.x * w, pt.y * h);
              ctx.lineTo(pt.x * w - 2, pt.y * h + 14);
              ctx.stroke();
            } else {
              pt.y = (pt.y - 0.0007 * pt.v + 1) % 1;
              var alpha = 0.25 + 0.45 * (0.5 + 0.5 * Math.sin(t * 2.1 + pt.p));
              ctx.fillStyle = cfg.fx === 'embers'
                ? 'rgba(255, 186, 118,' + alpha.toFixed(2) + ')'
                : 'rgba(255, 252, 240,' + alpha.toFixed(2) + ')';
              ctx.beginPath();
              ctx.arc(pt.x * w + curX * 16, pt.y * h + curY * 16, pt.r, 0, Math.PI * 2);
              ctx.fill();
            }
          }
        }
        requestAnimationFrame(tick);
      }
      requestAnimationFrame(tick);
    })();
  </script>
</body>
</html>`;
}

function drawBackdropFill(ctx: CanvasRenderingContext2D, w: number, h: number, scene: SceneId): void {
  ctx.fillStyle = SCENE_BACKDROP_HEX[scene] ?? '#09101D';
  ctx.fillRect(0, 0, w, h);
  if (scene === 'abyss') {
    const g = ctx.createRadialGradient(w / 2, h * 0.4, 20, w / 2, h * 0.4, Math.max(w, h) * 0.7);
    g.addColorStop(0, 'rgba(56, 114, 214, 0.28)');
    g.addColorStop(1, 'transparent');
    ctx.fillStyle = g;
    ctx.fillRect(0, 0, w, h);
  } else if (scene === 'botanical') {
    const g = ctx.createRadialGradient(w * 0.3, h * 0.25, 20, w * 0.3, h * 0.25, Math.max(w, h) * 0.7);
    g.addColorStop(0, 'rgba(255, 253, 244, 0.72)');
    g.addColorStop(1, 'transparent');
    ctx.fillStyle = g;
    ctx.fillRect(0, 0, w, h);
  }
}

interface LoadedRaster {
  key: LayerKey;
  layer: LayerConfig;
  img: HTMLImageElement;
}

async function loadVisibleRasters(state: CardProjectState): Promise<LoadedRaster[]> {
  const keys: LayerKey[] = ['l1', 'l2', 'l3', 'l4'];
  const out: LoadedRaster[] = [];
  for (const key of keys) {
    const layer = state.layers[key];
    const url = layer.processedUrl ?? layer.sourceUrl;
    if (!layer.visible || !url) continue;
    const img = await loadImageElement(url);
    out.push({ key, layer, img });
  }
  return out;
}

function drawCoverAlignedLayer(
  ctx: CanvasRenderingContext2D,
  item: LoadedRaster,
  targetW: number,
  targetH: number,
  options: { autoCover: boolean; viewBoxW: number; shiftX?: number; shiftY?: number; extraRotDeg?: number }
): void {
  const { layer, img, key } = item;
  const { drawW, drawH } = computeLayerDrawRect(key, targetW, targetH, img.width, img.height);
  const minCoverScale = options.autoCover
    ? Math.max((targetW * OVERSCAN_BLEED) / drawW, (targetH * OVERSCAN_BLEED) / drawH)
    : 0;
  const effectiveScale = Math.max(layer.scale, minCoverScale);
  const scaleRatio = targetW / Math.max(1, options.viewBoxW);

  ctx.save();
  ctx.globalAlpha = layer.opacity;
  ctx.globalCompositeOperation = layer.blend === 'normal' ? 'source-over' : layer.blend;
  ctx.translate(
    targetW / 2 + layer.offsetX * scaleRatio + (options.shiftX ?? 0),
    targetH / 2 + layer.offsetY * scaleRatio + (options.shiftY ?? 0)
  );
  ctx.rotate(((layer.rotation + (options.extraRotDeg ?? 0)) * Math.PI) / 180);
  ctx.scale(effectiveScale, effectiveScale);
  ctx.drawImage(img, -drawW / 2, -drawH / 2, drawW, drawH);
  ctx.restore();
}

export async function renderFullBleedWallpaperCanvas(
  state: CardProjectState,
  width: number,
  height: number,
  options: { forcePureMode?: boolean; autoCover?: boolean } = {}
): Promise<HTMLCanvasElement> {
  const canvas = document.createElement('canvas');
  canvas.width = width;
  canvas.height = height;
  const ctx = canvas.getContext('2d')!;
  ctx.imageSmoothingEnabled = true;
  ctx.imageSmoothingQuality = 'high';
  const pure = options.forcePureMode ?? Boolean(state.craft.pureMode);
  const autoCover = options.autoCover ?? true;

  drawBackdropFill(ctx, width, height, state.scene);
  const rasters = await loadVisibleRasters(state);
  const spec = resolveAspectSpec(state.craft);

  for (const item of rasters) {
    drawCoverAlignedLayer(ctx, item, width, height, { autoCover, viewBoxW: spec.viewBoxW });
    if (item.key === 'l1' && !pure) {
      const behindSvg =
        sanitizeCustomSvg(state.customBehindSvg) ??
        buildTemplateBehindSVG(state.template, state.copy, spec);
      try {
        const behindImg = await svgToImage(behindSvg);
        ctx.drawImage(behindImg, 0, 0, width, height);
      } catch {
        // skip invalid svg
      }
    }
  }

  if (!pure) {
    const frontSvg =
      sanitizeCustomSvg(state.customFrontSvg) ??
      buildTemplateFrontSVG(state.template, state.copy, spec);
    try {
      const frontImg = await svgToImage(frontSvg);
      ctx.drawImage(frontImg, 0, 0, width, height);
    } catch {
      // skip invalid svg
    }
  }

  return canvas;
}

function triggerBlobDownload(blob: Blob, filename: string): void {
  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.download = filename;
  link.href = url;
  link.click();
  window.setTimeout(() => URL.revokeObjectURL(url), 1500);
}

export async function exportFullBleedWallpaperPNG(
  state: CardProjectState,
  target: WallpaperTargetPreset,
  forcePureMode = true
): Promise<void> {
  const dims = resolveWallpaperDimensions(state, target);
  const canvas = await renderFullBleedWallpaperCanvas(state, dims.width, dims.height, {
    forcePureMode,
    autoCover: true,
  });
  const blob = await new Promise<Blob>((resolve, reject) => {
    canvas.toBlob((b) => (b ? resolve(b) : reject(new Error('Canvas encode failed'))), 'image/png');
  });
  triggerBlobDownload(
    blob,
    `ParaPane-${sanitizeExportFileName(state.copy.title)}-Wallpaper-${target}.png`
  );
}

async function canvasToUint8Array(
  canvas: HTMLCanvasElement,
  mimeType: 'image/png' | 'image/jpeg',
  quality?: number
): Promise<Uint8Array> {
  const blob = await new Promise<Blob>((resolve, reject) => {
    canvas.toBlob(
      (b) => (b ? resolve(b) : reject(new Error(`Failed to encode ${mimeType}`))),
      mimeType,
      quality
    );
  });
  const buf = await blob.arrayBuffer();
  return new Uint8Array(buf);
}

export async function exportWallpaperEnginePackage(
  state: CardProjectState,
  target: WallpaperTargetPreset,
  onProgress?: (pct: number) => void
): Promise<void> {
  onProgress?.(8);
  const dims = resolveWallpaperDimensions(state, target);
  const bleedW = Math.round(dims.width * OVERSCAN_BLEED);
  const bleedH = Math.round(dims.height * OVERSCAN_BLEED);
  const rasters = await loadVisibleRasters(state);

  const enc = new TextEncoder();
  const entries: ZipFileEntry[] = [];
  const layerFiles: Partial<Record<LayerKey, string>> = {};

  const spec = resolveAspectSpec(state.craft);
  const scaleRatio = dims.width / Math.max(1, spec.viewBoxW);

  for (let i = 0; i < rasters.length; i++) {
    const item = rasters[i];
    const layerCanvas = document.createElement('canvas');
    layerCanvas.width = bleedW;
    layerCanvas.height = bleedH;
    const lctx = layerCanvas.getContext('2d')!;
    lctx.imageSmoothingEnabled = true;
    lctx.imageSmoothingQuality = 'high';
    const { drawW, drawH } = computeLayerDrawRect(
      item.key,
      dims.width,
      dims.height,
      item.img.width,
      item.img.height
    );
    const minCover = Math.max(bleedW / drawW, bleedH / drawH);
    const effectiveScale = Math.max(item.layer.scale, minCover);

    lctx.translate(
      bleedW / 2 + item.layer.offsetX * scaleRatio,
      bleedH / 2 + item.layer.offsetY * scaleRatio
    );
    lctx.rotate((item.layer.rotation * Math.PI) / 180);
    lctx.scale(effectiveScale, effectiveScale);
    lctx.drawImage(item.img, -drawW / 2, -drawH / 2, drawW, drawH);

    const filePath = `assets/${item.key}.png`;
    layerFiles[item.key] = filePath;
    entries.push({ name: filePath, data: await canvasToUint8Array(layerCanvas, 'image/png') });
    onProgress?.(18 + Math.round(((i + 1) / Math.max(1, rasters.length)) * 52));
  }

  // Generate crisp Wallpaper Engine preview cover (max 960px long edge)
  const previewCanvas = await renderFullBleedWallpaperCanvas(state, dims.width, dims.height, {
    autoCover: true,
  });
  const pScale = Math.min(1, 960 / Math.max(dims.width, dims.height));
  const thumbCanvas = document.createElement('canvas');
  thumbCanvas.width = Math.max(1, Math.round(dims.width * pScale));
  thumbCanvas.height = Math.max(1, Math.round(dims.height * pScale));
  const tctx = thumbCanvas.getContext('2d')!;
  tctx.imageSmoothingEnabled = true;
  tctx.imageSmoothingQuality = 'high';
  tctx.drawImage(previewCanvas, 0, 0, thumbCanvas.width, thumbCanvas.height);
  entries.push({
    name: 'preview.jpg',
    data: await canvasToUint8Array(thumbCanvas, 'image/jpeg', 0.94),
  });
  onProgress?.(82);

  const behindSvg =
    sanitizeCustomSvg(state.customBehindSvg) ??
    buildTemplateBehindSVG(state.template, state.copy, spec);
  const frontSvg =
    sanitizeCustomSvg(state.customFrontSvg) ??
    buildTemplateFrontSVG(state.template, state.copy, spec);

  entries.push({
    name: 'project.json',
    data: enc.encode(JSON.stringify(buildWallpaperEngineProjectJson(state, dims), null, 2)),
  });
  entries.push({
    name: 'index.html',
    data: enc.encode(buildWallpaperEngineHtml(state, layerFiles, { behindSvg, frontSvg })),
  });
  entries.push({
    name: 'README-WallpaperEngine.txt',
    data: enc.encode(buildWallpaperReadme(state.copy.title || 'ParaPane', dims)),
  });

  onProgress?.(94);
  const zipBytes = createZipArchive(entries);
  const zipBlob = new Blob([zipBytes.buffer as ArrayBuffer], { type: 'application/zip' });
  triggerBlobDownload(
    zipBlob,
    `ParaPane-${sanitizeExportFileName(state.copy.title)}-WallpaperEngine-${target}.zip`
  );
  onProgress?.(100);
}

export function selectSupportedVideoMime(): { mimeType: string; ext: 'mp4' | 'webm' } | null {
  if (typeof MediaRecorder === 'undefined' || typeof MediaRecorder.isTypeSupported !== 'function') {
    return null;
  }
  const candidates: { mimeType: string; ext: 'mp4' | 'webm' }[] = [
    { mimeType: 'video/mp4;codecs=avc1.42E01E', ext: 'mp4' },
    { mimeType: 'video/mp4;codecs=h264', ext: 'mp4' },
    { mimeType: 'video/mp4', ext: 'mp4' },
    { mimeType: 'video/webm;codecs=vp9', ext: 'webm' },
    { mimeType: 'video/webm;codecs=vp8', ext: 'webm' },
    { mimeType: 'video/webm', ext: 'webm' },
  ];
  for (const c of candidates) {
    if (MediaRecorder.isTypeSupported(c.mimeType)) return c;
  }
  return null;
}

export async function exportLoopingVideoWallpaper(
  state: CardProjectState,
  target: WallpaperTargetPreset,
  durationSec: 4 | 6 = 4,
  onProgress?: (pct: number) => void,
  signal?: AbortSignal
): Promise<{ mimeType: string; ext: 'mp4' | 'webm' }> {
  if (signal?.aborted) {
    throw new DOMException('Video export cancelled', 'AbortError');
  }
  const chosen = selectSupportedVideoMime();
  if (!chosen) {
    throw new Error('Browser MediaRecorder video encoding is not supported in this environment.');
  }

  const rawDims = resolveWallpaperDimensions(state, target);
  const dims = computeVideoEncodeDimensions(rawDims.width, rawDims.height, 2400);
  const canvas = document.createElement('canvas');
  canvas.width = dims.width;
  canvas.height = dims.height;
  const ctx = canvas.getContext('2d')!;
  ctx.imageSmoothingEnabled = true;
  ctx.imageSmoothingQuality = 'high';

  const rasters = await loadVisibleRasters(state);
  const pure = Boolean(state.craft.pureMode);
  const spec = resolveAspectSpec(state.craft);
  const behindImg = pure
    ? null
    : await svgToImage(
        sanitizeCustomSvg(state.customBehindSvg) ??
          buildTemplateBehindSVG(state.template, state.copy, spec)
      ).catch(() => null);
  const frontImg = pure
    ? null
    : await svgToImage(
        sanitizeCustomSvg(state.customFrontSvg) ??
          buildTemplateFrontSVG(state.template, state.copy, spec)
      ).catch(() => null);

  const fps = 30;
  const totalFrames = durationSec * fps;
  const frameIntervalMs = 1000 / fps;
  const stream = canvas.captureStream(fps);
  const recorder = new MediaRecorder(stream, {
    mimeType: chosen.mimeType,
    videoBitsPerSecond: 14_000_000,
  });

  const chunks: BlobPart[] = [];
  recorder.ondataavailable = (ev) => {
    if (ev.data && ev.data.size > 0) chunks.push(ev.data);
  };

  const stopPromise = new Promise<Blob>((resolve, reject) => {
    recorder.onstop = () => resolve(new Blob(chunks, { type: chosen.mimeType }));
    recorder.onerror = () => reject(new Error('MediaRecorder encoding failed'));
  });

  const FACTORS: Record<LayerKey, number> = { l1: -0.9, l2: -0.42, l3: 0.36, l4: 0.88 };
  const amp = Math.min(dims.width, dims.height) * 0.042;
  const seeds = Array.from({ length: 38 }, (_, i) => ({
    x: ((i * 73) % 100) / 100,
    y: ((i * 41) % 100) / 100,
    r: 1.4 + (i % 3) * 0.9,
    phase: (i * Math.PI) / 6,
  }));

  recorder.start();

  for (let frame = 0; frame < totalFrames; frame++) {
    if (signal?.aborted) {
      recorder.stop();
      await stopPromise.catch(() => null);
      throw new DOMException('Video export cancelled', 'AbortError');
    }
    const p = frame / totalFrames;
    const loop = computeSeamlessLoopTilt(p, state.craft.depth);
    const nx = loop.rotY / 10;
    const ny = loop.rotX / 10;

    drawBackdropFill(ctx, dims.width, dims.height, state.scene);

    for (let idx = 0; idx < rasters.length; idx++) {
      const item = rasters[idx];
      const f = FACTORS[item.key];
      const liveX = state.craft.livingMotion
        ? Math.sin(loop.livingPhaseRad + idx * 1.4) * (item.key === 'l4' ? 4 : 2)
        : 0;
      const liveY = state.craft.livingMotion
        ? Math.cos(loop.livingPhaseRad + idx * 1.4) * (item.key === 'l4' ? 3 : 1.5)
        : 0;
      const extraRot =
        state.craft.livingMotion && item.key === 'l2' ? Math.sin(loop.livingPhaseRad) * 0.45 : 0;

      drawCoverAlignedLayer(ctx, item, dims.width, dims.height, {
        autoCover: true,
        viewBoxW: spec.viewBoxW,
        shiftX: nx * amp * f + liveX,
        shiftY: ny * amp * f + liveY,
        extraRotDeg: extraRot,
      });

      if (item.key === 'l1' && behindImg && !pure) {
        ctx.drawImage(behindImg, 0, 0, dims.width, dims.height);
      }
    }

    if (frontImg && !pure) {
      ctx.drawImage(frontImg, 0, 0, dims.width, dims.height);
    }

    if (!pure && state.craft.fx !== 'none') {
      for (const s of seeds) {
        const py = ((s.y - p * (state.craft.fx === 'rain' ? -2 : 1) + 2) % 1) * dims.height;
        const px = (s.x * dims.width + Math.sin(loop.livingPhaseRad + s.phase) * 14 + nx * 24) % dims.width;
        const alpha = 0.25 + 0.4 * (0.5 + 0.5 * Math.sin(loop.livingPhaseRad * 2 + s.phase));
        ctx.fillStyle =
          state.craft.fx === 'embers'
            ? `rgba(255, 186, 118, ${alpha.toFixed(2)})`
            : `rgba(255, 252, 240, ${alpha.toFixed(2)})`;
        ctx.beginPath();
        ctx.arc(px, py, s.r * (dims.width / 480), 0, Math.PI * 2);
        ctx.fill();
      }
    }

    onProgress?.(Math.min(98, Math.round(((frame + 1) / totalFrames) * 98)));
    await new Promise((r) => window.setTimeout(r, frameIntervalMs));
  }

  recorder.stop();
  const blob = await stopPromise;
  onProgress?.(100);
  triggerBlobDownload(
    blob,
    `ParaPane-${sanitizeExportFileName(state.copy.title)}-4D-LiveWallpaper-${target}.${chosen.ext}`
  );
  return chosen;
}
