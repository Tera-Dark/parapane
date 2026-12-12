import type {
  AspectRatioId,
  CardCopy,
  LayerKey,
  ParaPaneSplitPlan,
  ParticleFxId,
  RelayApiProfile,
  RelayProtocol,
  SplitLayerPlanItem,
  SplitPresetId,
} from '../types/card';
import { applyAlphaMattingToPixels, loadImageElement } from './alphaMatting';

export const RELAY_CONFIG_SCHEMA = 'parapane.relay.v1' as const;
export const SPLIT_PLAN_SCHEMA = 'parapane.split-plan.v1' as const;
export const RELAY_NONSECRET_STORAGE_KEY = 'parapane:relay-nonsecret:v1';

export const VALID_PROTOCOLS: RelayProtocol[] = [
  'openai-chat',
  'gemini-native',
  'openai-images',
  'custom-json',
];

const ALL_LAYER_KEYS: LayerKey[] = ['l1', 'l2', 'l3', 'l4'];
const VALID_FX: ParticleFxId[] = ['none', 'fairy_motes', 'stars', 'embers', 'rain'];

export interface RelayParseResult {
  ok: true;
  profile: RelayApiProfile;
}

export interface RelayParseError {
  ok: false;
  error: string;
}

export interface SplitPlanParseResult {
  ok: true;
  plan: ParaPaneSplitPlan;
}

export interface SplitPlanParseError {
  ok: false;
  error: string;
}

/**
 * Completely unlocked default relay profile — zero vendor URL or model lock-in.
 */
export function createDefaultRelayProfile(): RelayApiProfile {
  return {
    name: 'Custom API',
    protocol: 'openai-chat',
    baseUrl: '',
    model: '',
    apiKey: '',
    authHeader: '',
    customHeaders: {},
    plannerProtocol: 'openai-chat',
    plannerBaseUrl: '',
    plannerModel: '',
    plannerApiKey: '',
  };
}

/**
 * Persists strictly non-secret relay endpoint & model metadata (never API keys/tokens).
 */
export function saveNonSecretRelayProfile(profile: RelayApiProfile): void {
  if (typeof window === 'undefined') return;
  try {
    const safe = {
      name: profile.name,
      protocol: profile.protocol,
      baseUrl: profile.baseUrl,
      model: profile.model,
      authHeader: profile.authHeader ?? '',
      plannerProtocol: profile.plannerProtocol ?? 'openai-chat',
      plannerBaseUrl: profile.plannerBaseUrl ?? '',
      plannerModel: profile.plannerModel ?? '',
    };
    window.localStorage.setItem(RELAY_NONSECRET_STORAGE_KEY, JSON.stringify(safe));
  } catch {
    // ignore storage quota errors
  }
}

export function loadNonSecretRelayProfile(): RelayApiProfile {
  const base = createDefaultRelayProfile();
  if (typeof window === 'undefined') return base;
  try {
    const raw = window.localStorage.getItem(RELAY_NONSECRET_STORAGE_KEY);
    if (!raw) return base;
    const obj = JSON.parse(raw) as Partial<RelayApiProfile>;
    return {
      ...base,
      ...(typeof obj.name === 'string' ? { name: obj.name } : {}),
      ...(VALID_PROTOCOLS.includes(obj.protocol as RelayProtocol)
        ? { protocol: obj.protocol as RelayProtocol }
        : {}),
      ...(typeof obj.baseUrl === 'string' ? { baseUrl: obj.baseUrl } : {}),
      ...(typeof obj.model === 'string' ? { model: obj.model } : {}),
      ...(typeof obj.authHeader === 'string' ? { authHeader: obj.authHeader } : {}),
      ...(obj.plannerProtocol === 'openai-chat' ||
      obj.plannerProtocol === 'gemini-native' ||
      obj.plannerProtocol === 'custom-json'
        ? { plannerProtocol: obj.plannerProtocol }
        : {}),
      ...(typeof obj.plannerBaseUrl === 'string' ? { plannerBaseUrl: obj.plannerBaseUrl } : {}),
      ...(typeof obj.plannerModel === 'string' ? { plannerModel: obj.plannerModel } : {}),
      apiKey: '',
      plannerApiKey: '',
    };
  } catch {
    return base;
  }
}

export function resolveEffectivePlannerProfile(profile: RelayApiProfile): RelayApiProfile {
  const hasSeparatePlanner = Boolean(profile.plannerBaseUrl?.trim());
  if (!hasSeparatePlanner && !profile.plannerModel?.trim() && !profile.plannerApiKey?.trim()) {
    return profile;
  }
  return {
    ...profile,
    protocol: (profile.plannerProtocol ?? (profile.protocol === 'openai-images' ? 'openai-chat' : profile.protocol)),
    baseUrl: profile.plannerBaseUrl?.trim() || profile.baseUrl,
    model: profile.plannerModel?.trim() || profile.model,
    apiKey: profile.plannerApiKey?.trim() || profile.apiKey,
  };
}

/**
 * Validates user-configured custom relay Base URL.
 * Allows https:// endpoints and local http://localhost / http://127.0.0.1
 * gateways (e.g. OneAPI / NewAPI / ComfyUI / Ollama / custom local proxy).
 * Rejects unsafe schemes and embedded credentials.
 */
export function validateRelayBaseUrl(
  rawUrl: string
): { ok: true; normalized: string } | { ok: false; error: string } {
  const trimmed = rawUrl.trim();
  if (!trimmed) {
    return { ok: false, error: 'Relay Base URL is required' };
  }

  let parsed: URL;
  try {
    parsed = new URL(trimmed);
  } catch {
    return { ok: false, error: 'Invalid URL format (must start with https:// or http://localhost)' };
  }

  if (parsed.username || parsed.password) {
    return { ok: false, error: 'URL must not embed username or password' };
  }

  const isLocalHttp =
    parsed.protocol === 'http:' &&
    (parsed.hostname === 'localhost' || parsed.hostname === '127.0.0.1');

  if (parsed.protocol !== 'https:' && !isLocalHttp) {
    return {
      ok: false,
      error: 'Only https:// URLs (or local http://localhost) are permitted',
    };
  }

  const normalized = `${parsed.origin}${parsed.pathname}`.replace(/\/+$/, '');
  return { ok: true, normalized };
}

function sanitizeCustomHeaders(raw: unknown): Record<string, string> {
  if (!raw || typeof raw !== 'object' || Array.isArray(raw)) return {};
  const result: Record<string, string> = {};
  const forbidden = new Set(['host', 'content-length', 'origin', 'referer', 'cookie']);
  for (const [k, v] of Object.entries(raw as Record<string, unknown>)) {
    const key = k.trim();
    if (!key || !/^[A-Za-z0-9-]+$/.test(key)) continue;
    if (forbidden.has(key.toLowerCase())) continue;
    const val = String(v ?? '').replace(/[\r\n]/g, '').trim();
    if (val) result[key] = val;
  }
  return result;
}

/**
 * Parses an imported custom relay API JSON profile without locking to any vendor.
 * Supports `parapane.relay.v1` and flat third-party relay JSON objects.
 */
export function parseRelayProfileJson(rawJson: string): RelayParseResult | RelayParseError {
  let parsed: unknown;
  try {
    parsed = JSON.parse(rawJson);
  } catch {
    return { ok: false, error: 'Invalid JSON format' };
  }

  if (!parsed || typeof parsed !== 'object' || Array.isArray(parsed)) {
    return { ok: false, error: 'Config must be a JSON object' };
  }

  const obj = parsed as Record<string, unknown>;
  const rawBase = String(obj.baseUrl ?? obj.base_url ?? obj.endpoint ?? obj.url ?? '').trim();
  const urlCheck = validateRelayBaseUrl(rawBase);
  if (!urlCheck.ok) {
    return { ok: false, error: urlCheck.error };
  }

  const rawProto = String(obj.protocol ?? obj.type ?? 'openai-chat').trim().toLowerCase();
  let protocol: RelayProtocol = 'openai-chat';
  if ((VALID_PROTOCOLS as string[]).includes(rawProto)) {
    protocol = rawProto as RelayProtocol;
  } else if (rawProto.includes('custom') || rawProto.includes('webhook') || rawProto.includes('json')) {
    protocol = 'custom-json';
  } else if (rawProto.includes('gemini') || rawProto.includes('google')) {
    protocol = 'gemini-native';
  } else if (rawProto.includes('image')) {
    protocol = 'openai-images';
  }

  const model = String(obj.model ?? obj.model_id ?? '').trim().slice(0, 140);
  const apiKey = String(obj.apiKey ?? obj.api_key ?? obj.token ?? obj.key ?? '').trim();
  const authHeader = String(obj.authHeader ?? obj.auth_header ?? '').trim().slice(0, 64);
  const customHeaders = sanitizeCustomHeaders(obj.customHeaders ?? obj.headers);
  const name = String(obj.name ?? 'Imported Custom API').trim().slice(0, 60) || 'Imported Custom API';

  const plannerBaseUrl = String(obj.plannerBaseUrl ?? obj.planner_base_url ?? '').trim();
  const plannerModel = String(obj.plannerModel ?? obj.planner_model ?? '').trim().slice(0, 140);
  const plannerApiKey = String(obj.plannerApiKey ?? obj.planner_api_key ?? '').trim();
  const rawPlannerProto = String(obj.plannerProtocol ?? obj.planner_protocol ?? '').trim().toLowerCase();
  const plannerProtocol: Exclude<RelayProtocol, 'openai-images'> | undefined =
    rawPlannerProto === 'gemini-native' || rawPlannerProto === 'custom-json' || rawPlannerProto === 'openai-chat'
      ? rawPlannerProto
      : undefined;

  return {
    ok: true,
    profile: {
      name,
      protocol,
      baseUrl: urlCheck.normalized,
      model,
      apiKey,
      authHeader,
      customHeaders,
      ...(plannerProtocol ? { plannerProtocol } : {}),
      ...(plannerBaseUrl ? { plannerBaseUrl } : {}),
      ...(plannerModel ? { plannerModel } : {}),
      ...(plannerApiKey ? { plannerApiKey } : {}),
    },
  };
}

/**
 * Generates a vendor-neutral, secret-free template JSON file for users to fill & import.
 */
export function serializeRelayTemplateJson(protocol: RelayProtocol = 'openai-chat'): string {
  const sample = {
    schema: RELAY_CONFIG_SCHEMA,
    name: 'My Unlocked Relay API',
    protocol,
    baseUrl:
      protocol === 'custom-json'
        ? 'https://your-custom-gateway.example.com/api/edit-layer'
        : 'https://your-relay.example.com',
    model: '',
    apiKey: '',
    authHeader: '',
    customHeaders: {},
    notes:
      'Protocols: openai-chat | gemini-native | openai-images | custom-json. Leave model freeform for any provider. Credentials stay in page memory only.',
  };
  return JSON.stringify(sample, null, 2);
}

export function aspectRatioToApiString(
  ratio: AspectRatioId,
  customWidthMm?: number,
  customHeightMm?: number
): string {
  if (ratio === '1:1') return '1:1';
  if (ratio === '2:3' || ratio === '64:100') return '2:3';
  if (ratio === '3:4') return '3:4';
  if (ratio === '9:20' || ratio === '9:19.5' || ratio === '9:16') return '9:16';
  if (ratio === '16:9' || ratio === '16:10') return '16:9';
  if (ratio === '21:9') return '21:9';
  if (ratio === 'custom' && customWidthMm && customHeightMm && customHeightMm > 0) {
    const r = customWidthMm / customHeightMm;
    if (r >= 2.0) return '21:9';
    if (r >= 1.45) return '16:9';
    if (r >= 0.9) return '1:1';
    if (r >= 0.7) return '3:4';
    if (r >= 0.6) return '2:3';
    return '9:16';
  }
  return '3:4';
}

/**
 * Returns editable starting seed prompts for 4 internal depth planes.
 * Designed strictly as open, editable blueprints—users and AI planners can rewrite
 * roles, element assignments, Z-offsets, and prompts freely without framework lock-in.
 */
export function buildBanana3LayerPrompts(
  preset: SplitPresetId,
  aspectRatio: AspectRatioId,
  creativeDirection = '',
  customWidthMm?: number,
  customHeightMm?: number
): SplitLayerPlanItem[] {
  const direction = creativeDirection.trim();
  const directionClause = direction ? ` Creative direction: ${direction}.` : '';
  const apiRatio = aspectRatioToApiString(aspectRatio, customWidthMm, customHeightMm);

  const rgbaRule =
    'Output a clean PNG with genuine transparent alpha background (no solid fill, no white/black box, no checkerboard).';
  const alignmentRule = `Maintain consistent framing (${apiRatio}), lighting, art style, and spatial registration across layers.`;

  if (preset === 'freeform') {
    return [
      {
        layerKey: 'l1',
        role: 'Far Atmosphere & Rear Depth',
        zOffset: 0,
        prompt: `Autonomously extract or paint the farthest translucent background atmosphere, light rays, sky/water wash, or subtle rear environmental depth from the reference image.${directionClause} Keep generous open transparent space so the acrylic card stays luminous and clear. ${rgbaRule} ${alignmentRule}`,
      },
      {
        layerKey: 'l2',
        role: 'Mid-Rear Split Elements',
        zOffset: 0,
        prompt: `Use your artistic judgment to isolate secondary elements sitting immediately behind the main subject (flowing hair back-strands, tails, capes, wings, ribbons, foliage, architecture, or trailing effects).${directionClause} Leave the central subject area open for clean internal layering. ${rgbaRule} ${alignmentRule}`,
      },
      {
        layerKey: 'l3',
        role: 'Primary Hero Subject',
        zOffset: 0,
        prompt: `Isolate the primary focal subject cleanly in crisp detail with faithful lineart, expression, and palette.${directionClause} Remove background, detached rear elements, and separate foreground accents cleanly. ${rgbaRule} ${alignmentRule}`,
      },
      {
        layerKey: 'l4',
        role: 'Near Foreground Dynamic Accents',
        zOffset: 0,
        prompt: `Creatively extract or compose delicate foreground depth elements (floating sparkles, petals, companions, droplets, charms, or framing details) placed tastefully along open margins without obscuring the subject's face or bottom typography.${directionClause} ${rgbaRule} ${alignmentRule}`,
      },
    ];
  }

  if (preset === 'scene-25d') {
    return [
      {
        layerKey: 'l1',
        role: 'Far Horizon Plate',
        zOffset: 0,
        prompt: `Create Layer 1 (Far Background Plate) for a 2.5D parallax scene.${directionClause} Remove the main subject, midground objects, close foreground framing props, cast shadows, and logos; seamlessly inpaint the continuous far backdrop. ${alignmentRule}`,
      },
      {
        layerKey: 'l2',
        role: 'Midground Environment',
        zOffset: 0,
        prompt: `Extract ONLY Layer 2 (Midground Environment & Rear Decor behind the subject).${directionClause} Keep midground structures, foliage, waves, or trailing aura while removing the far sky, main subject, and near foreground props. ${rgbaRule} ${alignmentRule}`,
      },
      {
        layerKey: 'l3',
        role: 'Hero Subject Cutout',
        zOffset: 0,
        prompt: `Isolate ONLY Layer 3 (Primary Subject) in crisp HD detail with zero ground shadow.${directionClause} Remove all background, midground, and detached foreground objects completely. ${rgbaRule} ${alignmentRule}`,
      },
      {
        layerKey: 'l4',
        role: 'Near Foreground Framing',
        zOffset: 0,
        prompt: `Extract ONLY Layer 4 (Near Foreground Framing Elements & Floating Micro-Details) around the outer edges for dramatic 3D parallax, leaving the central area clear and unobstructed.${directionClause} ${rgbaRule} ${alignmentRule}`,
      },
    ];
  }

  // 'acrylic-popout': Collector transparent acrylic card seed
  return [
    {
      layerKey: 'l1',
      role: 'Translucent Ambient Caustics',
      zOffset: 0,
      prompt: `Paint delicate translucent ambient light caustics or soft thematic atmosphere matching the reference palette, keeping at least 70% of the canvas crystal-clear transparent.${directionClause} Remove the main character completely. ${rgbaRule} ${alignmentRule}`,
    },
    {
      layerKey: 'l2',
      role: 'Detached Rear Elements',
      zOffset: 0,
      prompt: `Separate ONLY the rear flowing elements behind the subject's body (such as tail, wings, ribbons, cape, or swirling water/wind arcs) in the exact art style of the reference.${directionClause} Leave an open center gap behind the main torso. ${rgbaRule} ${alignmentRule}`,
    },
    {
      layerKey: 'l3',
      role: 'Hero Character Cutout',
      zOffset: 0,
      prompt: `Extract the ultra-crisp HD hero subject cutout preserving every detail of face, hair, outfit, and lineart with zero background or cast shadow.${directionClause} ${rgbaRule} ${alignmentRule}`,
    },
    {
      layerKey: 'l4',
      role: 'Floating Side Accents',
      zOffset: 0,
      prompt: `Compose 3–4 refined, small-scale floating thematic accents (mini mascots, charms, droplets, or sparkles) hovering gracefully along the open side margins, leaving the top header, center subject face, and bottom profile zone completely empty.${directionClause} ${rgbaRule} ${alignmentRule}`,
    },
  ];
}

/**
 * Parses an open `parapane.split-plan.v1` JSON plan (from AI autonomous planning or external agents).
 */
export function parseSplitPlanJson(rawJson: string): SplitPlanParseResult | SplitPlanParseError {
  const cleaned = rawJson
    .trim()
    .replace(/^```(?:json)?\s*/i, '')
    .replace(/\s*```$/i, '')
    .trim();

  let parsed: unknown;
  try {
    parsed = JSON.parse(cleaned);
  } catch {
    // Attempt extracting the outermost JSON object from conversational LLM output
    const start = cleaned.indexOf('{');
    const end = cleaned.lastIndexOf('}');
    if (start >= 0 && end > start) {
      try {
        parsed = JSON.parse(cleaned.slice(start, end + 1));
      } catch {
        return { ok: false, error: 'Invalid split-plan JSON format' };
      }
    } else {
      return { ok: false, error: 'Invalid split-plan JSON format' };
    }
  }

  if (!parsed || typeof parsed !== 'object' || Array.isArray(parsed)) {
    return { ok: false, error: 'Split plan must be a JSON object' };
  }

  const obj = parsed as Record<string, unknown>;
  const rawLayers = Array.isArray(obj.layers) ? obj.layers : [];
  if (rawLayers.length === 0) {
    return { ok: false, error: 'Split plan must include a non-empty "layers" array' };
  }

  const mapped = new Map<LayerKey, SplitLayerPlanItem>();
  for (const item of rawLayers) {
    if (!item || typeof item !== 'object') continue;
    const rec = item as Record<string, unknown>;
    const rawKey = String(rec.layerKey ?? rec.id ?? rec.layer ?? '').toLowerCase().trim() as LayerKey;
    if (!ALL_LAYER_KEYS.includes(rawKey)) continue;
    const prompt = String(rec.prompt ?? '').trim();
    if (!prompt) continue;
    const role = String(rec.role ?? rec.name ?? rawKey.toUpperCase()).trim().slice(0, 60);
    const rawZ = Number(rec.zOffset ?? rec.z_offset ?? 0);
    const zOffset = Number.isFinite(rawZ) ? Math.max(-16, Math.min(16, Math.round(rawZ))) : 0;
    const rationale = typeof rec.rationale === 'string' ? rec.rationale.trim().slice(0, 200) : undefined;
    mapped.set(rawKey, { layerKey: rawKey, role, zOffset, prompt, rationale });
  }

  if (mapped.size === 0) {
    return { ok: false, error: 'No valid l1–l4 layer entries with prompts found in split plan' };
  }

  const defaults = buildBanana3LayerPrompts('freeform', '64:100');
  const layers = ALL_LAYER_KEYS.map(
    (k) => mapped.get(k) ?? defaults.find((d) => d.layerKey === k)!
  );

  const rawFx = String(obj.recommendedFx ?? obj.fx ?? '').trim() as ParticleFxId;
  const recommendedFx = VALID_FX.includes(rawFx) ? rawFx : undefined;

  let recommendedCopy: Partial<CardCopy> | undefined;
  if (obj.recommendedCopy && typeof obj.recommendedCopy === 'object' && !Array.isArray(obj.recommendedCopy)) {
    const c = obj.recommendedCopy as Record<string, unknown>;
    recommendedCopy = {};
    if (typeof c.title === 'string' && c.title.trim()) recommendedCopy.title = c.title.trim().slice(0, 40);
    if (typeof c.subtitle === 'string' && c.subtitle.trim()) recommendedCopy.subtitle = c.subtitle.trim().slice(0, 60);
    if (typeof c.quote === 'string' && c.quote.trim()) recommendedCopy.quote = c.quote.trim().slice(0, 90);
    if (typeof c.tag === 'string' && c.tag.trim()) recommendedCopy.tag = c.tag.trim().slice(0, 40);
    if (typeof c.stamp === 'string' && c.stamp.trim()) recommendedCopy.stamp = c.stamp.trim().slice(0, 12);
    if (Object.keys(recommendedCopy).length === 0) recommendedCopy = undefined;
  }

  return {
    ok: true,
    plan: {
      schema: SPLIT_PLAN_SCHEMA,
      creativeConcept:
        typeof obj.creativeConcept === 'string' ? obj.creativeConcept.trim().slice(0, 260) : undefined,
      recommendedFx,
      recommendedCopy,
      layers,
    },
  };
}

export function serializeSplitPlanJson(
  layers: SplitLayerPlanItem[],
  creativeConcept = '',
  recommendedFx?: ParticleFxId
): string {
  const payload: ParaPaneSplitPlan = {
    schema: SPLIT_PLAN_SCHEMA,
    ...(creativeConcept.trim() ? { creativeConcept: creativeConcept.trim() } : {}),
    ...(recommendedFx ? { recommendedFx } : {}),
    layers,
  };
  return JSON.stringify(payload, null, 2);
}

/**
 * Exports a reusable Banana3 / Agent-ready prompts.md file from either custom edited
 * layer blueprints or a starting preset (works 100% offline without an API key).
 */
export function exportBanana3PromptsMarkdown(
  presetOrSpecs: SplitPresetId | SplitLayerPlanItem[],
  aspectRatio: AspectRatioId,
  creativeDirection = '',
  customWidthMm?: number,
  customHeightMm?: number
): string {
  const specs = Array.isArray(presetOrSpecs)
    ? presetOrSpecs
    : buildBanana3LayerPrompts(presetOrSpecs, aspectRatio, creativeDirection, customWidthMm, customHeightMm);

  const tableRows = specs
    .map(
      (s) =>
        `| \`${s.layerKey.toUpperCase()}\` | ${s.role} | \`${s.zOffset > 0 ? `+${s.zOffset}` : s.zOffset}px\` |`
    )
    .join('\n');

  const sections = specs
    .map(
      (s) =>
        `### ${s.layerKey.toUpperCase()} — ${s.role}\n${
          s.rationale ? `\n> ${s.rationale}\n` : ''
        }\n\`\`\`text\n${s.prompt}\n\`\`\``
    )
    .join('\n\n');

  return `# ParaPane — Open AI Depth Decomposition Prompts

> Aspect Ratio: \`${aspectRatioToApiString(aspectRatio, customWidthMm, customHeightMm)}\` · Schema: \`${SPLIT_PLAN_SCHEMA}\`

## Depth Layer Blueprint

| Layer | Role | Z-Offset |
| :--- | :--- | :---: |
${tableRows}

## Per-Layer Image Editing Prompts

${sections}
`;
}

const SAFE_IMAGE_DATA_URI_RE = /^data:image\/(png|jpeg|jpg|webp|gif);base64,[A-Za-z0-9+/=\s]+$/i;
const SAFE_HTTPS_URL_RE = /^https:\/\/[^\s)"'<>]+$/i;
const SAFE_LOCAL_HTTP_URL_RE = /^http:\/\/(?:localhost|127\.0\.0\.1)(?::\d+)?\/[^\s)"'<>]+$/i;

export function isSafeGeneratedImageSource(src: string): boolean {
  const trimmed = src.trim();
  if (SAFE_IMAGE_DATA_URI_RE.test(trimmed)) return true;
  if (SAFE_HTTPS_URL_RE.test(trimmed)) return true;
  if (SAFE_LOCAL_HTTP_URL_RE.test(trimmed)) return true;
  return false;
}

/**
 * Extracts a safe raster image Data URL or https/localhost URL from any supported
 * protocol response payload, including flexible `custom-json` webhook responses.
 */
export function extractImageFromRelayResponse(
  protocol: RelayProtocol,
  payload: unknown
): string | null {
  if (!payload || typeof payload !== 'object') return null;
  const obj = payload as Record<string, unknown>;

  if (protocol === 'custom-json') {
    const directCandidates: unknown[] = [
      obj.image,
      obj.url,
      obj.imageUrl,
      obj.image_url,
      obj.output,
      Array.isArray(obj.output) ? obj.output[0] : undefined,
      obj.result,
    ];
    for (const c of directCandidates) {
      if (typeof c === 'string') {
        if (isSafeGeneratedImageSource(c)) return c.trim();
        if (/^[A-Za-z0-9+/=\s]{64,}$/.test(c.trim())) {
          const uri = `data:image/png;base64,${c.replace(/\s+/g, '')}`;
          if (isSafeGeneratedImageSource(uri)) return uri;
        }
      }
    }
    if (typeof obj.b64_json === 'string') {
      const uri = `data:image/png;base64,${obj.b64_json.replace(/\s+/g, '')}`;
      if (isSafeGeneratedImageSource(uri)) return uri;
    }
    // Fall through to standard shapes if custom gateway wraps OpenAI or Gemini payloads
    return (
      extractImageFromRelayResponse('openai-images', payload) ??
      extractImageFromRelayResponse('openai-chat', payload) ??
      extractImageFromRelayResponse('gemini-native', payload)
    );
  }

  if (protocol === 'gemini-native') {
    const candidates = Array.isArray(obj.candidates) ? obj.candidates : [];
    for (const cand of candidates) {
      const parts = (cand as { content?: { parts?: unknown[] } })?.content?.parts;
      if (!Array.isArray(parts)) continue;
      for (const part of parts) {
        const p = part as {
          inlineData?: { mimeType?: string; data?: string };
          inline_data?: { mime_type?: string; data?: string };
        };
        const inline = p.inlineData ?? p.inline_data;
        if (inline?.data) {
          const mime =
            (p.inlineData?.mimeType ?? p.inline_data?.mime_type ?? 'image/png').toLowerCase();
          if (/^image\/(png|jpeg|jpg|webp|gif)$/.test(mime)) {
            const uri = `data:${mime};base64,${inline.data.replace(/\s+/g, '')}`;
            if (isSafeGeneratedImageSource(uri)) return uri;
          }
        }
      }
    }
    return null;
  }

  if (protocol === 'openai-images') {
    const data = Array.isArray(obj.data) ? obj.data : [];
    const first = data[0] as { b64_json?: string; url?: string } | undefined;
    if (first?.b64_json) {
      const uri = `data:image/png;base64,${first.b64_json.replace(/\s+/g, '')}`;
      return isSafeGeneratedImageSource(uri) ? uri : null;
    }
    if (first?.url && isSafeGeneratedImageSource(first.url)) {
      return first.url;
    }
    return null;
  }

  // 'openai-chat' multimodal response formats
  const choices = Array.isArray(obj.choices) ? obj.choices : [];
  const message = (choices[0] as { message?: Record<string, unknown> } | undefined)?.message;
  if (!message) return null;

  if (Array.isArray(message.images)) {
    for (const item of message.images) {
      const imgUrl =
        typeof item === 'string'
          ? item
          : (item as { image_url?: { url?: string }; url?: string })?.image_url?.url ??
            (item as { url?: string })?.url;
      if (imgUrl && isSafeGeneratedImageSource(imgUrl)) return imgUrl;
    }
  }

  if (Array.isArray(message.content)) {
    for (const part of message.content) {
      const url = (part as { image_url?: { url?: string } })?.image_url?.url;
      if (url && isSafeGeneratedImageSource(url)) return url;
    }
  }

  if (typeof message.content === 'string') {
    const text = message.content;
    const dataMatch = text.match(/data:image\/(?:png|jpeg|jpg|webp|gif);base64,[A-Za-z0-9+/=]+/i);
    if (dataMatch && isSafeGeneratedImageSource(dataMatch[0])) {
      return dataMatch[0];
    }
    const mdMatch = text.match(/!\[[^\]]*]\((https?:\/\/[^)\s]+)\)/i);
    if (mdMatch?.[1] && isSafeGeneratedImageSource(mdMatch[1])) {
      return mdMatch[1];
    }
    const bareUrlMatch = text.match(/https?:\/\/[^\s"'<>]+\.(?:png|jpg|jpeg|webp)(?:\?[^\s"'<>]*)?/i);
    if (bareUrlMatch && isSafeGeneratedImageSource(bareUrlMatch[0])) {
      return bareUrlMatch[0];
    }
  }

  return null;
}

function extractTextFromRelayResponse(protocol: RelayProtocol, payload: unknown): string | null {
  if (!payload || typeof payload !== 'object') return null;
  const obj = payload as Record<string, unknown>;

  if (protocol === 'gemini-native') {
    const candidates = Array.isArray(obj.candidates) ? obj.candidates : [];
    const parts = (candidates[0] as { content?: { parts?: unknown[] } } | undefined)?.content?.parts;
    if (Array.isArray(parts)) {
      const texts = parts
        .map((p) => (typeof (p as { text?: unknown }).text === 'string' ? (p as { text: string }).text : ''))
        .filter(Boolean);
      if (texts.length > 0) return texts.join('\n');
    }
  }

  const choices = Array.isArray(obj.choices) ? obj.choices : [];
  const msg = (choices[0] as { message?: { content?: unknown } } | undefined)?.message;
  if (typeof msg?.content === 'string' && msg.content.trim()) return msg.content;
  if (Array.isArray(msg?.content)) {
    const texts = msg.content
      .map((p) => (typeof (p as { text?: unknown }).text === 'string' ? (p as { text: string }).text : ''))
      .filter(Boolean);
    if (texts.length > 0) return texts.join('\n');
  }

  if (typeof obj.text === 'string') return obj.text;
  if (typeof obj.plan === 'object' && obj.plan) return JSON.stringify(obj.plan);
  if (Array.isArray(obj.layers)) return JSON.stringify(obj);
  return null;
}

function buildAuthHeaders(profile: RelayApiProfile, includeJsonContentType: boolean): Record<string, string> {
  const headers: Record<string, string> = {};
  if (includeJsonContentType) headers['Content-Type'] = 'application/json';
  if (profile.customHeaders) {
    Object.assign(headers, sanitizeCustomHeaders(profile.customHeaders));
  }

  const apiKey = profile.apiKey.trim();
  const customAuthHeader = (profile.authHeader ?? '').trim();
  if (apiKey) {
    if (customAuthHeader && /^[A-Za-z0-9-]+$/.test(customAuthHeader)) {
      headers[customAuthHeader] =
        customAuthHeader.toLowerCase() === 'authorization' && !apiKey.startsWith('Bearer ')
          ? `Bearer ${apiKey}`
          : apiKey;
    } else if (profile.protocol === 'gemini-native') {
      headers['x-goog-api-key'] = apiKey;
      if (!profile.baseUrl.includes('googleapis.com')) {
        headers.Authorization = `Bearer ${apiKey}`;
      }
    } else {
      headers.Authorization = `Bearer ${apiKey}`;
    }
  }
  return headers;
}

export async function normalizeSourceImageForRelay(
  src: string,
  maxDim = 1024
): Promise<{ dataUrl: string; base64: string; mimeType: string; blob: Blob }> {
  const img = await loadImageElement(src);
  const ratio = Math.min(1, maxDim / Math.max(img.width, img.height));
  const w = Math.max(1, Math.round(img.width * ratio));
  const h = Math.max(1, Math.round(img.height * ratio));

  const canvas = document.createElement('canvas');
  canvas.width = w;
  canvas.height = h;
  const ctx = canvas.getContext('2d')!;
  ctx.drawImage(img, 0, 0, w, h);

  const dataUrl = canvas.toDataURL('image/png');
  const base64 = dataUrl.split(',')[1] ?? '';
  const blob = await new Promise<Blob>((resolve, reject) => {
    canvas.toBlob((b) => (b ? resolve(b) : reject(new Error('Failed to encode source image'))), 'image/png');
  });

  return { dataUrl, base64, mimeType: 'image/png', blob };
}

export async function ensureLayerTransparency(
  imageSrc: string,
  layerKey: LayerKey
): Promise<{ processedUrl: string; nativeAlpha: boolean }> {
  try {
    const img = await loadImageElement(imageSrc);
    const maxDim = 1080;
    const ratio = Math.min(1, maxDim / Math.max(img.width, img.height));
    const w = Math.max(1, Math.round(img.width * ratio));
    const h = Math.max(1, Math.round(img.height * ratio));

    const canvas = document.createElement('canvas');
    canvas.width = w;
    canvas.height = h;
    const ctx = canvas.getContext('2d', { willReadFrequently: true });
    if (!ctx) return { processedUrl: imageSrc, nativeAlpha: false };

    ctx.drawImage(img, 0, 0, w, h);
    const imgData = ctx.getImageData(0, 0, w, h);
    const d = imgData.data;

    const cornerIndices = [
      0,
      (w - 1) * 4,
      (h - 1) * w * 4,
      ((h - 1) * w + (w - 1)) * 4,
    ];
    const transparentCorners = cornerIndices.filter((idx) => d[idx + 3] < 24).length;

    if (transparentCorners >= 3) {
      return { processedUrl: canvas.toDataURL('image/png'), nativeAlpha: true };
    }

    const mode = layerKey === 'l1' ? 'luminance' : 'flood-fill';
    const matted = applyAlphaMattingToPixels(d, w, h, {
      mode,
      tolerance: layerKey === 'l1' ? 22 : 24,
      feather: true,
    });
    imgData.data.set(matted);
    ctx.putImageData(imgData, 0, 0);
    return { processedUrl: canvas.toDataURL('image/png'), nativeAlpha: false };
  } catch {
    return { processedUrl: imageSrc, nativeAlpha: false };
  }
}

export class RelayRateLimitError extends Error {
  status: number;
  constructor(status: number, message: string) {
    super(message);
    this.name = 'RelayRateLimitError';
    this.status = status;
  }
}

/**
 * Autonomous AI Creative Director: asks the user's unlocked multimodal model to inspect
 * the artwork and freely invent a bespoke 4-layer internal decomposition plan (roles,
 * Z-offsets, artwork-specific image-editing prompts, and optional card metadata).
 */
export async function testRelayConnection(
  profile: RelayApiProfile,
  signal?: AbortSignal
): Promise<{ ok: true; detail: string } | { ok: false; error: string }> {
  const urlCheck = validateRelayBaseUrl(profile.baseUrl);
  if (!urlCheck.ok) return { ok: false, error: urlCheck.error };
  const baseUrl = urlCheck.normalized;

  try {
    let endpoint = baseUrl;
    let method: 'GET' | 'POST' = 'GET';
    let body: string | undefined;

    if (profile.protocol === 'gemini-native') {
      endpoint = baseUrl.includes('/v1beta')
        ? `${baseUrl}/models`
        : `${baseUrl}/v1beta/models`;
    } else if (profile.protocol === 'custom-json') {
      method = 'POST';
      body = JSON.stringify({ mode: 'ping', model: profile.model.trim() || undefined });
    } else {
      endpoint = baseUrl.endsWith('/v1') ? `${baseUrl}/models` : `${baseUrl}/v1/models`;
    }

    const res = await fetch(endpoint, {
      method,
      headers: buildAuthHeaders(profile, Boolean(body)),
      body,
      signal,
    });
    if (res.ok) {
      return { ok: true, detail: `HTTP ${res.status} OK` };
    }
    const text = (await res.text().catch(() => '')).slice(0, 140);
    return { ok: false, error: `HTTP ${res.status}${text ? `: ${text}` : ''}` };
  } catch (err) {
    return { ok: false, error: err instanceof Error ? err.message : 'Network error' };
  }
}

/**
 * Autonomous AI Creative Director: asks the user's unlocked multimodal model to inspect
 * the artwork and freely invent a bespoke 4-layer internal decomposition plan (roles,
 * Z-offsets, artwork-specific image-editing prompts, and optional card metadata).
 */
export async function planLayersAutonomouslyViaRelay(
  profile: RelayApiProfile,
  source: { dataUrl: string; base64: string; mimeType: string },
  aspectRatio: AspectRatioId,
  creativeDirection = '',
  signal?: AbortSignal,
  customWidthMm?: number,
  customHeightMm?: number
): Promise<ParaPaneSplitPlan> {
  const eff = resolveEffectivePlannerProfile(profile);
  const urlCheck = validateRelayBaseUrl(eff.baseUrl);
  if (!urlCheck.ok) throw new Error(urlCheck.error);
  const baseUrl = urlCheck.normalized;

  if (eff.protocol === 'openai-images') {
    throw new Error('Autonomous planning requires a multimodal text/JSON endpoint (openai-chat, gemini-native, or custom-json)');
  }

  const model = eff.model.trim();
  if (!model && eff.protocol !== 'custom-json') {
    throw new Error('Model ID is required');
  }

  const resolvedRatioStr = aspectRatioToApiString(aspectRatio, customWidthMm, customHeightMm);
  const plannerPrompt = `You are an autonomous 3D parallax art director for ParaPane, a crystal-clear 3mm transparent acrylic card studio.
Inspect the attached image and use your full creative initiative to design a bespoke 4-layer internal depth decomposition (l1 far background/atmosphere, l2 mid-rear split elements behind the subject, l3 primary focal subject, l4 dynamic near-foreground accents) that maximizes spatial depth-of-field while keeping the transparent card uncluttered and crystal clear.
${creativeDirection.trim() ? `User creative intent: ${creativeDirection.trim()}` : 'No rigid constraints—analyze what makes this specific artwork special and decide the most delightful elements to separate into each plane.'}
Target card aspect ratio: ${resolvedRatioStr}.

Return ONLY valid JSON matching this schema:
{
  "schema": "parapane.split-plan.v1",
  "creativeConcept": "Short 1-sentence artistic depth strategy",
  "recommendedFx": "none | fairy_motes | stars | embers | rain",
  "recommendedCopy": {
    "title": "Short card title matching artwork",
    "subtitle": "SHORT ENGLISH SUBTITLE",
    "quote": "Short poetic one-line caption"
  },
  "layers": [
    {
      "layerKey": "l1",
      "role": "Custom role name for L1",
      "zOffset": 0,
      "rationale": "Why these elements belong in far depth",
      "prompt": "Detailed pixel-locked transparent RGBA PNG editing prompt for L1"
    },
    { "layerKey": "l2", "role": "...", "zOffset": 0, "rationale": "...", "prompt": "..." },
    { "layerKey": "l3", "role": "...", "zOffset": 0, "rationale": "...", "prompt": "..." },
    { "layerKey": "l4", "role": "...", "zOffset": 0, "rationale": "...", "prompt": "..." }
  ]
}`;

  const headers = buildAuthHeaders(eff, true);
  let response: Response;

  if (eff.protocol === 'gemini-native') {
    const endpoint = baseUrl.includes('/v1beta')
      ? `${baseUrl}/models/${encodeURIComponent(model)}:generateContent`
      : `${baseUrl}/v1beta/models/${encodeURIComponent(model)}:generateContent`;

    response = await fetch(endpoint, {
      method: 'POST',
      headers,
      signal,
      body: JSON.stringify({
        contents: [
          {
            role: 'user',
            parts: [
              { text: plannerPrompt },
              { inlineData: { mimeType: source.mimeType, data: source.base64 } },
            ],
          },
        ],
        generationConfig: { responseMimeType: 'application/json' },
      }),
    });
  } else if (eff.protocol === 'custom-json') {
    response = await fetch(baseUrl, {
      method: 'POST',
      headers,
      signal,
      body: JSON.stringify({
        mode: 'plan-layers',
        model: model || undefined,
        aspectRatio: resolvedRatioStr,
        creativeDirection,
        prompt: plannerPrompt,
        image: source.dataUrl,
        imageBase64: source.base64,
        mimeType: source.mimeType,
      }),
    });
  } else {
    const endpoint = baseUrl.endsWith('/v1')
      ? `${baseUrl}/chat/completions`
      : `${baseUrl}/v1/chat/completions`;

    response = await fetch(endpoint, {
      method: 'POST',
      headers,
      signal,
      body: JSON.stringify({
        model,
        messages: [
          {
            role: 'user',
            content: [
              { type: 'text', text: plannerPrompt },
              { type: 'image_url', image_url: { url: source.dataUrl } },
            ],
          },
        ],
      }),
    });
  }

  if (response.status === 429 || response.status === 503) {
    throw new RelayRateLimitError(response.status, `HTTP ${response.status}: Rate limit reached`);
  }
  if (!response.ok) {
    const detail = (await response.text().catch(() => '')).slice(0, 180);
    throw new Error(`HTTP ${response.status}${detail ? `: ${detail}` : ''}`);
  }

  const json = (await response.json()) as unknown;
  const text = extractTextFromRelayResponse(eff.protocol, json);
  if (!text) {
    throw new Error('No plan text/JSON returned by API');
  }
  const parsed = parseSplitPlanJson(text);
  if (!parsed.ok) {
    throw new Error(parsed.error);
  }
  return parsed.plan;
}

/**
 * Calls the user's unlocked custom relay API to generate/extract one depth layer.
 */
export async function generateLayerViaRelay(
  profile: RelayApiProfile,
  source: { dataUrl: string; base64: string; mimeType: string; blob: Blob },
  spec: SplitLayerPlanItem,
  aspectRatio: AspectRatioId,
  signal?: AbortSignal,
  customWidthMm?: number,
  customHeightMm?: number
): Promise<{ rawUrl: string; processedUrl: string; nativeAlpha: boolean }> {
  const urlCheck = validateRelayBaseUrl(profile.baseUrl);
  if (!urlCheck.ok) {
    throw new Error(urlCheck.error);
  }
  const baseUrl = urlCheck.normalized;
  const model = profile.model.trim();
  if (!model && profile.protocol !== 'custom-json') {
    throw new Error('Model ID is required');
  }
  const apiRatio = aspectRatioToApiString(aspectRatio, customWidthMm, customHeightMm);

  let response: Response;

  if (profile.protocol === 'custom-json') {
    response = await fetch(baseUrl, {
      method: 'POST',
      headers: buildAuthHeaders(profile, true),
      signal,
      body: JSON.stringify({
        mode: 'generate-layer',
        model: model || undefined,
        layerKey: spec.layerKey,
        role: spec.role,
        zOffset: spec.zOffset,
        aspectRatio: apiRatio,
        prompt: spec.prompt,
        image: source.dataUrl,
        imageBase64: source.base64,
        mimeType: source.mimeType,
      }),
    });
  } else if (profile.protocol === 'gemini-native') {
    const endpoint = baseUrl.includes('/v1beta')
      ? `${baseUrl}/models/${encodeURIComponent(model)}:generateContent`
      : `${baseUrl}/v1beta/models/${encodeURIComponent(model)}:generateContent`;

    response = await fetch(endpoint, {
      method: 'POST',
      headers: buildAuthHeaders(profile, true),
      signal,
      body: JSON.stringify({
        contents: [
          {
            role: 'user',
            parts: [
              { text: spec.prompt },
              {
                inlineData: {
                  mimeType: source.mimeType,
                  data: source.base64,
                },
              },
            ],
          },
        ],
        generationConfig: {
          responseModalities: ['IMAGE'],
          imageConfig: {
            aspectRatio: apiRatio,
          },
        },
      }),
    });
  } else if (profile.protocol === 'openai-images') {
    const endpoint = baseUrl.endsWith('/v1')
      ? `${baseUrl}/images/edits`
      : `${baseUrl}/v1/images/edits`;

    const form = new FormData();
    form.append('model', model);
    form.append('prompt', spec.prompt);
    form.append('image', source.blob, 'source.png');
    form.append('background', 'transparent');
    form.append('response_format', 'b64_json');

    response = await fetch(endpoint, {
      method: 'POST',
      headers: buildAuthHeaders(profile, false),
      signal,
      body: form,
    });
  } else {
    const endpoint = baseUrl.endsWith('/v1')
      ? `${baseUrl}/chat/completions`
      : `${baseUrl}/v1/chat/completions`;

    response = await fetch(endpoint, {
      method: 'POST',
      headers: buildAuthHeaders(profile, true),
      signal,
      body: JSON.stringify({
        model,
        modalities: ['image', 'text'],
        messages: [
          {
            role: 'user',
            content: [
              { type: 'text', text: spec.prompt },
              { type: 'image_url', image_url: { url: source.dataUrl } },
            ],
          },
        ],
      }),
    });
  }

  if (response.status === 429 || response.status === 503) {
    throw new RelayRateLimitError(
      response.status,
      `HTTP ${response.status}: Relay rate limit or capacity reached (fail-fast)`
    );
  }

  if (!response.ok) {
    let detail = '';
    try {
      const errText = await response.text();
      detail = errText.slice(0, 180);
    } catch {
      // ignore
    }
    throw new Error(`HTTP ${response.status}${detail ? `: ${detail}` : ''}`);
  }

  const json = (await response.json()) as unknown;
  const rawUrl = extractImageFromRelayResponse(profile.protocol, json);
  if (!rawUrl) {
    throw new Error('No image returned in relay response');
  }

  const { processedUrl, nativeAlpha } = await ensureLayerTransparency(rawUrl, spec.layerKey);
  return { rawUrl, processedUrl, nativeAlpha };
}
