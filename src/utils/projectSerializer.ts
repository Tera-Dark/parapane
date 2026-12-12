import type {
  AspectRatioId,
  CardProjectState,
  CoatingId,
  LayerKey,
  Locale,
  ParaPaneProjectFile,
  SceneId,
  TemplateId,
} from '../types/card';

const VALID_SCENES: SceneId[] = ['blinds', 'abyss', 'lighttable', 'concrete', 'botanical'];
const VALID_TEMPLATES: TemplateId[] = ['specimen', 'magazine', 'ticket', 'journal', 'polaroid', 'minimal'];
const VALID_COATINGS: CoatingId[] = ['holo', 'clear', 'glitter', 'gold', 'prism'];
const VALID_ASPECTS: AspectRatioId[] = [
  '64:100',
  '2:3',
  '3:4',
  '1:1',
  '9:20',
  '9:19.5',
  '9:16',
  '16:9',
  '16:10',
  '21:9',
  'custom',
];
const VALID_FX = ['none', 'fairy_motes', 'stars', 'embers', 'rain'] as const;

export const PROJECT_SCHEMA = 'parapane.project.v1' as const;

export function createBlankCardProject(locale: Locale = 'zh'): CardProjectState {
  const makeLayer = (id: LayerKey) => ({
    id,
    visible: true,
    scale: 1,
    offsetX: 0,
    offsetY: 0,
    rotation: 0,
    opacity: id === 'l1' ? 0.85 : 1,
    alphaMode: (id === 'l3' ? 'flood-fill' : 'luminance') as 'flood-fill' | 'luminance',
    tolerance: id === 'l3' ? 28 : 22,
    feather: true,
    edgeChoke: 0,
    blend: 'normal' as const,
    zOffset: 0,
    sourceUrl: null,
    processedUrl: null,
    fileName: null,
  });

  return {
    scene: 'lighttable',
    template: 'specimen',
    coating: 'holo',
    samplePackId: null,
    copy:
      locale === 'zh'
        ? {
            title: '新透卡作品',
            subtitle: 'PARAPANE · CUSTOM CARD',
            quote: '在这里写下角色简介、设定语录或收藏编号',
            tag: 'ED.01 · 3MM ACRYLIC',
            stamp: '原创',
            accentColor: '#1F356B',
          }
        : {
            title: 'Untitled Card',
            subtitle: 'PARAPANE · CUSTOM CARD',
            quote: 'Write your character note, edition info, or caption here',
            tag: 'ED.01 · 3MM ACRYLIC',
            stamp: 'CUSTOM',
            accentColor: '#1F356B',
          },
    craft: {
      aspectRatio: '64:100',
      customWidthMm: 70,
      customHeightMm: 100,
      depth: 1.2,
      radius: 20,
      borderThick: 1.5,
      hole: false,
      grommet: 'silver',
      fx: 'fairy_motes',
      livingMotion: true,
      pureMode: false,
    },
    layers: {
      l1: makeLayer('l1'),
      l2: makeLayer('l2'),
      l3: makeLayer('l3'),
      l4: makeLayer('l4'),
    },
    customBehindSvg: null,
    customFrontSvg: null,
  };
}

export function serializeProject(state: CardProjectState, now = new Date()): ParaPaneProjectFile {
  const stripLayer = (key: LayerKey) => {
    const l = state.layers[key];
    return {
      id: l.id,
      ...(l.customName ? { customName: l.customName } : {}),
      visible: l.visible,
      scale: l.scale,
      offsetX: l.offsetX,
      offsetY: l.offsetY,
      rotation: l.rotation,
      opacity: l.opacity,
      alphaMode: l.alphaMode,
      tolerance: l.tolerance,
      feather: l.feather,
      ...(typeof l.edgeChoke === 'number' && l.edgeChoke > 0 ? { edgeChoke: l.edgeChoke } : {}),
      blend: l.blend,
      zOffset: l.zOffset,
      sourceUrl: l.sourceUrl,
      fileName: l.fileName,
    };
  };

  return {
    schema: PROJECT_SCHEMA,
    exportedAt: now.toISOString(),
    scene: state.scene,
    template: state.template,
    coating: state.coating,
    samplePackId: state.samplePackId,
    copy: { ...state.copy },
    craft: { ...state.craft },
    layers: {
      l1: stripLayer('l1'),
      l2: stripLayer('l2'),
      l3: stripLayer('l3'),
      l4: stripLayer('l4'),
    },
    ...(state.customBehindSvg ? { customBehindSvg: state.customBehindSvg } : {}),
    ...(state.customFrontSvg ? { customFrontSvg: state.customFrontSvg } : {}),
  };
}

export interface ParseResult {
  ok: true;
  project: CardProjectState;
}

export interface ParseError {
  ok: false;
  error: string;
}

export function deserializeProject(rawJson: string): ParseResult | ParseError {
  let parsed: unknown;
  try {
    parsed = JSON.parse(rawJson);
  } catch {
    return { ok: false, error: 'Invalid JSON format' };
  }

  if (!parsed || typeof parsed !== 'object') {
    return { ok: false, error: 'Project file must be a JSON object' };
  }

  const obj = parsed as Partial<ParaPaneProjectFile>;
  if (obj.schema !== PROJECT_SCHEMA) {
    return { ok: false, error: `Unsupported schema: ${String(obj.schema ?? 'missing')}` };
  }

  const scene: SceneId = VALID_SCENES.includes(obj.scene as SceneId) ? (obj.scene as SceneId) : 'blinds';
  const template: TemplateId = VALID_TEMPLATES.includes(obj.template as TemplateId)
    ? (obj.template as TemplateId)
    : 'specimen';
  const coating: CoatingId = VALID_COATINGS.includes(obj.coating as CoatingId) ? (obj.coating as CoatingId) : 'holo';

  const rawCraft = obj.craft ?? ({} as CardProjectState['craft']);
  const aspectRatio: AspectRatioId = VALID_ASPECTS.includes(rawCraft.aspectRatio)
    ? rawCraft.aspectRatio
    : '64:100';

  const clampNum = (v: unknown, min: number, max: number, fallback: number) => {
    if (typeof v !== 'number' || Number.isNaN(v)) return fallback;
    return Math.max(min, Math.min(max, v));
  };

  const restoreLayer = (key: LayerKey) => {
    const src = obj.layers?.[key];
    return {
      id: key,
      ...(typeof src?.customName === 'string' && src.customName.trim()
        ? { customName: src.customName.trim().slice(0, 40) }
        : {}),
      visible: typeof src?.visible === 'boolean' ? src.visible : true,
      scale: clampNum(src?.scale, 0.2, 2.5, 1),
      offsetX: clampNum(src?.offsetX, -160, 160, 0),
      offsetY: clampNum(src?.offsetY, -160, 160, 0),
      rotation: clampNum(src?.rotation, -180, 180, 0),
      opacity: clampNum(src?.opacity, 0.1, 1, 1),
      alphaMode:
        src?.alphaMode === 'flood-fill' || src?.alphaMode === 'luminance' || src?.alphaMode === 'none'
          ? src.alphaMode
          : key === 'l3'
          ? 'flood-fill'
          : 'luminance',
      tolerance: clampNum(src?.tolerance, 5, 70, key === 'l3' ? 28 : 22),
      feather: typeof src?.feather === 'boolean' ? src.feather : true,
      edgeChoke: clampNum(src?.edgeChoke, 0, 2, 0),
      blend:
        src?.blend === 'normal' || src?.blend === 'multiply' || src?.blend === 'screen' || src?.blend === 'overlay'
          ? src.blend
          : 'normal',
      zOffset: clampNum(src?.zOffset, -24, 24, 0),
      sourceUrl: typeof src?.sourceUrl === 'string' ? src.sourceUrl : null,
      processedUrl: typeof src?.sourceUrl === 'string' ? src.sourceUrl : null,
      fileName: typeof src?.fileName === 'string' ? src.fileName : null,
    };
  };

  const rawCopy = obj.copy ?? ({} as CardProjectState['copy']);

  const rawPackId = typeof obj.samplePackId === 'string' ? obj.samplePackId : null;
  const normalizedPackId = rawPackId === 'da-feiyu' ? 'deepseek-girl' : rawPackId;

  return {
    ok: true,
    project: {
      scene,
      template,
      coating,
      samplePackId: normalizedPackId,
      copy: {
        title: typeof rawCopy.title === 'string' ? rawCopy.title : '未命名透卡',
        subtitle: typeof rawCopy.subtitle === 'string' ? rawCopy.subtitle : 'PARAPANE · EDITION 01',
        quote: typeof rawCopy.quote === 'string' ? rawCopy.quote : '',
        tag: typeof rawCopy.tag === 'string' ? rawCopy.tag : '',
        stamp: typeof rawCopy.stamp === 'string' ? rawCopy.stamp : '',
        accentColor: typeof rawCopy.accentColor === 'string' ? rawCopy.accentColor : '#1F356B',
      },
      craft: {
        aspectRatio,
        customWidthMm: clampNum(rawCraft.customWidthMm, 40, 160, 70),
        customHeightMm: clampNum(rawCraft.customHeightMm, 40, 180, 100),
        depth: clampNum(rawCraft.depth, 0, 2.2, 1.2),
        radius: clampNum(rawCraft.radius, 4, 34, 20),
        borderThick: clampNum(rawCraft.borderThick, 0.5, 3.5, 1.5),
        hole: Boolean(rawCraft.hole),
        grommet: rawCraft.grommet === 'gold' ? 'gold' : 'silver',
        fx: (VALID_FX as readonly string[]).includes(String(rawCraft.fx))
          ? rawCraft.fx
          : 'fairy_motes',
        livingMotion: typeof rawCraft.livingMotion === 'boolean' ? rawCraft.livingMotion : true,
        pureMode: Boolean(rawCraft.pureMode),
      },
      layers: {
        l1: restoreLayer('l1'),
        l2: restoreLayer('l2'),
        l3: restoreLayer('l3'),
        l4: restoreLayer('l4'),
      },
      customBehindSvg: typeof obj.customBehindSvg === 'string' ? obj.customBehindSvg : null,
      customFrontSvg: typeof obj.customFrontSvg === 'string' ? obj.customFrontSvg : null,
    },
  };
}

export const DRAFT_STORAGE_KEY = 'parapane:draft:v8';

/**
 * Persists lightweight project state to localStorage safely.
 */
export function saveDraftToStorage(state: CardProjectState): boolean {
  try {
    const serialized = serializeProject(state);
    const json = JSON.stringify(serialized);
    if (json.length > 1_600_000) {
      const lite: ParaPaneProjectFile = {
        ...serialized,
        layers: {
          l1: { ...serialized.layers.l1, sourceUrl: null },
          l2: { ...serialized.layers.l2, sourceUrl: null },
          l3: { ...serialized.layers.l3, sourceUrl: null },
          l4: { ...serialized.layers.l4, sourceUrl: null },
        },
      };
      window.localStorage.setItem(DRAFT_STORAGE_KEY, JSON.stringify(lite));
      return true;
    }
    window.localStorage.setItem(DRAFT_STORAGE_KEY, json);
    return true;
  } catch {
    return false;
  }
}

export function loadDraftFromStorage(): CardProjectState | null {
  try {
    const raw = window.localStorage.getItem(DRAFT_STORAGE_KEY);
    if (!raw) return null;
    const res = deserializeProject(raw);
    return res.ok ? res.project : null;
  } catch {
    return null;
  }
}
