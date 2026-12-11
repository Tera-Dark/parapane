export interface TiltTarget {
  rotX: number;
  rotY: number;
  pointerX: number;
  pointerY: number;
}

export interface LayerDepths {
  l1: number;
  l2: number;
  l3: number;
  l4: number;
  l5: number;
}

export interface LayerXYOffset {
  x: number;
  y: number;
}

export interface LayerParallaxXY {
  l1: LayerXYOffset;
  l2: LayerXYOffset;
  l3: LayerXYOffset;
  l4: LayerXYOffset;
  l5: LayerXYOffset;
}

export function clamp(value: number, min: number, max: number): number {
  return Math.max(min, Math.min(max, value));
}

/**
 * Computes target tilt angles (±22deg tactile range) and normalized optical specular
 * coordinates (0..100%) from pointer coordinates relative to card center.
 */
export function computePointerTilt(
  clientX: number,
  clientY: number,
  rect: { left: number; top: number; width: number; height: number },
  exploded: boolean,
  hasFocusedLayer = false
): TiltTarget {
  const cx = rect.left + rect.width / 2;
  const cy = rect.top + rect.height / 2;
  const safeW = Math.max(1, rect.width * 0.68);
  const safeH = Math.max(1, rect.height * 0.68);

  const dx = clamp((clientX - cx) / safeW, -1, 1);
  const dy = clamp((clientY - cy) / safeH, -1, 1);

  if (exploded) {
    const baseY = hasFocusedLayer ? -14 : -30;
    const baseX = hasFocusedLayer ? 7 : 14;
    return {
      rotY: baseY + dx * 14,
      rotX: baseX - dy * 11,
      pointerX: ((dx + 1) / 2) * 100,
      pointerY: ((dy + 1) / 2) * 100,
    };
  }

  return {
    rotY: dx * 22 || 0,
    rotX: -dy * 22 || 0,
    pointerX: ((dx + 1) / 2) * 100,
    pointerY: ((dy + 1) / 2) * 100,
  };
}

/**
 * Computes lively figure-8 ambient orbit tilt so naked-eye 3D parallax is immediately vivid hands-free.
 */
export function computeIdleTilt(
  elapsedSeconds: number,
  exploded: boolean,
  hasFocusedLayer = false
): TiltTarget {
  if (exploded) {
    const baseY = hasFocusedLayer ? -14 : -30;
    const baseX = hasFocusedLayer ? 7 : 14;
    return {
      rotY: baseY + Math.sin(elapsedSeconds * 0.75) * 3.5,
      rotX: baseX + Math.cos(elapsedSeconds * 0.6) * 2.5,
      pointerX: 50 + Math.sin(elapsedSeconds * 0.75) * 20,
      pointerY: 50 + Math.cos(elapsedSeconds * 0.6) * 20,
    };
  }

  return {
    rotY: Math.sin(elapsedSeconds * 1.05) * 10.5,
    rotX: Math.cos(elapsedSeconds * 0.78) * 6.8,
    pointerX: 50 + Math.sin(elapsedSeconds * 1.05) * 34,
    pointerY: 50 + Math.cos(elapsedSeconds * 0.78) * 30,
  };
}

/**
 * Smooth exponential damping step toward target value.
 */
export function dampAngle(current: number, target: number, ease = 0.1): number {
  return current + (target - current) * clamp(ease, 0.01, 1);
}

/**
 * Calculates physical Z-depth translation (in px) for 5 depth planes.
 * - Normal 4D Acrylic Card Mode: sleek 3mm optical cast-acrylic sandwich
 *   (L1 -12px -> L2 -4px -> L3 +4px -> L4 +10px -> L5 +14px, 26px total internal span)
 *   so tilting keeps the slab razor-sleek and crystal clear with zero detached double-frame haze,
 *   while calibrated XY counter-parallax delivers lively internal 3D depth.
 * - 3D Exploded Inspection Mode: fans all 5 acrylic sheets in clean monotonic Z order
 *   (L1 -> L5) so every sheet & callout pill separates without overlap.
 */
export function computeLayerZDepths(
  depthMultiplier: number,
  exploded: boolean,
  offsets: { l1?: number; l2?: number; l3?: number; l4?: number } = {}
): LayerDepths {
  if (exploded) {
    const m = Math.max(depthMultiplier, 1.15);
    return {
      l1: Number(((-108 + (offsets.l1 ?? 0) * 1.6) * m).toFixed(1)),
      l2: Number(((-52 + (offsets.l2 ?? 0) * 1.6) * m).toFixed(1)),
      l3: Number(((6 + (offsets.l3 ?? 0) * 1.6) * m).toFixed(1)),
      l4: Number(((64 + (offsets.l4 ?? 0) * 1.6) * m).toFixed(1)),
      l5: Number((122 * m).toFixed(1)),
    };
  }

  // Clamp physical Z-thickness gently so even high parallax settings stay sleek like 3mm acrylic
  const zScale = clamp(depthMultiplier, 0, 1.5);
  return {
    l1: Number(((-12 + (offsets.l1 ?? 0) * 0.45) * zScale).toFixed(1)),
    l2: Number(((-4 + (offsets.l2 ?? 0) * 0.45) * zScale).toFixed(1)),
    l3: Number(((4 + (offsets.l3 ?? 0) * 0.45) * zScale).toFixed(1)),
    l4: Number(((10 + (offsets.l4 ?? 0) * 0.45) * zScale).toFixed(1)),
    l5: Number((14 * zScale).toFixed(1)),
  };
}

/**
 * Atropos-inspired active XY counter-parallax shift (in px) per layer.
 * Tilting the card right shifts rear planes left and forward planes right inside
 * the sleek 3mm transparent showcase window, creating vivid internal depth-of-field.
 */
export function computeLayerParallaxXY(
  rotX: number,
  rotY: number,
  depthMultiplier: number,
  exploded: boolean
): LayerParallaxXY {
  const scale = exploded ? 0.08 * depthMultiplier : depthMultiplier;
  const px = (factor: number): LayerXYOffset => ({
    x: Number((rotY * factor * scale).toFixed(2)),
    y: Number((-rotX * factor * scale).toFixed(2)),
  });

  return {
    l1: px(-0.92),
    l2: px(-0.4),
    l3: px(0.34),
    l4: px(0.86),
    l5: px(0.1),
  };
}

/**
 * Calculates cast shadow offset opposite to current card rotation.
 */
export function computeCastShadowOffset(rotX: number, rotY: number): { x: number; y: number } {
  return {
    x: Number((-rotY * 1.55).toFixed(1)),
    y: Number((rotX * 1.55 + 24).toFixed(1)),
  };
}

/**
 * Calculates dynamic drop-shadow offset for the floating L3 hero character onto L1/L2 behind it.
 */
export function computeHeroFloatShadow(rotX: number, rotY: number): { x: number; y: number } {
  return {
    x: Number((-rotY * 0.72).toFixed(1)),
    y: Number((rotX * 0.72 + 12).toFixed(1)),
  };
}

export interface LayerMotionPose {
  bobX: number;
  bobY: number;
  rotDeg: number;
}

export interface LayerLivingMotion {
  l2: LayerMotionPose;
  l3: LayerMotionPose;
  l4: LayerMotionPose;
}

/**
 * Inspired by banana3-25d-parallax's independent living micro-motion per depth plane:
 * gently animates rear water ribbons (L2), hero breathing float (L3), and foreground
 * pop-out charms/whales (L4) at distinct harmonic frequencies with zero morphing.
 */
export function computeLivingMotionOffset(
  elapsedSeconds: number,
  enabled: boolean,
  exploded: boolean
): LayerLivingMotion {
  if (!enabled || exploded) {
    return {
      l2: { bobX: 0, bobY: 0, rotDeg: 0 },
      l3: { bobX: 0, bobY: 0, rotDeg: 0 },
      l4: { bobX: 0, bobY: 0, rotDeg: 0 },
    };
  }

  return {
    l2: {
      bobX: Number((Math.sin(elapsedSeconds * 1.05) * 2.2).toFixed(2)),
      bobY: Number((Math.sin(elapsedSeconds * 1.45) * 4.2).toFixed(2)),
      rotDeg: Number((Math.sin(elapsedSeconds * 1.1) * 1.25).toFixed(2)),
    },
    l3: {
      bobX: 0,
      bobY: Number((Math.sin(elapsedSeconds * 1.25 + 0.9) * 2.8).toFixed(2)),
      rotDeg: Number((Math.sin(elapsedSeconds * 0.92 + 0.4) * 0.55).toFixed(2)),
    },
    l4: {
      bobX: Number((Math.cos(elapsedSeconds * 1.35 + 1.2) * 2.4).toFixed(2)),
      bobY: Number((Math.sin(elapsedSeconds * 1.85 + 2.1) * 5.6).toFixed(2)),
      rotDeg: Number((Math.sin(elapsedSeconds * 1.4 + 0.6) * 1.55).toFixed(2)),
    },
  };
}
