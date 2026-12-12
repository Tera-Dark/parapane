import type { CardProjectState, LayerConfig } from '../types/card';
import { resolveAspectSpec } from '../types/card';
import { loadImageElement } from './alphaMatting';
import { computeLayerDrawRect } from './layerLayout';
import {
  buildTemplateBehindSVG,
  buildTemplateFrontSVG,
  sanitizeCustomSvg,
} from './templates';

export function svgToImage(svgStr: string): Promise<HTMLImageElement> {
  return new Promise((resolve, reject) => {
    const blob = new Blob([svgStr], { type: 'image/svg+xml;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const img = new Image();
    img.onload = () => {
      URL.revokeObjectURL(url);
      resolve(img);
    };
    img.onerror = (err) => {
      URL.revokeObjectURL(url);
      reject(err);
    };
    img.src = url;
  });
}

async function drawRasterLayer(
  ctx: CanvasRenderingContext2D,
  layer: LayerConfig,
  W: number,
  H: number,
  viewBoxW: number
): Promise<void> {
  if (!layer.visible || !layer.processedUrl) return;
  const img = await loadImageElement(layer.processedUrl);
  const scaleRatio = W / viewBoxW;

  ctx.save();
  ctx.globalAlpha = layer.opacity;
  ctx.globalCompositeOperation = layer.blend === 'normal' ? 'source-over' : layer.blend;

  if (layer.id === 'l3') {
    ctx.shadowColor = 'rgba(18, 28, 52, 0.26)';
    ctx.shadowBlur = 24 * (scaleRatio / 3);
    ctx.shadowOffsetY = 12 * (scaleRatio / 3);
  }

  const { drawW, drawH } = computeLayerDrawRect(layer.id, W, H, img.width, img.height);

  ctx.translate(W / 2 + layer.offsetX * scaleRatio, H / 2 + layer.offsetY * scaleRatio);
  ctx.rotate((layer.rotation * Math.PI) / 180);
  ctx.scale(layer.scale, layer.scale);
  ctx.drawImage(img, -drawW / 2, -drawH / 2, drawW, drawH);
  ctx.restore();
}

export async function renderCardCanvas(
  state: CardProjectState,
  scaleMultiplier: 1 | 2 | 3 = 2
): Promise<HTMLCanvasElement> {
  const spec = resolveAspectSpec(state.craft);
  const W = Math.round(spec.viewBoxW * scaleMultiplier * 1.5);
  const H = Math.round(spec.viewBoxH * scaleMultiplier * 1.5);
  const scaleRatio = W / spec.viewBoxW;
  const R = state.craft.radius * scaleRatio;

  const canvas = document.createElement('canvas');
  canvas.width = W;
  canvas.height = H;
  const ctx = canvas.getContext('2d')!;
  ctx.imageSmoothingEnabled = true;
  ctx.imageSmoothingQuality = 'high';

  ctx.save();
  ctx.beginPath();
  ctx.roundRect(0, 0, W, H, R);
  ctx.clip();

  // Ultra-clear 3mm optical acrylic base (subtle glass glint only, zero milky fog)
  const slabGrad = ctx.createLinearGradient(0, 0, W, H);
  slabGrad.addColorStop(0, 'rgba(255, 255, 255, 0.06)');
  slabGrad.addColorStop(0.5, 'rgba(255, 255, 255, 0.01)');
  slabGrad.addColorStop(1, 'rgba(218, 234, 252, 0.05)');
  ctx.fillStyle = slabGrad;
  ctx.fillRect(0, 0, W, H);

  const pureMode = Boolean(state.craft.pureMode);

  // L1 Atmosphere Raster + Behind Editorial Template (or custom behind SVG)
  await drawRasterLayer(ctx, state.layers.l1, W, H, spec.viewBoxW);
  if (!pureMode) {
    const behindSvg =
      sanitizeCustomSvg(state.customBehindSvg) ??
      buildTemplateBehindSVG(state.template, state.copy, spec);
    try {
      const behindImg = await svgToImage(behindSvg);
      ctx.drawImage(behindImg, 0, 0, W, H);
    } catch {
      // Ignore malformed custom SVG during rasterization
    }
  }

  // L2 Mid-Back Wave Halo Raster
  await drawRasterLayer(ctx, state.layers.l2, W, H, spec.viewBoxW);

  // L3 Hero Subject Raster
  await drawRasterLayer(ctx, state.layers.l3, W, H, spec.viewBoxW);

  // L4 Foreground Droplets & Sparkles Raster
  await drawRasterLayer(ctx, state.layers.l4, W, H, spec.viewBoxW);

  // L5 Front Editorial Typography & Frame (or custom front SVG)
  if (!pureMode) {
    const frontSvg =
      sanitizeCustomSvg(state.customFrontSvg) ??
      buildTemplateFrontSVG(state.template, state.copy, spec);
    try {
      const frontImg = await svgToImage(frontSvg);
      ctx.drawImage(frontImg, 0, 0, W, H);
    } catch {
      // Ignore malformed custom SVG during rasterization
    }

    // Subtle Optical Specular Sheen
    const sheen = ctx.createLinearGradient(0, 0, W, H);
    if (state.coating === 'gold') {
      sheen.addColorStop(0.25, 'rgba(255, 255, 255, 0)');
      sheen.addColorStop(0.48, 'rgba(246, 214, 140, 0.22)');
      sheen.addColorStop(0.72, 'rgba(255, 255, 255, 0)');
    } else if (state.coating === 'holo' || state.coating === 'prism') {
      sheen.addColorStop(0.2, 'rgba(255, 255, 255, 0)');
      sheen.addColorStop(0.44, 'rgba(130, 224, 255, 0.18)');
      sheen.addColorStop(0.56, 'rgba(222, 174, 255, 0.16)');
      sheen.addColorStop(0.78, 'rgba(255, 255, 255, 0)');
    } else {
      sheen.addColorStop(0.32, 'rgba(255, 255, 255, 0)');
      sheen.addColorStop(0.5, 'rgba(255, 255, 255, 0.22)');
      sheen.addColorStop(0.68, 'rgba(255, 255, 255, 0)');
    }
    ctx.fillStyle = sheen;
    ctx.fillRect(0, 0, W, H);
  }

  // Specular Acrylic Bevel Rim
  ctx.strokeStyle = 'rgba(255, 255, 255, 0.82)';
  ctx.lineWidth = state.craft.borderThick * scaleRatio;
  ctx.beginPath();
  ctx.roundRect(2, 2, W - 4, H - 4, R);
  ctx.stroke();

  // Optional Top Keychain Punch Hole
  if (state.craft.hole) {
    const holeY = 21 * scaleRatio;
    const holeR = 7.5 * scaleRatio;
    ctx.globalCompositeOperation = 'destination-out';
    ctx.beginPath();
    ctx.arc(W / 2, holeY, holeR, 0, Math.PI * 2);
    ctx.fill();
    ctx.globalCompositeOperation = 'source-over';
    ctx.strokeStyle =
      state.craft.grommet === 'gold' ? 'rgba(242, 206, 128, 0.95)' : 'rgba(235, 240, 248, 0.95)';
    ctx.lineWidth = 2 * scaleRatio;
    ctx.stroke();
  }

  ctx.restore();
  return canvas;
}

export async function exportTransparentPNG(
  state: CardProjectState,
  scaleMultiplier: 1 | 2 | 3 = 2
): Promise<void> {
  const cardCanvas = await renderCardCanvas(state, scaleMultiplier);
  downloadCanvas(
    cardCanvas,
    `ParaPane-${sanitizeExportFileName(state.copy.title)}-transparent-${scaleMultiplier}x.png`
  );
}

export async function renderShareCardCanvas(
  state: CardProjectState,
  scaleMultiplier: 1 | 2 | 3 = 2
): Promise<HTMLCanvasElement> {
  const cardCanvas = await renderCardCanvas(state, scaleMultiplier);
  const { outW, outH, padX, padY } = computeShareCanvasLayout(cardCanvas.width, cardCanvas.height);

  const canvas = document.createElement('canvas');
  canvas.width = outW;
  canvas.height = outH;
  const ctx = canvas.getContext('2d')!;
  ctx.imageSmoothingEnabled = true;
  ctx.imageSmoothingQuality = 'high';

  const isDark = state.scene === 'abyss';
  const bgGrad = ctx.createLinearGradient(0, 0, outW, outH);
  if (isDark) {
    bgGrad.addColorStop(0, '#0E1626');
    bgGrad.addColorStop(1, '#09101D');
  } else {
    bgGrad.addColorStop(0, '#F8FAFC');
    bgGrad.addColorStop(1, '#EBEEF5');
  }
  ctx.fillStyle = bgGrad;
  ctx.fillRect(0, 0, outW, outH);

  // Subtle ambient rim shadow + elevation shadow
  ctx.save();
  ctx.shadowColor = isDark ? 'rgba(0, 0, 0, 0.72)' : 'rgba(15, 23, 42, 0.18)';
  ctx.shadowBlur = Math.round(cardCanvas.width * 0.08);
  ctx.shadowOffsetY = Math.round(cardCanvas.width * 0.032);
  ctx.drawImage(cardCanvas, padX, padY);
  ctx.restore();

  return canvas;
}

export async function exportShareCardPNG(
  state: CardProjectState,
  scaleMultiplier: 1 | 2 | 3 = 2
): Promise<void> {
  const shareCanvas = await renderShareCardCanvas(state, scaleMultiplier);
  downloadCanvas(
    shareCanvas,
    `ParaPane-${sanitizeExportFileName(state.copy.title)}-share-${scaleMultiplier}x.png`
  );
}

export async function copyCardPNGToClipboard(
  state: CardProjectState,
  scaleMultiplier: 1 | 2 | 3 = 2,
  mode: 'share' | 'transparent' = 'share'
): Promise<'copied' | 'downloaded'> {
  const canvas =
    mode === 'transparent'
      ? await renderCardCanvas(state, scaleMultiplier)
      : await renderShareCardCanvas(state, scaleMultiplier);

  const blob = await new Promise<Blob | null>((resolve) => canvas.toBlob(resolve, 'image/png'));
  if (
    blob &&
    typeof navigator !== 'undefined' &&
    navigator.clipboard &&
    typeof navigator.clipboard.write === 'function' &&
    typeof ClipboardItem !== 'undefined'
  ) {
    try {
      await navigator.clipboard.write([new ClipboardItem({ 'image/png': blob })]);
      return 'copied';
    } catch {
      // Fallback to direct download if clipboard permission is denied
    }
  }

  downloadCanvas(
    canvas,
    `ParaPane-${sanitizeExportFileName(state.copy.title)}-${mode}-${scaleMultiplier}x.png`
  );
  return 'downloaded';
}

export async function exportIndividualLayersPNG(state: CardProjectState): Promise<number> {
  const keys = ['l1', 'l2', 'l3', 'l4'] as const;
  const baseName = sanitizeExportFileName(state.copy.title);
  let exported = 0;

  for (const key of keys) {
    const layer = state.layers[key];
    if (!layer.visible || !layer.processedUrl) continue;
    const img = await loadImageElement(layer.processedUrl);
    const w = img.naturalWidth || img.width || 1;
    const h = img.naturalHeight || img.height || 1;

    const canvas = document.createElement('canvas');
    canvas.width = w;
    canvas.height = h;
    const ctx = canvas.getContext('2d')!;
    ctx.drawImage(img, 0, 0, w, h);

    if (exported > 0) {
      await new Promise<void>((resolve) => window.setTimeout(resolve, 120));
    }
    downloadCanvas(canvas, `ParaPane-${baseName}-${key.toUpperCase()}.png`);
    exported++;
  }

  return exported;
}

/**
 * Exports a UV Acrylic Print-Ready Die-Cut Sheet with 3mm Bleed, Crop Marks,
 * and Magenta Laser Cutline (#FF00AA) + Punch Hole Vector Guide.
 */
export async function renderCardThumbnail(state: CardProjectState): Promise<string | null> {
  try {
    const full = await renderCardCanvas(state, 1);
    const maxW = 240;
    const scale = Math.min(1, maxW / full.width);
    const thumb = document.createElement('canvas');
    thumb.width = Math.max(1, Math.round(full.width * scale));
    thumb.height = Math.max(1, Math.round(full.height * scale));
    const ctx = thumb.getContext('2d');
    if (!ctx) return null;
    ctx.fillStyle = state.scene === 'abyss' ? '#0C162A' : '#F3F5F8';
    ctx.fillRect(0, 0, thumb.width, thumb.height);
    ctx.drawImage(full, 0, 0, thumb.width, thumb.height);
    return thumb.toDataURL('image/webp', 0.84);
  } catch {
    return state.layers.l3.processedUrl ?? state.layers.l3.sourceUrl ?? null;
  }
}

export async function exportPrintDieCutPNG(
  state: CardProjectState,
  scaleMultiplier: 1 | 2 | 3 = 2
): Promise<void> {
  const cardCanvas = await renderCardCanvas(state, scaleMultiplier);
  const spec = resolveAspectSpec(state.craft);
  const pad = Math.round(cardCanvas.width * 0.085);
  const outW = cardCanvas.width + pad * 2;
  const outH = cardCanvas.height + pad * 2;

  const canvas = document.createElement('canvas');
  canvas.width = outW;
  canvas.height = outH;
  const ctx = canvas.getContext('2d')!;
  ctx.imageSmoothingEnabled = true;
  ctx.imageSmoothingQuality = 'high';

  // White print proof backdrop
  ctx.fillStyle = '#FFFFFF';
  ctx.fillRect(0, 0, outW, outH);

  // Draw card centered
  ctx.drawImage(cardCanvas, pad, pad);

  const scaleRatio = cardCanvas.width / spec.viewBoxW;
  const R = state.craft.radius * scaleRatio;

  // Magenta Laser Die-Cut Path (#EC008C)
  ctx.save();
  ctx.strokeStyle = '#EC008C';
  ctx.lineWidth = Math.max(2, scaleMultiplier);
  ctx.setLineDash([12, 6]);
  ctx.beginPath();
  ctx.roundRect(pad, pad, cardCanvas.width, cardCanvas.height, R);
  ctx.stroke();

  if (state.craft.hole) {
    const holeY = pad + 21 * scaleRatio;
    const holeR = 7.5 * scaleRatio;
    ctx.beginPath();
    ctx.arc(outW / 2, holeY, holeR, 0, Math.PI * 2);
    ctx.stroke();
  }

  // Corner Registration Marks
  ctx.setLineDash([]);
  ctx.strokeStyle = '#1E293B';
  ctx.lineWidth = 1.5;
  const m = Math.round(pad * 0.45);
  const corners = [
    [pad, pad, -1, -1],
    [pad + cardCanvas.width, pad, 1, -1],
    [pad, pad + cardCanvas.height, -1, 1],
    [pad + cardCanvas.width, pad + cardCanvas.height, 1, 1],
  ];
  for (const [cx, cy, dx, dy] of corners) {
    ctx.beginPath();
    ctx.moveTo(cx + dx * 6, cy);
    ctx.lineTo(cx + dx * m, cy);
    ctx.moveTo(cx, cy + dy * 6);
    ctx.lineTo(cx, cy + dy * m);
    ctx.stroke();
  }

  // Subtle Print Spec Footer
  ctx.fillStyle = '#475569';
  ctx.font = `${Math.round(11 * scaleMultiplier)}px "JetBrains Mono", monospace`;
  ctx.fillText(
    `PARAPANE DIE-CUT PROOF · ${spec.mmLabel} · RADIUS ${state.craft.radius}PX · CUTLINE #EC008C`,
    pad,
    outH - Math.round(pad * 0.34)
  );
  ctx.restore();

  downloadCanvas(
    canvas,
    `ParaPane-${sanitizeExportFileName(state.copy.title)}-diecut-${scaleMultiplier}x.png`
  );
}

/**
 * Generates a millimeter-exact vector laser die-cut SVG (#EC008C) with optional punch hole
 * and corner registration marks for UV acrylic print production.
 */
export function buildDieCutVectorSVG(state: CardProjectState): string {
  const spec = resolveAspectSpec(state.craft);
  const wMm =
    state.craft.aspectRatio === 'custom'
      ? state.craft.customWidthMm ?? 70
      : Number(spec.widthRatio === 64 && spec.heightRatio === 100 ? 64 : ((spec.viewBoxW / 320) * 64).toFixed(1));
  const hMm = Number(((wMm * spec.heightRatio) / spec.widthRatio).toFixed(1));
  const bleedMm = 3;
  const totalW = Number((wMm + bleedMm * 2).toFixed(2));
  const totalH = Number((hMm + bleedMm * 2).toFixed(2));
  const rx = Number(((state.craft.radius / Math.max(1, spec.viewBoxW)) * wMm).toFixed(2));
  const holeR = Number(((7.5 / Math.max(1, spec.viewBoxW)) * wMm).toFixed(2));
  const holeY = Number((bleedMm + (21 / Math.max(1, spec.viewBoxW)) * wMm).toFixed(2));

  const holeCircle = state.craft.hole
    ? `<circle cx="${(totalW / 2).toFixed(2)}" cy="${holeY}" r="${holeR}" fill="none" stroke="#EC008C" stroke-width="0.25" stroke-dasharray="1.2 0.8" />`
    : '';

  return `<svg xmlns="http://www.w3.org/2000/svg" width="${totalW}mm" height="${totalH}mm" viewBox="0 0 ${totalW} ${totalH}">
  <title>${sanitizeExportFileName(state.copy.title)} Die-Cut (${spec.mmLabel})</title>
  <rect x="0.15" y="0.15" width="${(totalW - 0.3).toFixed(2)}" height="${(totalH - 0.3).toFixed(2)}" fill="none" stroke="#94A3B8" stroke-width="0.15" stroke-dasharray="1.5 1.5" />
  <rect x="${bleedMm}" y="${bleedMm}" width="${wMm}" height="${hMm}" rx="${rx}" fill="none" stroke="#EC008C" stroke-width="0.3" />
  ${holeCircle}
</svg>`;
}

export function exportDieCutVectorSVG(state: CardProjectState): void {
  const svg = buildDieCutVectorSVG(state);
  const blob = new Blob([svg], { type: 'image/svg+xml;charset=utf-8' });
  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.download = `ParaPane-${sanitizeExportFileName(state.copy.title)}-diecut.svg`;
  link.href = url;
  link.click();
  window.setTimeout(() => URL.revokeObjectURL(url), 1500);
}

export async function exportGalleryScenePNG(
  state: CardProjectState,
  scaleMultiplier: 1 | 2 | 3 = 2
): Promise<void> {
  const cardCanvas = await renderCardCanvas(state, scaleMultiplier);
  const outW = Math.round(cardCanvas.width * 1.48);
  const outH = Math.round(cardCanvas.height * 1.32);

  const canvas = document.createElement('canvas');
  canvas.width = outW;
  canvas.height = outH;
  const ctx = canvas.getContext('2d')!;
  ctx.imageSmoothingEnabled = true;
  ctx.imageSmoothingQuality = 'high';

  const sc = state.scene;
  if (sc === 'blinds') {
    ctx.fillStyle = '#EFEAE1';
    ctx.fillRect(0, 0, outW, outH);
    ctx.save();
    ctx.rotate((-26 * Math.PI) / 180);
    ctx.fillStyle = 'rgba(54, 43, 33, 0.13)';
    for (let y = -outH; y < outH * 2; y += Math.round(outH * 0.075)) {
      ctx.fillRect(-outW, y, outW * 3, Math.round(outH * 0.028));
    }
    ctx.restore();
  } else if (sc === 'abyss') {
    ctx.fillStyle = '#09101D';
    ctx.fillRect(0, 0, outW, outH);
    const g = ctx.createRadialGradient(outW / 2, outH * 0.36, 40, outW / 2, outH * 0.36, outW * 0.56);
    g.addColorStop(0, 'rgba(56, 114, 214, 0.3)');
    g.addColorStop(1, 'transparent');
    ctx.fillStyle = g;
    ctx.fillRect(0, 0, outW, outH);
  } else if (sc === 'lighttable') {
    ctx.fillStyle = '#F6F7F9';
    ctx.fillRect(0, 0, outW, outH);
  } else if (sc === 'botanical') {
    ctx.fillStyle = '#E9ECE6';
    ctx.fillRect(0, 0, outW, outH);
    const g = ctx.createRadialGradient(outW * 0.3, outH * 0.2, 20, outW * 0.3, outH * 0.2, outW * 0.65);
    g.addColorStop(0, 'rgba(255, 254, 248, 0.78)');
    g.addColorStop(1, 'transparent');
    ctx.fillStyle = g;
    ctx.fillRect(0, 0, outW, outH);
  } else {
    ctx.fillStyle = '#DFDDD8';
    ctx.fillRect(0, 0, outW, outH);
  }

  ctx.save();
  ctx.shadowColor = sc === 'abyss' ? 'rgba(0, 0, 0, 0.74)' : 'rgba(20, 26, 40, 0.26)';
  ctx.shadowBlur = Math.round(cardCanvas.width * 0.075);
  ctx.shadowOffsetY = Math.round(cardCanvas.width * 0.038);
  ctx.drawImage(cardCanvas, (outW - cardCanvas.width) / 2, (outH - cardCanvas.height) / 2);
  ctx.restore();

  downloadCanvas(
    canvas,
    `ParaPane-${sanitizeExportFileName(state.copy.title)}-gallery-${scaleMultiplier}x.png`
  );
}

export function computeShareCanvasLayout(
  cardW: number,
  cardH: number
): { outW: number; outH: number; padX: number; padY: number } {
  const padX = Math.round(cardW * 0.12);
  const padY = Math.round(cardH * 0.09);
  return {
    outW: cardW + padX * 2,
    outH: cardH + padY * 2,
    padX,
    padY,
  };
}

export function sanitizeExportFileName(str: string): string {
  const cleaned = (str || 'card').trim().replace(/[^\w\u4e00-\u9fa5-]+/g, '-');
  return cleaned || 'card';
}

function downloadCanvas(canvas: HTMLCanvasElement, filename: string): void {
  const link = document.createElement('a');
  link.download = filename;
  link.href = canvas.toDataURL('image/png');
  link.click();
}
