import assert from 'node:assert/strict';
import test from 'node:test';
import { buildDieCutVectorSVG, computeShareCanvasLayout, sanitizeExportFileName } from './canvasExporter.ts';
import { createBlankCardProject } from './projectSerializer.ts';

test('sanitizeExportFileName preserves Chinese and alphanumeric characters while stripping unsafe symbols', () => {
  assert.equal(sanitizeExportFileName('GPT · 银龙'), 'GPT-银龙');
  assert.equal(sanitizeExportFileName('Claude/琥珀: 02'), 'Claude-琥珀-02');
  assert.equal(sanitizeExportFileName('   '), 'card');
});

test('computeShareCanvasLayout adds balanced padding around the card canvas', () => {
  const layout = computeShareCanvasLayout(1000, 1500);
  assert.equal(layout.padX, 120);
  assert.equal(layout.padY, 135);
  assert.equal(layout.outW, 1240);
  assert.equal(layout.outH, 1770);
});

test('buildDieCutVectorSVG emits millimeter-scaled SVG with #EC008C cutline and punch hole when enabled', () => {
  const proj = createBlankCardProject('zh');
  proj.craft.aspectRatio = 'custom';
  proj.craft.customWidthMm = 70;
  proj.craft.customHeightMm = 100;
  proj.craft.hole = true;
  const svg = buildDieCutVectorSVG(proj);
  assert.match(svg, /width="76mm"/);
  assert.match(svg, /height="106mm"/);
  assert.match(svg, /#EC008C/);
  assert.match(svg, /<circle /);
});
