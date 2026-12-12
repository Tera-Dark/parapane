import assert from 'node:assert/strict';
import test from 'node:test';
import { createBlankCardProject } from './projectSerializer.ts';
import {
  buildWallpaperEngineHtml,
  buildWallpaperEngineProjectJson,
  buildWallpaperReadme,
  computeSeamlessLoopTilt,
  computeVideoEncodeDimensions,
  resolveWallpaperDimensions,
} from './wallpaperExporter.ts';

test('resolveWallpaperDimensions returns exact mainstream phone and desktop pixels', () => {
  const proj = createBlankCardProject('zh');
  assert.deepEqual(resolveWallpaperDimensions(proj, 'phone-20x9'), {
    width: 1220,
    height: 2712,
    label: '1220 × 2712 (9:20 · 1.5K)',
  });
  assert.deepEqual(resolveWallpaperDimensions(proj, 'phone-195x9'), {
    width: 1179,
    height: 2556,
    label: '1179 × 2556 (9:19.5 · Pro)',
  });
  assert.deepEqual(resolveWallpaperDimensions(proj, 'phone-16x9'), {
    width: 1080,
    height: 1920,
    label: '1080 × 1920 (9:16 · FHD)',
  });
  assert.deepEqual(resolveWallpaperDimensions(proj, 'desktop-16x9'), {
    width: 2560,
    height: 1440,
    label: '2560 × 1440 (16:9 · 2K)',
  });
  assert.deepEqual(resolveWallpaperDimensions(proj, 'desktop-16x10'), {
    width: 2560,
    height: 1600,
    label: '2560 × 1600 (16:10 · Laptop)',
  });
  assert.deepEqual(resolveWallpaperDimensions(proj, 'desktop-21x9'), {
    width: 3440,
    height: 1440,
    label: '3440 × 1440 (21:9 · Ultrawide)',
  });
});

test('computeVideoEncodeDimensions caps long edge cleanly with even H.264-safe integers', () => {
  // Default 2400px long-edge cap preserves 1080×2400 phone 9:20 clarity
  const phone2k = computeVideoEncodeDimensions(1220, 2712);
  assert.equal(phone2k.height, 2400);
  assert.equal(phone2k.width % 2, 0);
  assert.equal(phone2k.width, 1080);

  const ultrawide = computeVideoEncodeDimensions(3440, 1440);
  assert.equal(ultrawide.width, 2400);
  assert.equal(ultrawide.height % 2, 0);
  assert.ok(ultrawide.height >= 1002 && ultrawide.height <= 1006);

  // Explicit 1920px cap works as requested
  const phoneFhd = computeVideoEncodeDimensions(1220, 2712, 1920);
  assert.equal(phoneFhd.height, 1920);
  assert.equal(phoneFhd.width % 2, 0);
  assert.ok(phoneFhd.width >= 862 && phoneFhd.width <= 866);
});

test('computeSeamlessLoopTilt wraps cleanly at progress 0 and 1 for glitch-free loops', () => {
  const start = computeSeamlessLoopTilt(0, 1.2);
  const end = computeSeamlessLoopTilt(1, 1.2);
  assert.equal(start.rotX, end.rotX);
  assert.equal(start.rotY, end.rotY);

  const mid = computeSeamlessLoopTilt(0.5, 1.2);
  assert.notEqual(mid.rotY, start.rotY);
});

test('buildWallpaperEngineProjectJson produces valid web project metadata with interactive properties', () => {
  const proj = createBlankCardProject('zh');
  proj.copy.title = 'GPT · 银龙';
  proj.craft.pureMode = true;
  const pj = buildWallpaperEngineProjectJson(proj, { width: 1220, height: 2712 }) as {
    type: string;
    file: string;
    preview: string;
    general: { properties: Record<string, { value: unknown }> };
  };
  assert.equal(pj.type, 'web');
  assert.equal(pj.file, 'index.html');
  assert.equal(pj.preview, 'preview.jpg');
  assert.equal(pj.general.properties.puremode.value, true);
  assert.ok('parallaxdepth' in pj.general.properties);
});

test('buildWallpaperEngineHtml places behind overlay strictly between L1 and L2/L3 and incorporates zOffset parallax', () => {
  const proj = createBlankCardProject('zh');
  proj.layers.l3.zOffset = 10;
  const html = buildWallpaperEngineHtml(
    proj,
    {
      l1: 'assets/l1.png',
      l2: 'assets/l2.png',
      l3: 'assets/l3.png',
    },
    { behindSvg: '<svg viewBox="0 0 100 100"></svg>' }
  );
  assert.match(html, /assets\/l1\.png/);
  assert.match(html, /assets\/l3\.png/);
  assert.match(html, /wallpaperPropertyListener/);
  assert.match(html, /deviceorientation/);

  const l1Pos = html.indexOf('id="layer-l1"');
  const behindPos = html.indexOf('id="overlay-behind"');
  const l2Pos = html.indexOf('id="layer-l2"');
  const l3Pos = html.indexOf('id="layer-l3"');
  assert.ok(l1Pos > 0 && behindPos > l1Pos && l2Pos > behindPos && l3Pos > l2Pos);
  assert.match(html, /"l3":0\.48/);

  const readme = buildWallpaperReadme('GPT', { width: 1220, height: 2712 });
  assert.match(readme, /0\.20/);
  assert.match(readme, /1\.45/);
});
