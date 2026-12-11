import test from 'node:test';
import assert from 'node:assert/strict';
import type { CardProjectState } from '../types/card';
import { deserializeProject, PROJECT_SCHEMA, serializeProject } from './projectSerializer';

function createSampleState(): CardProjectState {
  return {
    scene: 'abyss',
    template: 'magazine',
    coating: 'gold',
    samplePackId: 'deepseek-girl',
    copy: {
      title: 'DeepSeek · 鲸仆',
      subtitle: 'DEEPSEEK · EDITION 05',
      quote: 'Soft sweater, deep blue tide.',
      tag: 'NO.05 · DEEPSEEK',
      stamp: '限定 05',
      accentColor: '#1F356B',
    },
    craft: {
      aspectRatio: '64:100',
      depth: 1.4,
      radius: 22,
      borderThick: 2.0,
      hole: true,
      grommet: 'gold',
      fx: 'stars',
      livingMotion: true,
    },
    layers: {
      l1: {
        id: 'l1',
        visible: true,
        scale: 1.05,
        offsetX: 4,
        offsetY: -8,
        rotation: 0,
        opacity: 0.9,
        alphaMode: 'luminance',
        tolerance: 22,
        feather: true,
        blend: 'normal',
        zOffset: 0,
        sourceUrl: 'data:image/png;base64,AAA',
        processedUrl: 'data:image/png;base64,BBB',
        fileName: 'mist.png',
      },
      l2: {
        id: 'l2',
        visible: true,
        scale: 1.06,
        offsetX: 0,
        offsetY: 0,
        rotation: 0,
        opacity: 0.95,
        alphaMode: 'luminance',
        tolerance: 24,
        feather: true,
        blend: 'normal',
        zOffset: 0,
        sourceUrl: 'data:image/png;base64,EEE',
        processedUrl: 'data:image/png;base64,FFF',
        fileName: 'halo.png',
      },
      l3: {
        id: 'l3',
        visible: true,
        scale: 1.0,
        offsetX: 0,
        offsetY: 0,
        rotation: 3,
        opacity: 1,
        alphaMode: 'flood-fill',
        tolerance: 28,
        feather: true,
        blend: 'normal',
        zOffset: 4,
        sourceUrl: 'data:image/png;base64,CCC',
        processedUrl: 'data:image/png;base64,DDD',
        fileName: 'hero.png',
      },
      l4: {
        id: 'l4',
        visible: false,
        scale: 1.08,
        offsetX: 0,
        offsetY: 0,
        rotation: 0,
        opacity: 0.9,
        alphaMode: 'luminance',
        tolerance: 20,
        feather: false,
        blend: 'screen',
        zOffset: 0,
        sourceUrl: null,
        processedUrl: null,
        fileName: null,
      },
    },
  };
}

test('serializeProject and deserializeProject round-trip faithfully', () => {
  const original = createSampleState();
  const payload = serializeProject(original, new Date('2026-12-10T00:00:00Z'));
  assert.equal(payload.schema, PROJECT_SCHEMA);
  assert.equal(payload.exportedAt, '2026-12-10T00:00:00.000Z');

  const restored = deserializeProject(JSON.stringify(payload));
  assert.equal(restored.ok, true);
  if (restored.ok) {
    assert.equal(restored.project.scene, 'abyss');
    assert.equal(restored.project.template, 'magazine');
    assert.equal(restored.project.coating, 'gold');
    assert.equal(restored.project.craft.grommet, 'gold');
    assert.equal(restored.project.layers.l3.rotation, 3);
    assert.equal(restored.project.layers.l4.visible, false);
    assert.equal(restored.project.layers.l4.blend, 'screen');
  }
});

test('deserializeProject rejects malformed JSON and unknown schemas', () => {
  const badJson = deserializeProject('{not-valid');
  assert.equal(badJson.ok, false);

  const badSchema = deserializeProject(JSON.stringify({ schema: 'legacy.v0' }));
  assert.equal(badSchema.ok, false);
});

test('deserializeProject clamps out-of-range numeric values safely', () => {
  const payload = serializeProject(createSampleState());
  payload.craft.depth = 999;
  payload.craft.radius = -50;
  payload.layers.l3.scale = 50;

  const restored = deserializeProject(JSON.stringify(payload));
  assert.equal(restored.ok, true);
  if (restored.ok) {
    assert.equal(restored.project.craft.depth, 2.2);
    assert.equal(restored.project.craft.radius, 4);
    assert.equal(restored.project.layers.l3.scale, 2.5);
  }
});

test('serializeProject preserves custom mm dimensions, custom layer names, and custom SVG overlays', () => {
  const custom = createSampleState();
  custom.craft.aspectRatio = 'custom';
  custom.craft.customWidthMm = 88;
  custom.craft.customHeightMm = 124;
  custom.layers.l2.customName = 'Silk Ribbons';
  custom.customBehindSvg = '<svg viewBox="0 0 320 450"><circle cx="160" cy="225" r="90"/></svg>';
  custom.customFrontSvg = '<svg viewBox="0 0 320 450"><rect x="10" y="10" width="300" height="430"/></svg>';

  const payload = serializeProject(custom);
  const restored = deserializeProject(JSON.stringify(payload));
  assert.equal(restored.ok, true);
  if (restored.ok) {
    assert.equal(restored.project.craft.aspectRatio, 'custom');
    assert.equal(restored.project.craft.customWidthMm, 88);
    assert.equal(restored.project.craft.customHeightMm, 124);
    assert.equal(restored.project.layers.l2.customName, 'Silk Ribbons');
    assert.match(restored.project.customBehindSvg ?? '', /<circle/);
    assert.match(restored.project.customFrontSvg ?? '', /<rect/);
  }
});

test('deserializeProject normalizes legacy da-feiyu samplePackId to deepseek-girl', () => {
  const payload = serializeProject({ ...createSampleState(), samplePackId: 'da-feiyu' });
  const restored = deserializeProject(JSON.stringify(payload));
  assert.equal(restored.ok, true);
  if (restored.ok) {
    assert.equal(restored.project.samplePackId, 'deepseek-girl');
  }
});

test('serializeProject and deserializeProject preserve craft.pureMode and default false when omitted', () => {
  const withPure = createSampleState();
  withPure.craft.pureMode = true;
  const restoredPure = deserializeProject(JSON.stringify(serializeProject(withPure)));
  assert.equal(restoredPure.ok, true);
  if (restoredPure.ok) {
    assert.equal(restoredPure.project.craft.pureMode, true);
  }

  const withoutPure = createSampleState();
  delete withoutPure.craft.pureMode;
  const restoredDefault = deserializeProject(JSON.stringify(serializeProject(withoutPure)));
  assert.equal(restoredDefault.ok, true);
  if (restoredDefault.ok) {
    assert.equal(restoredDefault.project.craft.pureMode, false);
  }
});
