import type { LayerKey } from '../types/card';

export interface LayerLayoutSpec {
  boxRatio: number;
  fitMode: 'contain' | 'cover';
  stageSizeClass: string;
}

/**
 * Single source of truth for layer framing geometry shared by the live
 * 3D AcrylicCardStage, the Multi-Style Showcase, and the Canvas2D exporter.
 */
export const LAYER_LAYOUT_SPEC: Record<LayerKey, LayerLayoutSpec> = {
  l1: {
    boxRatio: 1.0,
    fitMode: 'contain',
    stageSizeClass: 'w-full h-full object-contain',
  },
  l2: {
    boxRatio: 0.94,
    fitMode: 'contain',
    stageSizeClass: 'w-[94%] h-[94%] object-contain',
  },
  l3: {
    boxRatio: 0.88,
    fitMode: 'contain',
    stageSizeClass: 'w-[88%] h-[88%] object-contain',
  },
  l4: {
    boxRatio: 1.0,
    fitMode: 'contain',
    stageSizeClass: 'w-full h-full object-contain',
  },
};

/**
 * Computes exact draw dimensions inside a target canvas so exported PNGs match
 * the live stage CSS object-fit proportions 1:1.
 */
export function computeLayerDrawRect(
  layerId: LayerKey,
  canvasW: number,
  canvasH: number,
  imgW: number,
  imgH: number
): { drawW: number; drawH: number } {
  const spec = LAYER_LAYOUT_SPEC[layerId];
  const boxW = Math.max(1, canvasW * spec.boxRatio);
  const boxH = Math.max(1, canvasH * spec.boxRatio);
  const safeImgW = Math.max(1, imgW);
  const safeImgH = Math.max(1, imgH);
  const imgAspect = safeImgW / safeImgH;
  const boxAspect = boxW / boxH;

  if (spec.fitMode === 'cover') {
    return imgAspect > boxAspect
      ? { drawW: boxH * imgAspect, drawH: boxH }
      : { drawW: boxW, drawH: boxW / imgAspect };
  }

  return imgAspect > boxAspect
    ? { drawW: boxW, drawH: boxW / imgAspect }
    : { drawW: boxH * imgAspect, drawH: boxH };
}

/**
 * Computes the layer scale required for a contain-drawn raster inside LAYER_LAYOUT_SPEC
 * to fully cover `canvasW × canvasH` with parallax bleed (`overscan`), clamped to [0.2, 2.5].
 */
export function computeWallpaperCoverScale(
  layerId: LayerKey,
  canvasW: number,
  canvasH: number,
  imgW: number,
  imgH: number,
  overscan = 1.12
): number {
  const { drawW, drawH } = computeLayerDrawRect(layerId, canvasW, canvasH, imgW, imgH);
  const safeOverscan = Math.max(1, overscan);
  const needed = Math.max(
    (Math.max(1, canvasW) * safeOverscan) / Math.max(1, drawW),
    (Math.max(1, canvasH) * safeOverscan) / Math.max(1, drawH)
  );
  const clamped = Math.max(0.2, Math.min(2.5, needed));
  return Math.round(clamped * 100) / 100;
}
