import assert from 'node:assert/strict';
import test from 'node:test';
import type { TemplateId } from '../types/card.ts';
import {
  buildTemplateBehindSVG,
  buildTemplateFrontSVG,
  sanitizeCustomSvg,
  TEMPLATE_DEFAULTS,
} from './templates.ts';

test('all 6 templates render behind and front SVGs with escaped copy and custom aspect ratio', () => {
  const templates: TemplateId[] = ['specimen', 'magazine', 'ticket', 'journal', 'polaroid', 'minimal'];
  for (const tpl of templates) {
    const copy = { ...TEMPLATE_DEFAULTS[tpl], title: 'A & <B>', quote: 'Test "Quote"' };
    const behind = buildTemplateBehindSVG(tpl, copy, {
      id: 'custom',
      widthRatio: 70,
      heightRatio: 105,
      viewBoxW: 320,
      viewBoxH: 480,
      exportW: 960,
      exportH: 1440,
      mmLabel: '70 × 105 mm',
    });
    const front = buildTemplateFrontSVG(tpl, copy, '64:100');

    assert.ok(behind.includes('<svg viewBox="0 0 320 480"'));
    assert.ok(front.includes('<svg viewBox="0 0 320 500"'));
    assert.ok(front.includes('A &amp; &lt;B&gt;'));
    assert.ok(!front.includes('<script'));
  }
});

test('sanitizeCustomSvg strips script, foreignObject, iframe, external use, event handlers, and unsafe CSS/URIs', () => {
  const dirty = `<svg xmlns="http://www.w3.org/2000/svg" onload="alert(1)">
    <script>alert(1)</script>
    <foreignObject><div>xss</div></foreignObject>
    <iframe src="https://evil.example"></iframe>
    <use href="https://evil.example/a.svg#x" />
    <style>rect { background: url(https://evil.example/track); }</style>
    <a href="javascript:alert(2)"><rect width="10" height="10" onclick="evil()" style="color: expression(alert(3))" /></a>
    <circle cx="20" cy="20" r="8" fill="#1F356B" />
  </svg>`;

  const clean = sanitizeCustomSvg(dirty);
  assert.ok(clean);
  assert.ok(!clean.includes('<script'));
  assert.ok(!clean.includes('foreignObject'));
  assert.ok(!clean.includes('<iframe'));
  assert.ok(!clean.includes('evil.example'));
  assert.ok(!clean.includes('onload'));
  assert.ok(!clean.includes('onclick'));
  assert.ok(!clean.includes('javascript:'));
  assert.ok(!clean.includes('expression('));
  assert.ok(clean.includes('<circle cx="20" cy="20" r="8" fill="#1F356B" />'));
});

test('sanitizeCustomSvg returns null for empty or non-SVG strings', () => {
  assert.equal(sanitizeCustomSvg(null), null);
  assert.equal(sanitizeCustomSvg('   '), null);
  assert.equal(sanitizeCustomSvg('<div>not svg</div>'), null);
});

test('all 5 showcase templates render unified L1 model watermark from subtitle and TEMPLATE_DEFAULTS stay neutral', () => {
  const showcaseTemplates: TemplateId[] = ['specimen', 'magazine', 'ticket', 'journal', 'polaroid'];
  for (const tpl of showcaseTemplates) {
    const behind = buildTemplateBehindSVG(
      tpl,
      { ...TEMPLATE_DEFAULTS[tpl], subtitle: 'CLAUDE · EDITION 02' },
      '64:100'
    );
    assert.ok(behind.includes('>CLAUDE</text>'), `${tpl} missing unified L1 CLAUDE wordmark`);
  }

  for (const copy of Object.values(TEMPLATE_DEFAULTS)) {
    assert.ok(!copy.title.includes('大肥鱼'));
    assert.ok(!copy.subtitle.includes('DEEPSEEK'));
  }
});

test('long card titles auto-scale down cleanly in specimen template without colliding into barcode', () => {
  const shortSvg = buildTemplateFrontSVG('specimen', { ...TEMPLATE_DEFAULTS.specimen, title: '透卡档案' }, '64:100');
  const longSvg = buildTemplateFrontSVG(
    'specimen',
    { ...TEMPLATE_DEFAULTS.specimen, title: 'DeepSeek · 鲸仆' },
    '64:100'
  );
  assert.ok(shortSvg.includes('font-size="25"'));
  assert.ok(!longSvg.includes('font-size="25"'));
});
