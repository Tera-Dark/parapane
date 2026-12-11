import assert from 'node:assert/strict';
import test from 'node:test';
import { computeLayerDrawRect, LAYER_LAYOUT_SPEC } from './layerLayout.ts';

test('LAYER_LAYOUT_SPEC uses contain consistently across all 4 raster layers for WYSIWYG parity', () => {
  for (const key of ['l1', 'l2', 'l3', 'l4'] as const) {
    assert.equal(LAYER_LAYOUT_SPEC[key].fitMode, 'contain');
    assert.ok(LAYER_LAYOUT_SPEC[key].stageSizeClass.includes('object-contain'));
  }
  assert.equal(LAYER_LAYOUT_SPEC.l3.boxRatio, 0.88);
  assert.equal(LAYER_LAYOUT_SPEC.l2.boxRatio, 0.94);
});

test('computeLayerDrawRect scales wide and tall images within boxRatio without cropping', () => {
  // Wide image in portrait canvas on l1 (boxRatio 1.0)
  const wide = computeLayerDrawRect('l1', 960, 1500, 1600, 800);
  assert.equal(wide.drawW, 960);
  assert.equal(wide.drawH, 480);

  // Portrait image in portrait canvas on l3 (boxRatio 0.88)
  const tall = computeLayerDrawRect('l3', 1000, 1500, 600, 1200);
  assert.equal(tall.drawH, 1320); // 1500 * 0.88
  assert.equal(tall.drawW, 660);
});
