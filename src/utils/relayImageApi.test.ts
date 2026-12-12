import test from 'node:test';
import assert from 'node:assert/strict';
import {
  aspectRatioToApiString,
  buildBanana3LayerPrompts,
  createDefaultRelayProfile,
  exportBanana3PromptsMarkdown,
  extractImageFromRelayResponse,
  isSafeGeneratedImageSource,
  parseRelayProfileJson,
  parseSplitPlanJson,
  resolveEffectivePlannerProfile,
  serializeRelayTemplateJson,
  serializeSplitPlanJson,
  validateRelayBaseUrl,
} from './relayImageApi';
import { sanitizeCustomSvg } from './templates';

test('createDefaultRelayProfile ships completely unlocked without hardcoded vendor URL or model', () => {
  const def = createDefaultRelayProfile();
  assert.equal(def.baseUrl, '');
  assert.equal(def.model, '');
  assert.equal(def.apiKey, '');
});

test('validateRelayBaseUrl allows https and local localhost while blocking unsafe schemes & creds', () => {
  const okHttps = validateRelayBaseUrl('https://relay.example.com/v1/');
  assert.equal(okHttps.ok, true);
  if (okHttps.ok) assert.equal(okHttps.normalized, 'https://relay.example.com/v1');

  const okLocal = validateRelayBaseUrl('http://localhost:3001/');
  assert.equal(okLocal.ok, true);

  assert.equal(validateRelayBaseUrl('http://evil.example.com').ok, false);
  assert.equal(validateRelayBaseUrl('javascript:alert(1)').ok, false);
  assert.equal(validateRelayBaseUrl('https://user:pass@relay.example.com').ok, false);
});

test('parseRelayProfileJson imports template, custom-json & flat third-party relay JSON profiles safely', () => {
  const template = serializeRelayTemplateJson('openai-chat');
  const parsedTemplate = parseRelayProfileJson(template);
  assert.equal(parsedTemplate.ok, true);
  if (parsedTemplate.ok) {
    assert.equal(parsedTemplate.profile.protocol, 'openai-chat');
    assert.equal(parsedTemplate.profile.apiKey, '');
    assert.equal(parsedTemplate.profile.model, '');
  }

  const customJsonProfile = parseRelayProfileJson(
    JSON.stringify({
      name: 'My Custom Gateway',
      protocol: 'custom-json',
      baseUrl: 'https://gateway.example.com/split',
      model: 'my-custom-model-v2',
      authHeader: 'X-Custom-Token',
      customHeaders: { 'X-Workspace': 'parapane' },
    })
  );
  assert.equal(customJsonProfile.ok, true);
  if (customJsonProfile.ok) {
    assert.equal(customJsonProfile.profile.protocol, 'custom-json');
    assert.equal(customJsonProfile.profile.authHeader, 'X-Custom-Token');
    assert.equal(customJsonProfile.profile.customHeaders?.['X-Workspace'], 'parapane');
  }

  const flat = parseRelayProfileJson(
    JSON.stringify({
      name: 'OneAPI Relay',
      protocol: 'gemini-native',
      base_url: 'https://api.oneapi.test/',
      model: 'custom-vision-edit',
      api_key: 'sk-test-123',
    })
  );
  assert.equal(flat.ok, true);
  if (flat.ok) {
    assert.equal(flat.profile.baseUrl, 'https://api.oneapi.test');
    assert.equal(flat.profile.model, 'custom-vision-edit');
    assert.equal(flat.profile.apiKey, 'sk-test-123');
  }

  assert.equal(parseRelayProfileJson('{bad').ok, false);
  assert.equal(parseRelayProfileJson(JSON.stringify({ baseUrl: 'ftp://bad.host' })).ok, false);
});

test('buildBanana3LayerPrompts supports freeform and structured seeds without framework lock-in', () => {
  const freeform = buildBanana3LayerPrompts('freeform', '64:100', 'whale girl in winter glow');
  assert.equal(freeform.length, 4);
  for (const spec of freeform) {
    assert.match(spec.prompt, /transparent alpha/i);
    assert.doesNotMatch(spec.prompt, /green screen|#00ff00/i);
    assert.match(spec.prompt, /whale girl in winter glow/i);
  }

  const popout = buildBanana3LayerPrompts('acrylic-popout', '64:100', 'whale girl');
  assert.equal(popout.length, 4);
  for (const spec of popout) {
    assert.match(spec.prompt, /transparent alpha/i);
    assert.match(spec.prompt, /whale girl/i);
  }

  const mdFromCustom = exportBanana3PromptsMarkdown(freeform, '2:3', 'ocean lantern');
  assert.match(mdFromCustom, /L1/);
  assert.match(mdFromCustom, /L4/);
  assert.match(mdFromCustom, /2:3/);
});

test('parseSplitPlanJson parses markdown-fenced autonomous AI JSON plans and round-trips cleanly', () => {
  const fencedLlmOutput = [
    'Here is my custom depth split plan:',
    '```json',
    JSON.stringify({
      schema: 'parapane.split-plan.v1',
      creativeConcept: 'Crystal aquarium diorama with floating origami fish',
      recommendedFx: 'fairy_motes',
      recommendedCopy: { title: 'Deep Blue', stamp: 'AQUA' },
      layers: [
        { layerKey: 'l1', role: 'Caustic Glow', zOffset: -4, prompt: 'Soft underwater caustic light rays.' },
        { layerKey: 'l2', role: 'Rear Swirl', zOffset: -2, prompt: 'Flowing silk ribbons behind subject.' },
        { layerKey: 'l3', role: 'Hero Focus', zOffset: 2, prompt: 'Crisp central character cutout.' },
        { layerKey: 'l4', role: 'Origami Fish', zOffset: 6, prompt: 'Two tiny origami fish in margins.' },
      ],
    }),
    '```',
  ].join('\n');

  const parsed = parseSplitPlanJson(fencedLlmOutput);
  assert.equal(parsed.ok, true);
  if (parsed.ok) {
    assert.equal(parsed.plan.creativeConcept, 'Crystal aquarium diorama with floating origami fish');
    assert.equal(parsed.plan.recommendedFx, 'fairy_motes');
    assert.equal(parsed.plan.recommendedCopy?.title, 'Deep Blue');
    assert.equal(parsed.plan.layers.length, 4);
    assert.equal(parsed.plan.layers[3].role, 'Origami Fish');
    assert.equal(parsed.plan.layers[3].zOffset, 6);

    const serialized = serializeSplitPlanJson(
      parsed.plan.layers,
      parsed.plan.creativeConcept,
      parsed.plan.recommendedFx
    );
    const roundTrip = parseSplitPlanJson(serialized);
    assert.equal(roundTrip.ok, true);
    if (roundTrip.ok) {
      assert.equal(roundTrip.plan.layers[0].role, 'Caustic Glow');
    }
  }

  assert.equal(parseSplitPlanJson('not json at all').ok, false);
});

test('extractImageFromRelayResponse parses Gemini, OpenAI, and custom-json payloads while blocking SVG XSS', () => {
  const gemini = extractImageFromRelayResponse('gemini-native', {
    candidates: [
      {
        content: {
          parts: [{ inlineData: { mimeType: 'image/png', data: 'iVBORw0KGgo=' } }],
        },
      },
    ],
  });
  assert.equal(gemini, 'data:image/png;base64,iVBORw0KGgo=');

  const oaiImages = extractImageFromRelayResponse('openai-images', {
    data: [{ b64_json: 'iVBORw0KGgo=' }],
  });
  assert.equal(oaiImages, 'data:image/png;base64,iVBORw0KGgo=');

  const oaiChatMd = extractImageFromRelayResponse('openai-chat', {
    choices: [
      {
        message: {
          content: 'Here is your layer:\n![layer](https://cdn.example.com/layer-l3.png)',
        },
      },
    ],
  });
  assert.equal(oaiChatMd, 'https://cdn.example.com/layer-l3.png');

  assert.equal(
    extractImageFromRelayResponse('custom-json', { image: 'https://cdn.example.com/custom-l2.png' }),
    'https://cdn.example.com/custom-l2.png'
  );
  assert.equal(
    extractImageFromRelayResponse('custom-json', { b64_json: 'iVBORw0KGgo=' }),
    'data:image/png;base64,iVBORw0KGgo='
  );
  assert.equal(
    extractImageFromRelayResponse('custom-json', { output: 'data:image/webp;base64,UklGRg==' }),
    'data:image/webp;base64,UklGRg=='
  );

  // Security check: SVG data URIs and javascript: schemes must be rejected
  assert.equal(isSafeGeneratedImageSource('data:image/svg+xml;base64,PHN2Zz4='), false);
  assert.equal(isSafeGeneratedImageSource('javascript:alert(1)'), false);
  const blocked = extractImageFromRelayResponse('gemini-native', {
    candidates: [
      {
        content: {
          parts: [{ inlineData: { mimeType: 'image/svg+xml', data: 'PHN2Zz4=' } }],
        },
      },
    ],
  });
  assert.equal(blocked, null);
});

test('sanitizeCustomSvg strips scripts, foreignObject, and event handlers while preserving valid SVG markup', () => {
  const dirty =
    '<svg viewBox="0 0 100 100" onload="alert(1)"><script>alert(2)</script><foreignObject><div>x</div></foreignObject><a href="javascript:alert(3)"><rect x="4" y="4" width="92" height="92" fill="none" stroke="#1e3a8a"/></a></svg>';
  const clean = sanitizeCustomSvg(dirty);
  assert.ok(typeof clean === 'string' && clean.startsWith('<svg'));
  assert.doesNotMatch(clean, /<script/i);
  assert.doesNotMatch(clean, /<foreignObject/i);
  assert.doesNotMatch(clean, /onload=/i);
  assert.doesNotMatch(clean, /javascript:/i);
  assert.match(clean, /<rect /);
  assert.equal(sanitizeCustomSvg('<div>not an svg</div>'), null);
});

test('aspectRatioToApiString maps all wallpaper & custom aspect ratios accurately', () => {
  assert.equal(aspectRatioToApiString('1:1'), '1:1');
  assert.equal(aspectRatioToApiString('64:100'), '2:3');
  assert.equal(aspectRatioToApiString('9:20'), '9:16');
  assert.equal(aspectRatioToApiString('9:19.5'), '9:16');
  assert.equal(aspectRatioToApiString('16:9'), '16:9');
  assert.equal(aspectRatioToApiString('16:10'), '16:9');
  assert.equal(aspectRatioToApiString('21:9'), '21:9');
  assert.equal(aspectRatioToApiString('custom', 57, 102), '9:16');
  assert.equal(aspectRatioToApiString('custom', 140, 80), '16:9');
});

test('resolveEffectivePlannerProfile switches cleanly to separate planner endpoint without overwriting image profile', () => {
  const base = createDefaultRelayProfile();
  base.protocol = 'gemini-native';
  base.baseUrl = 'https://image-relay.example.com';
  base.model = 'gemini-3-pro-image-preview';
  base.apiKey = 'img-secret';
  base.plannerProtocol = 'openai-chat';
  base.plannerBaseUrl = 'https://api.deepseek.com';
  base.plannerModel = 'deepseek-chat';
  base.plannerApiKey = 'ds-secret';

  const planner = resolveEffectivePlannerProfile(base);
  assert.equal(planner.protocol, 'openai-chat');
  assert.equal(planner.baseUrl, 'https://api.deepseek.com');
  assert.equal(planner.model, 'deepseek-chat');
  assert.equal(planner.apiKey, 'ds-secret');
  assert.equal(base.model, 'gemini-3-pro-image-preview');
});
