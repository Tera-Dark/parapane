import type { AlphaMode } from '../types/card';

export interface MattingOptions {
  mode: AlphaMode;
  tolerance: number;
  feather: boolean;
  edgeChoke?: number;
}

/**
 * Pure pixel-buffer smart alpha matting engine.
 * - `flood-fill`: Samples 4 corners to infer backdrop color, runs border-seeded BFS
 *   flood-fill (preserving interior white clothing/highlights 100% opaque), then
 *   applies optional 1.5px anti-aliased edge feathering + color spill defringing.
 * - `luminance`: Extracts optical translucency from white-paper watercolor / sparkle layers.
 * - `none`: Returns pixel buffer unmodified.
 */
export function applyAlphaMattingToPixels(
  source: Uint8ClampedArray,
  width: number,
  height: number,
  options: MattingOptions
): Uint8ClampedArray {
  const data = new Uint8ClampedArray(source);
  if (width <= 0 || height <= 0 || options.mode === 'none') {
    return data;
  }

  if (options.mode === 'flood-fill') {
    const cornerIndices = [
      0,
      (width - 1) * 4,
      (height - 1) * width * 4,
      ((height - 1) * width + (width - 1)) * 4,
    ];

    // If image already has transparent corners, keep original alpha intact.
    const transparentCorners = cornerIndices.filter((idx) => data[idx + 3] < 20).length;
    if (transparentCorners >= 3) {
      return data;
    }

    let bgR = 0;
    let bgG = 0;
    let bgB = 0;
    for (const idx of cornerIndices) {
      bgR += data[idx];
      bgG += data[idx + 1];
      bgB += data[idx + 2];
    }
    bgR /= 4;
    bgG /= 4;
    bgB /= 4;

    const total = width * height;
    const visited = new Uint8Array(total);
    const mask = new Uint8Array(total);
    const queue = new Int32Array(total);
    let head = 0;
    let tail = 0;

    const tol = Math.max(4, options.tolerance) * 2.15;
    const tolSq = tol * tol;

    const isBackground = (pxIdx: number): boolean => {
      const i = pxIdx * 4;
      if (data[i + 3] < 20) return true;
      const dr = data[i] - bgR;
      const dg = data[i + 1] - bgG;
      const db = data[i + 2] - bgB;
      return dr * dr + dg * dg + db * db <= tolSq;
    };

    // Seed all 4 edges
    for (let x = 0; x < width; x++) {
      const top = x;
      const bot = (height - 1) * width + x;
      if (!visited[top] && isBackground(top)) {
        visited[top] = 1;
        queue[tail++] = top;
      }
      if (!visited[bot] && isBackground(bot)) {
        visited[bot] = 1;
        queue[tail++] = bot;
      }
    }
    for (let y = 0; y < height; y++) {
      const left = y * width;
      const right = y * width + (width - 1);
      if (!visited[left] && isBackground(left)) {
        visited[left] = 1;
        queue[tail++] = left;
      }
      if (!visited[right] && isBackground(right)) {
        visited[right] = 1;
        queue[tail++] = right;
      }
    }

    while (head < tail) {
      const curr = queue[head++];
      mask[curr] = 1;
      data[curr * 4 + 3] = 0;
      const cx = curr % width;
      const cy = (curr - cx) / width;

      if (cx > 0) {
        const n = curr - 1;
        if (!visited[n] && isBackground(n)) {
          visited[n] = 1;
          queue[tail++] = n;
        }
      }
      if (cx < width - 1) {
        const n = curr + 1;
        if (!visited[n] && isBackground(n)) {
          visited[n] = 1;
          queue[tail++] = n;
        }
      }
      if (cy > 0) {
        const n = curr - width;
        if (!visited[n] && isBackground(n)) {
          visited[n] = 1;
          queue[tail++] = n;
        }
      }
      if (cy < height - 1) {
        const n = curr + width;
        if (!visited[n] && isBackground(n)) {
          visited[n] = 1;
          queue[tail++] = n;
        }
      }
    }

    // Optional inward edge choke (0..2px) to strip stubborn background halos
    const chokePasses = Math.max(0, Math.min(2, Math.round(options.edgeChoke ?? 0)));
    if (chokePasses > 0 && width > 2 && height > 2) {
      let currentMask = mask;
      for (let pass = 0; pass < chokePasses; pass++) {
        const nextMask = new Uint8Array(currentMask);
        for (let y = 1; y < height - 1; y++) {
          for (let x = 1; x < width - 1; x++) {
            const idx = y * width + x;
            if (currentMask[idx] === 0) {
              const touchesBg =
                currentMask[idx - 1] ||
                currentMask[idx + 1] ||
                currentMask[idx - width] ||
                currentMask[idx + width];
              if (touchesBg) {
                nextMask[idx] = 1;
                data[idx * 4 + 3] = 0;
              }
            }
          }
        }
        currentMask = nextMask;
      }
      mask.set(currentMask);
    }

    // 1.5px Anti-aliased edge feathering + gentle halo defringing
    if (options.feather && width > 2 && height > 2) {
      for (let y = 1; y < height - 1; y++) {
        for (let x = 1; x < width - 1; x++) {
          const idx = y * width + x;
          if (mask[idx] === 0) {
            const bgNeighbors =
              mask[idx - 1] +
              mask[idx + 1] +
              mask[idx - width] +
              mask[idx + width] +
              mask[idx - width - 1] +
              mask[idx - width + 1] +
              mask[idx + width - 1] +
              mask[idx + width + 1];

            if (bgNeighbors > 0) {
              const i = idx * 4;
              const factor = Math.max(0.28, 1 - bgNeighbors * 0.105);
              data[i + 3] = Math.round(data[i + 3] * factor);
            }
          }
        }
      }
    }

    return data;
  }

  // Optical Luminance Extraction (L1 watercolor mists & L3 sparkles)
  const threshold = Math.max(120, Math.min(250, 255 - options.tolerance * 1.45));
  for (let i = 0; i < data.length; i += 4) {
    const r = data[i];
    const g = data[i + 1];
    const b = data[i + 2];
    const a = data[i + 3];
    if (a < 10) continue;

    const luma = 0.299 * r + 0.587 * g + 0.114 * b;
    const chroma = Math.max(r, g, b) - Math.min(r, g, b);

    if (luma >= 249 && chroma < 14) {
      data[i + 3] = 0;
    } else if (luma > threshold && chroma < 38) {
      const t = (luma - threshold) / Math.max(1, 249 - threshold);
      data[i + 3] = Math.round(a * Math.max(0, 1 - Math.pow(Math.min(1, t), 0.72)));
    } else if (luma > 235 && chroma < 18) {
      data[i + 3] = Math.round(a * 0.35);
    }
  }

  return data;
}

/**
 * Browser Canvas wrapper around pure pixel matting engine.
 */
export async function processImageWithMatting(
  sourceUrl: string,
  options: MattingOptions,
  maxDim = 1100
): Promise<string> {
  if (options.mode === 'none') {
    return sourceUrl;
  }

  const img = await loadImageElement(sourceUrl);
  const ratio = Math.min(1, maxDim / Math.max(img.width, img.height));
  const w = Math.max(1, Math.round(img.width * ratio));
  const h = Math.max(1, Math.round(img.height * ratio));

  const canvas = document.createElement('canvas');
  canvas.width = w;
  canvas.height = h;
  const ctx = canvas.getContext('2d', { willReadFrequently: true });
  if (!ctx) return sourceUrl;

  ctx.drawImage(img, 0, 0, w, h);
  const imgData = ctx.getImageData(0, 0, w, h);
  const processed = applyAlphaMattingToPixels(imgData.data, w, h, options);
  imgData.data.set(processed);
  ctx.putImageData(imgData, 0, 0);

  return canvas.toDataURL('image/png');
}

export function loadImageElement(src: string): Promise<HTMLImageElement> {
  return new Promise((resolve, reject) => {
    const img = new Image();
    // Only request anonymous CORS for genuine external cross-origin http(s) URLs.
    // Setting crossOrigin="anonymous" on same-origin paths omits session cookies behind
    // authenticated proxies (e.g. Cloud Run previews), causing 401/302 load failures.
    const isCrossOrigin =
      typeof window !== 'undefined' &&
      /^https?:\/\//i.test(src) &&
      !src.startsWith(window.location.origin);
    if (isCrossOrigin) {
      img.crossOrigin = 'anonymous';
    }
    img.onload = () => resolve(img);
    img.onerror = (err) => reject(err);
    img.src = src;
  });
}
