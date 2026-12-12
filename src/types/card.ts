export type Locale = 'zh' | 'en';

export type SceneId = 'blinds' | 'abyss' | 'lighttable' | 'concrete' | 'botanical';

export type TemplateId = 'specimen' | 'magazine' | 'ticket' | 'journal' | 'polaroid' | 'minimal';

export type CoatingId = 'holo' | 'clear' | 'glitter' | 'gold' | 'prism';

export type AspectRatioId =
  | '64:100'
  | '2:3'
  | '3:4'
  | '1:1'
  | '9:20'
  | '9:19.5'
  | '9:16'
  | '16:9'
  | '16:10'
  | '21:9'
  | 'custom';

export function isWallpaperAspect(ratio: AspectRatioId): boolean {
  return (
    ratio === '9:20' ||
    ratio === '9:19.5' ||
    ratio === '9:16' ||
    ratio === '16:9' ||
    ratio === '16:10' ||
    ratio === '21:9'
  );
}

export type LayerKey = 'l1' | 'l2' | 'l3' | 'l4';

export type ExplodedLayerId = LayerKey | 'l5';

export type BlendMode = 'normal' | 'multiply' | 'screen' | 'overlay';

export type AlphaMode = 'flood-fill' | 'luminance' | 'none';

export type GrommetFinish = 'silver' | 'gold';

export type ParticleFxId = 'none' | 'fairy_motes' | 'stars' | 'embers' | 'rain';

export type InspectorTab = 'layers' | 'ai' | 'templates' | 'text' | 'optical' | 'craft';

export type RelayProtocol = 'openai-chat' | 'gemini-native' | 'openai-images' | 'custom-json';

export type SplitPresetId = 'freeform' | 'acrylic-popout' | 'scene-25d';

export interface RelayApiProfile {
  name: string;
  protocol: RelayProtocol;
  baseUrl: string;
  model: string;
  apiKey: string;
  authHeader?: string;
  customHeaders?: Record<string, string>;
  plannerProtocol?: Exclude<RelayProtocol, 'openai-images'>;
  plannerBaseUrl?: string;
  plannerModel?: string;
  plannerApiKey?: string;
}

export interface SplitLayerPlanItem {
  layerKey: LayerKey;
  role: string;
  zOffset: number;
  prompt: string;
  rationale?: string;
}

export interface ParaPaneSplitPlan {
  schema: 'parapane.split-plan.v1';
  creativeConcept?: string;
  recommendedFx?: ParticleFxId;
  recommendedCopy?: Partial<CardCopy>;
  layers: SplitLayerPlanItem[];
}

export interface LayerConfig {
  id: LayerKey;
  customName?: string;
  visible: boolean;
  scale: number;
  offsetX: number;
  offsetY: number;
  rotation: number;
  opacity: number;
  alphaMode: AlphaMode;
  tolerance: number;
  feather: boolean;
  edgeChoke?: number;
  blend: BlendMode;
  zOffset: number;
  sourceUrl: string | null;
  processedUrl: string | null;
  fileName: string | null;
}

export interface CardCopy {
  title: string;
  subtitle: string;
  quote: string;
  tag: string;
  stamp: string;
  accentColor: string;
}

export interface CardCraft {
  aspectRatio: AspectRatioId;
  customWidthMm?: number;
  customHeightMm?: number;
  depth: number;
  radius: number;
  borderThick: number;
  hole: boolean;
  grommet: GrommetFinish;
  fx: ParticleFxId;
  livingMotion: boolean;
  pureMode?: boolean;
}

export interface CardProjectState {
  scene: SceneId;
  template: TemplateId;
  coating: CoatingId;
  samplePackId: string | null;
  copy: CardCopy;
  craft: CardCraft;
  layers: Record<LayerKey, LayerConfig>;
  customBehindSvg?: string | null;
  customFrontSvg?: string | null;
}

export interface SerializedLayer {
  id: LayerKey;
  customName?: string;
  visible: boolean;
  scale: number;
  offsetX: number;
  offsetY: number;
  rotation: number;
  opacity: number;
  alphaMode: AlphaMode;
  tolerance: number;
  feather: boolean;
  edgeChoke?: number;
  blend: BlendMode;
  zOffset: number;
  sourceUrl: string | null;
  fileName: string | null;
}

export interface ParaPaneProjectFile {
  schema: 'parapane.project.v1';
  exportedAt: string;
  scene: SceneId;
  template: TemplateId;
  coating: CoatingId;
  samplePackId: string | null;
  copy: CardCopy;
  craft: CardCraft;
  layers: Record<LayerKey, SerializedLayer>;
  customBehindSvg?: string | null;
  customFrontSvg?: string | null;
}

export interface SavedCardRecord {
  id: string;
  name: string;
  updatedAt: string;
  createdAt: string;
  thumbnailUrl: string | null;
  project: ParaPaneProjectFile;
}

export type VaultAssetCategory = 'all' | 'l1' | 'l2' | 'l3' | 'l4' | 'svg';

export interface VaultAssetRecord {
  id: string;
  name: string;
  category: Exclude<VaultAssetCategory, 'all'>;
  mimeType: string;
  dataUrl: string;
  svgText?: string;
  sizeBytes: number;
  createdAt: string;
}

export interface ParaPaneWorkspaceBackup {
  schema: 'parapane.workspace.v1';
  exportedAt: string;
  cards: SavedCardRecord[];
  assets: VaultAssetRecord[];
}

export interface AspectRatioSpec {
  id: AspectRatioId;
  widthRatio: number;
  heightRatio: number;
  viewBoxW: number;
  viewBoxH: number;
  exportW: number;
  exportH: number;
  mmLabel: string;
}

export const ASPECT_RATIOS: Record<Exclude<AspectRatioId, 'custom'>, AspectRatioSpec> = {
  '64:100': {
    id: '64:100',
    widthRatio: 64,
    heightRatio: 100,
    viewBoxW: 320,
    viewBoxH: 500,
    exportW: 960,
    exportH: 1500,
    mmLabel: '64 × 100 mm',
  },
  '2:3': {
    id: '2:3',
    widthRatio: 2,
    heightRatio: 3,
    viewBoxW: 320,
    viewBoxH: 480,
    exportW: 960,
    exportH: 1440,
    mmLabel: '60 × 90 mm',
  },
  '3:4': {
    id: '3:4',
    widthRatio: 3,
    heightRatio: 4,
    viewBoxW: 330,
    viewBoxH: 440,
    exportW: 990,
    exportH: 1320,
    mmLabel: '75 × 100 mm',
  },
  '1:1': {
    id: '1:1',
    widthRatio: 1,
    heightRatio: 1,
    viewBoxW: 360,
    viewBoxH: 360,
    exportW: 1080,
    exportH: 1080,
    mmLabel: '90 × 90 mm',
  },
  '9:20': {
    id: '9:20',
    widthRatio: 9,
    heightRatio: 20,
    viewBoxW: 270,
    viewBoxH: 600,
    exportW: 1220,
    exportH: 2712,
    mmLabel: '1220 × 2712 px',
  },
  '9:19.5': {
    id: '9:19.5',
    widthRatio: 9,
    heightRatio: 19.5,
    viewBoxW: 270,
    viewBoxH: 585,
    exportW: 1179,
    exportH: 2556,
    mmLabel: '1179 × 2556 px',
  },
  '9:16': {
    id: '9:16',
    widthRatio: 9,
    heightRatio: 16,
    viewBoxW: 270,
    viewBoxH: 480,
    exportW: 1080,
    exportH: 1920,
    mmLabel: '1080 × 1920 px',
  },
  '16:9': {
    id: '16:9',
    widthRatio: 16,
    heightRatio: 9,
    viewBoxW: 480,
    viewBoxH: 270,
    exportW: 2560,
    exportH: 1440,
    mmLabel: '2560 × 1440 px',
  },
  '16:10': {
    id: '16:10',
    widthRatio: 16,
    heightRatio: 10,
    viewBoxW: 480,
    viewBoxH: 300,
    exportW: 2560,
    exportH: 1600,
    mmLabel: '2560 × 1600 px',
  },
  '21:9': {
    id: '21:9',
    widthRatio: 21,
    heightRatio: 9,
    viewBoxW: 525,
    viewBoxH: 225,
    exportW: 3440,
    exportH: 1440,
    mmLabel: '3440 × 1440 px',
  },
};

export function resolveAspectSpec(
  craft: Pick<CardCraft, 'aspectRatio' | 'customWidthMm' | 'customHeightMm'>
): AspectRatioSpec {
  if (craft.aspectRatio !== 'custom') {
    return ASPECT_RATIOS[craft.aspectRatio];
  }
  const wMm = Math.max(40, Math.min(160, Math.round(craft.customWidthMm ?? 70)));
  const hMm = Math.max(40, Math.min(180, Math.round(craft.customHeightMm ?? 100)));
  const scale = 320 / Math.min(wMm, hMm);
  const viewBoxW = Math.round(Math.min(480, Math.max(240, wMm * scale)));
  const viewBoxH = Math.round((viewBoxW * hMm) / wMm);
  return {
    id: 'custom',
    widthRatio: wMm,
    heightRatio: hMm,
    viewBoxW,
    viewBoxH,
    exportW: viewBoxW * 3,
    exportH: viewBoxH * 3,
    mmLabel: `${wMm} × ${hMm} mm`,
  };
}

export const SCENE_META: Record<SceneId, { dark: boolean; swatch: string }> = {
  blinds: { dark: false, swatch: '#EFEAE1' },
  abyss: { dark: true, swatch: '#0B162C' },
  lighttable: { dark: false, swatch: '#F6F7F9' },
  concrete: { dark: false, swatch: '#DFDDD8' },
  botanical: { dark: false, swatch: '#E4EAE0' },
};

export const ACCENT_SWATCHES = [
  { id: 'lapis', color: '#1F356B', labelZh: '深海蓝', labelEn: 'Deep Lapis' },
  { id: 'ink', color: '#1C1917', labelZh: '松烟墨', labelEn: 'Archival Ink' },
  { id: 'rose', color: '#8C3B58', labelZh: '绯樱红', labelEn: 'Sakura Rose' },
  { id: 'amber', color: '#784421', labelZh: '焦糖棕', labelEn: 'Bronze Umber' },
  { id: 'pine', color: '#1F4D3F', labelZh: '苍松绿', labelEn: 'Forest Pine' },
  { id: 'ivory', color: '#F4F7FC', labelZh: '月光白', labelEn: 'Moon White' },
];
