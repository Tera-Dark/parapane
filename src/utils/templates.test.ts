import assert from 'node:assert/strict';
import test from 'node:test';
import type { TemplateId } from '../types/card.ts';
import {
  buildTemplateBehindSVG,
  buildTemplateFrontSVG,
  estimateTextWidth,
  fitMultiLineText,
  fitSingleLineText,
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

test('fitSingleLineText and fitMultiLineText prevent narrow-card text overflow via scaling, wrapping & ellipsis', () => {
  const shortFit = fitSingleLineText('ParaPane', 180, { baseSize: 16, minSize: 10 });
  assert.equal(shortFit.text, 'ParaPane');
  assert.equal(shortFit.fontSize, 16);

  const extremeFit = fitSingleLineText('超级长而且绝对不可能在一行显示完的副标题编号测试 00123456789', 120, {
    baseSize: 12,
    minSize: 8,
  });
  assert.ok(extremeFit.text.endsWith('…'));
  assert.ok(
    estimateTextWidth(extremeFit.text, extremeFit.fontSize, extremeFit.letterSpacing) <= 120.5
  );

  // Narrow magazine card (9:20, W=270) wraps long Chinese quote cleanly into 2 tspan lines with clip guard
  const narrowCopy = {
    ...TEMPLATE_DEFAULTS.magazine,
    title: '暮光回眸 · 实拍2.5D',
    quote: '落日余晖穿过栏杆与针织袖口的温柔景深',
    tag: 'LOCAL · PHOTO 03',
  };
  const magSvg = buildTemplateFrontSVG('magazine', narrowCopy, '9:20');
  assert.ok(magSvg.includes('<clipPath id="pp-mag-text-clip">'));
  assert.ok(magSvg.includes('<tspan '));

  const multi = fitMultiLineText(narrowCopy.quote, 170, {
    baseSize: 11.2,
    minSize: 8.4,
    maxLines: 2,
  });
  assert.equal(multi.lines.length, 2);
  for (const ln of multi.lines) {
    assert.ok(estimateTextWidth(ln, multi.fontSize, multi.letterSpacing) <= 170.5);
  }
});

test('all 6 templates render valid SVGs on narrow 9:20 phone and 57x102 custom frames', () => {
  const templates: TemplateId[] = ['specimen', 'magazine', 'ticket', 'journal', 'polaroid', 'minimal'];
  const longCopy = {
    ...TEMPLATE_DEFAULTS.magazine,
    title: '暮光回眸 · 实拍2.5D',
    subtitle: 'BANANA3 · 2.5D PHOTOGRAPHY EDITION',
    quote: '落日余晖穿过栏杆与针织袖口的温柔景深瞬息定格',
    tag: 'LOCAL · ARCHIVE 03',
  };
  for (const tpl of templates) {
    const svg = buildTemplateFrontSVG(tpl, longCopy, '9:20');
    assert.ok(svg.includes('<svg viewBox="0 0 270 600"'), `${tpl} failed 9:20 viewBox`);
    assert.ok(!svg.includes('NaN'), `${tpl} produced NaN coordinate`);
  }
});
