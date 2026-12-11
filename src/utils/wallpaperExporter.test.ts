import assert from 'node:assert/strict';
import test from 'node:test';
import { createBlankCardProject } from './projectSerializer.ts';
import {
  buildWallpaperEngineHtml,
  buildWallpaperEngineProjectJson,
  buildWallpaperReadme,
  computeSeamlessLoopTilt,
  resolveWallpaperDimensions,
} from './wallpaperExporter.ts';

test('resolveWallpaperDimensions returns exact phone and desktop pixels', () => {
  const proj = createBlankCardProject('zh');
  assert.deepEqual(resolveWallpaperDimensions(proj, 'phone-20x9'), {
    width: 1080,
    height: 2400,
    label: '1080 × 2400 (9:20)',
  });
  assert.deepEqual(resolveWallpaperDimensions(proj, 'phone-16x9'), {
    width: 1080,
    height: 1920,
    label: '1080 × 1920 (9:16)',
  });
  assert.deepEqual(resolveWallpaperDimensions(proj, 'desktop-16x9'), {
    width: 1920,
    height: 1080,
    label: '1920 × 1080 (16:9)',
  });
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
  const pj = buildWallpaperEngineProjectJson(proj, { width: 1080, height: 2400 }) as {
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

test('buildWallpaperEngineHtml embeds layer paths, gyroscope listener, and wallpaperPropertyListener', () => {
  const proj = createBlankCardProject('zh');
  const html = buildWallpaperEngineHtml(proj, {
    l1: 'assets/l1.png',
    l3: 'assets/l3.png',
  });
  assert.match(html, /assets\/l1\.png/);
  assert.match(html, /assets\/l3\.png/);
  assert.match(html, /wallpaperPropertyListener/);
  assert.match(html, /deviceorientation/);

  const readme = buildWallpaperReadme('GPT', { width: 1080, height: 2400 });
  assert.match(readme, /0\.20/);
  assert.match(readme, /1\.45/);
});
