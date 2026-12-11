import assert from 'node:assert/strict';
import test from 'node:test';
import { computeShareCanvasLayout, sanitizeExportFileName } from './canvasExporter.ts';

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
