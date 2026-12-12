import test from 'node:test';
import assert from 'node:assert/strict';
import { applyAlphaMattingToPixels } from './alphaMatting';

function createSolidCanvas(width: number, height: number, rgba: [number, number, number, number]): Uint8ClampedArray {
  const buf = new Uint8ClampedArray(width * height * 4);
  for (let i = 0; i < width * height; i++) {
    buf[i * 4] = rgba[0];
    buf[i * 4 + 1] = rgba[1];
    buf[i * 4 + 2] = rgba[2];
    buf[i * 4 + 3] = rgba[3];
  }
  return buf;
}

function setPixel(
  buf: Uint8ClampedArray,
  width: number,
  x: number,
  y: number,
  rgba: [number, number, number, number]
): void {
  const i = (y * width + x) * 4;
  buf[i] = rgba[0];
  buf[i + 1] = rgba[1];
  buf[i + 2] = rgba[2];
  buf[i + 3] = rgba[3];
}

test('flood-fill removes outer white background while preserving enclosed interior white', () => {
  // 7x7 image: outer white backdrop, dark blue ring at [1..5], interior white sweater at [2..4]
  const w = 7;
  const h = 7;
  const buf = createSolidCanvas(w, h, [255, 255, 255, 255]);

  for (let y = 1; y <= 5; y++) {
    for (let x = 1; x <= 5; x++) {
      const isBorder = x === 1 || x === 5 || y === 1 || y === 5;
      if (isBorder) {
        setPixel(buf, w, x, y, [24, 48, 108, 255]); // dark outline
      }
    }
  }

  const out = applyAlphaMattingToPixels(buf, w, h, {
    mode: 'flood-fill',
    tolerance: 25,
    feather: false,
  });

  // Outer corner (0,0) should be fully transparent
  assert.equal(out[3], 0);
  // Dark outline (1,1) should stay fully opaque
  assert.equal(out[(1 * w + 1) * 4 + 3], 255);
  // Enclosed interior white center (3,3) must stay 100% opaque (preserves white clothes!)
  assert.equal(out[(3 * w + 3) * 4 + 3], 255);
});

test('flood-fill leaves already-transparent PNGs untouched', () => {
  const w = 5;
  const h = 5;
  const buf = createSolidCanvas(w, h, [0, 0, 0, 0]);
  setPixel(buf, w, 2, 2, [255, 255, 255, 255]);

  const out = applyAlphaMattingToPixels(buf, w, h, {
    mode: 'flood-fill',
    tolerance: 30,
    feather: true,
  });

  assert.equal(out[(2 * w + 2) * 4 + 3], 255);
  assert.equal(out[3], 0);
});

test('luminance mode converts pure white to transparent while preserving saturated pigment', () => {
  const w = 2;
  const h = 1;
  const buf = new Uint8ClampedArray([
    255, 255, 255, 255, // pure white paper
    36, 98, 205, 255, // sapphire pigment
  ]);

  const out = applyAlphaMattingToPixels(buf, w, h, {
    mode: 'luminance',
    tolerance: 25,
    feather: false,
  });

  assert.equal(out[3], 0);
  assert.equal(out[7], 255);
});

test('none mode returns unmodified copy of pixel buffer', () => {
  const buf = createSolidCanvas(3, 3, [250, 250, 250, 255]);
  const out = applyAlphaMattingToPixels(buf, 3, 3, {
    mode: 'none',
    tolerance: 30,
    feather: true,
  });
  assert.deepEqual(out, buf);
});

test('flood-fill edgeChoke erodes border halo pixels cleanly while keeping deep interior opaque', () => {
  const w = 7;
  const h = 7;
  const buf = createSolidCanvas(w, h, [255, 255, 255, 255]);
  for (let y = 1; y <= 5; y++) {
    for (let x = 1; x <= 5; x++) {
      setPixel(buf, w, x, y, [30, 80, 160, 255]);
    }
  }
  const out = applyAlphaMattingToPixels(buf, w, h, {
    mode: 'flood-fill',
    tolerance: 25,
    feather: false,
    edgeChoke: 1,
  });
  // 1px outer ring of foreground at (1,1) is choked to transparent
  assert.equal(out[(1 * w + 1) * 4 + 3], 0);
  // Inner foreground core at (3,3) remains fully opaque
  assert.equal(out[(3 * w + 3) * 4 + 3], 255);
});
