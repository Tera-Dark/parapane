import type {
  AlphaMode,
  AspectRatioId,
  CardCopy,
  CardProjectState,
  CoatingId,
  LayerKey,
  Locale,
  ParticleFxId,
  SceneId,
  TemplateId,
} from '../types/card';
import { processImageWithMatting } from './alphaMatting';
import dsL1Url from '../assets/images/ds_l1_caustics.webp';
import dsL2Url from '../assets/images/ds_l2_tail_waves.webp';
import dsL3Url from '../assets/images/ds_l3_hero.webp';
import dsL4Url from '../assets/images/ds_l4_whales.webp';
import gptL1Url from '../assets/images/gpt_l1_prism.webp';
import gptL2Url from '../assets/images/gpt_l2_wings_tail.webp';
import gptL3Url from '../assets/images/gpt_l3_hero.webp';
import gptL4Url from '../assets/images/gpt_l4_charms.webp';
import cldL1Url from '../assets/images/cld_l1_sunbeams.webp';
import cldL2Url from '../assets/images/cld_l2_ribbons_pages.webp';
import cldL3Url from '../assets/images/cld_l3_hero.webp';
import cldL4Url from '../assets/images/cld_l4_charms.webp';
import grkL1Url from '../assets/images/grk_l1_eclipse.webp';
import grkL2Url from '../assets/images/grk_l2_goth_ribbons.webp';
import grkL3Url from '../assets/images/grk_l3_hero.webp';
import grkL4Url from '../assets/images/grk_l4_charms.webp';
import gemL1Url from '../assets/images/gem_l1_nebula.webp';
import gemL2Url from '../assets/images/gem_l2_tail_ribbons.webp';
import gemL3Url from '../assets/images/gem_l3_hero.webp';
import gemL4Url from '../assets/images/gem_l4_stars.webp';

function publicAssetUrl(relativePath: string): string {
  const env = (import.meta as { env?: { BASE_URL?: string } }).env;
  const base = env?.BASE_URL || '/';
  const normalizedBase = base.endsWith('/') ? base : `${base}/`;
  return `${normalizedBase}${relativePath.replace(/^\/+/, '')}`;
}

export interface SampleLayerPreset {
  url: string | null;
  fileName: string | null;
  customNameZh?: string;
  customNameEn?: string;
  alphaMode: AlphaMode;
  tolerance: number;
  feather: boolean;
  scale: number;
  offsetX: number;
  offsetY: number;
  opacity: number;
  needsMatting?: boolean;
}

export interface SamplePackMeta {
  id: string;
  category?: 'studio' | 'photo25d';
  nameZh: string;
  nameEn: string;
  badgeZh?: string;
  badgeEn?: string;
  swatch: string;
  recommendedScene: SceneId;
  recommendedTemplate: TemplateId;
  recommendedCoating: CoatingId;
  recommendedFx: ParticleFxId;
  recommendedAspectRatio?: AspectRatioId;
  recommendedCustomWidthMm?: number;
  recommendedCustomHeightMm?: number;
  recommendedPureMode?: boolean;
  copyZh: CardCopy;
  copyEn: CardCopy;
}

export type RenderedSamplePack = Record<LayerKey, SampleLayerPreset>;

export const SAMPLE_PACKS: SamplePackMeta[] = [
  {
    id: 'gpt-girl',
    nameZh: 'GPT · 银龙',
    nameEn: 'GPT · Dragon',
    badgeZh: 'NO.01 · GPT',
    badgeEn: 'NO.01 · GPT',
    swatch: '#94A3B8',
    recommendedScene: 'concrete',
    recommendedTemplate: 'magazine',
    recommendedCoating: 'clear',
    recommendedFx: 'fairy_motes',
    copyZh: {
      title: 'GPT · 银龙',
      subtitle: 'GPT · EDITION 01',
      quote: '素白龙角与云团伴行的冷清银龙公主',
      tag: 'NO.01 · OPENAI',
      stamp: '限定 01',
      accentColor: '#334155',
    },
    copyEn: {
      title: 'GPT · Dragon',
      subtitle: 'GPT · EDITION 01',
      quote: 'Silver-white dragon maiden drifting with cloud sprite',
      tag: 'NO.01 · OPENAI',
      stamp: 'ED.01',
      accentColor: '#334155',
    },
  },
  {
    id: 'claude-girl',
    nameZh: 'Claude · 琥珀',
    nameEn: 'Claude · Amber',
    badgeZh: 'NO.02 · Claude',
    badgeEn: 'NO.02 · Claude',
    swatch: '#C96A32',
    recommendedScene: 'botanical',
    recommendedTemplate: 'journal',
    recommendedCoating: 'gold',
    recommendedFx: 'embers',
    copyZh: {
      title: 'Claude · 琥珀',
      subtitle: 'CLAUDE · EDITION 02',
      quote: '捧卷沉思在暖陶晨光里的太阳菊大小姐',
      tag: 'NO.02 · ANTHROPIC',
      stamp: '限定 02',
      accentColor: '#7C3A1D',
    },
    copyEn: {
      title: 'Claude · Amber',
      subtitle: 'CLAUDE · EDITION 02',
      quote: 'Poised amber scholar walking through sunlit order & prose',
      tag: 'NO.02 · ANTHROPIC',
      stamp: 'ED.02',
      accentColor: '#7C3A1D',
    },
  },
  {
    id: 'grok-girl',
    nameZh: 'Grok · 猩红',
    nameEn: 'Grok · Crimson',
    badgeZh: 'NO.03 · Grok',
    badgeEn: 'NO.03 · Grok',
    swatch: '#B91C1C',
    recommendedScene: 'abyss',
    recommendedTemplate: 'ticket',
    recommendedCoating: 'holo',
    recommendedFx: 'embers',
    copyZh: {
      title: 'Grok · 猩红',
      subtitle: 'GROK · EDITION 03',
      quote: '挥舞黑金巨斧的猩红哥特双马尾小吸血鬼',
      tag: 'NO.03 · XAI',
      stamp: '限定 03',
      accentColor: '#F5DFB0',
    },
    copyEn: {
      title: 'Grok · Crimson',
      subtitle: 'GROK · EDITION 03',
      quote: 'Cheeky gothic twin-tail vampire wielding her black-gold X axe',
      tag: 'NO.03 · XAI',
      stamp: 'ED.03',
      accentColor: '#F5DFB0',
    },
  },
  {
    id: 'gemini-girl',
    nameZh: 'Gemini · 星猫',
    nameEn: 'Gemini · Starcat',
    badgeZh: 'NO.04 · Gemini',
    badgeEn: 'NO.04 · Gemini',
    swatch: '#7C3AED',
    recommendedScene: 'lighttable',
    recommendedTemplate: 'polaroid',
    recommendedCoating: 'prism',
    recommendedFx: 'stars',
    copyZh: {
      title: 'Gemini · 星猫',
      subtitle: 'GEMINI · EDITION 04',
      quote: '粉金异色瞳闪烁在虹彩星辉里的猫耳偶像',
      tag: 'NO.04 · GOOGLE',
      stamp: '限定 04',
      accentColor: '#3B2D7E',
    },
    copyEn: {
      title: 'Gemini · Starcat',
      subtitle: 'GEMINI · EDITION 04',
      quote: 'Heterochromia cat-ear idol twinkling in prism starlight',
      tag: 'NO.04 · GOOGLE',
      stamp: 'ED.04',
      accentColor: '#3B2D7E',
    },
  },
  {
    id: 'deepseek-girl',
    nameZh: 'DeepSeek · 鲸仆',
    nameEn: 'DeepSeek · Whale',
    badgeZh: 'NO.05 · DeepSeek',
    badgeEn: 'NO.05 · DeepSeek',
    swatch: '#27539E',
    recommendedScene: 'blinds',
    recommendedTemplate: 'specimen',
    recommendedCoating: 'glitter',
    recommendedFx: 'fairy_motes',
    copyZh: {
      title: 'DeepSeek · 鲸仆',
      subtitle: 'DEEPSEEK · EDITION 05',
      quote: '戴着鲸鱼鳍发卡、扬起海蓝裙摆的元气女仆',
      tag: 'NO.05 · DEEPSEEK',
      stamp: '限定 05',
      accentColor: '#1F356B',
    },
    copyEn: {
      title: 'DeepSeek · Whale',
      subtitle: 'DEEPSEEK · EDITION 05',
      quote: 'Cheerful whale-ear maid twirling in sunlit ocean waves',
      tag: 'NO.05 · DEEPSEEK',
      stamp: 'ED.05',
      accentColor: '#1F356B',
    },
  },
  {
    id: 'sakura-glass',
    nameZh: '浮光樱落',
    nameEn: 'Sakura Glass',
    badgeZh: 'NO.06 · 和风特展',
    badgeEn: 'NO.06 · Botanical',
    swatch: '#C96A88',
    recommendedScene: 'lighttable',
    recommendedTemplate: 'journal',
    recommendedCoating: 'glitter',
    recommendedFx: 'fairy_motes',
    copyZh: {
      title: '浮光樱落',
      subtitle: 'SAKURA · EDITION 06',
      quote: '玻璃风铃摇曳着四月的淡粉余晖',
      tag: 'NO.06 · PARAPANE',
      stamp: '限定 06',
      accentColor: '#8C3B58',
    },
    copyEn: {
      title: 'Sakura Glass',
      subtitle: 'SAKURA · EDITION 06',
      quote: 'Translucent petals caught in April glass',
      tag: 'NO.06 · PARAPANE',
      stamp: 'ED.06',
      accentColor: '#8C3B58',
    },
  },
  {
    id: 'snow-fireworks-25d',
    category: 'photo25d',
    nameZh: '雪夜烟火 · 实拍2.5D',
    nameEn: 'Snowy Fireworks · 2.5D',
    badgeZh: '实拍 01 · 3:4',
    badgeEn: 'PHOTO 01 · 3:4',
    swatch: '#3B82F6',
    recommendedScene: 'abyss',
    recommendedTemplate: 'journal',
    recommendedCoating: 'clear',
    recommendedFx: 'fairy_motes',
    recommendedAspectRatio: '3:4',
    recommendedCustomWidthMm: 75,
    recommendedCustomHeightMm: 100,
    recommendedPureMode: true,
    copyZh: {
      title: '雪夜烟火 · 实拍2.5D',
      subtitle: 'PARAPANE · 2.5D PHOTO',
      quote: '冬夜烟火与蕾丝油纸伞定格的四层立体雪境',
      tag: 'PHOTO 01 · 2.5D',
      stamp: '实拍 01',
      accentColor: '#1E3A5F',
    },
    copyEn: {
      title: 'Snowy Fireworks · 2.5D',
      subtitle: 'PARAPANE · 2.5D PHOTO',
      quote: 'Four-layer parallax depth of winter fireworks and lace parasol',
      tag: 'PHOTO 01 · 2.5D',
      stamp: 'PHOTO 01',
      accentColor: '#1E3A5F',
    },
  },
  {
    id: 'twilight-glance-25d',
    category: 'photo25d',
    nameZh: '暮光回眸 · 实拍2.5D',
    nameEn: 'Twilight Glance · 2.5D',
    badgeZh: '实拍 02 · 9:16',
    badgeEn: 'PHOTO 02 · 9:16',
    swatch: '#D97706',
    recommendedScene: 'botanical',
    recommendedTemplate: 'magazine',
    recommendedCoating: 'clear',
    recommendedFx: 'embers',
    recommendedAspectRatio: 'custom',
    recommendedCustomWidthMm: 57,
    recommendedCustomHeightMm: 102,
    recommendedPureMode: true,
    copyZh: {
      title: '暮光回眸 · 实拍2.5D',
      subtitle: 'PARAPANE · 2.5D PHOTO',
      quote: '落日余晖穿过栏杆与针织袖口的温柔景深',
      tag: 'PHOTO 02 · 2.5D',
      stamp: '实拍 02',
      accentColor: '#7C3A1D',
    },
    copyEn: {
      title: 'Twilight Glance · 2.5D',
      subtitle: 'PARAPANE · 2.5D PHOTO',
      quote: 'Golden sunset light drifting through railing and knit sleeves',
      tag: 'PHOTO 02 · 2.5D',
      stamp: 'PHOTO 02',
      accentColor: '#7C3A1D',
    },
  },
  {
    id: 'blinds-afternoon-25d',
    category: 'photo25d',
    nameZh: '百叶午后 · 实拍2.5D',
    nameEn: 'Sunlit Blinds · 2.5D',
    badgeZh: '实拍 03 · 3:4',
    badgeEn: 'PHOTO 03 · 3:4',
    swatch: '#B45309',
    recommendedScene: 'blinds',
    recommendedTemplate: 'journal',
    recommendedCoating: 'clear',
    recommendedFx: 'fairy_motes',
    recommendedAspectRatio: '3:4',
    recommendedCustomWidthMm: 75,
    recommendedCustomHeightMm: 100,
    recommendedPureMode: true,
    copyZh: {
      title: '百叶午后 · 实拍2.5D',
      subtitle: 'PARAPANE · 2.5D PHOTO',
      quote: '暖阳穿过木质百叶窗，与书桌琴声落满慵懒午后',
      tag: 'PHOTO 03 · 2.5D',
      stamp: '实拍 03',
      accentColor: '#784421',
    },
    copyEn: {
      title: 'Sunlit Blinds · 2.5D',
      subtitle: 'PARAPANE · 2.5D PHOTO',
      quote: 'Warm afternoon sunbeams filtering across wooden blinds and desk',
      tag: 'PHOTO 03 · 2.5D',
      stamp: 'PHOTO 03',
      accentColor: '#784421',
    },
  },
  {
    id: 'cosplay-rooftop-25d',
    category: 'photo25d',
    nameZh: '天台 · 实拍2.5D',
    nameEn: 'Rooftop · 2.5D',
    badgeZh: '实拍 04 · 3:4',
    badgeEn: 'PHOTO 04 · 3:4',
    swatch: '#0284C7',
    recommendedScene: 'lighttable',
    recommendedTemplate: 'magazine',
    recommendedCoating: 'clear',
    recommendedFx: 'fairy_motes',
    recommendedAspectRatio: '3:4',
    recommendedCustomWidthMm: 75,
    recommendedCustomHeightMm: 100,
    recommendedPureMode: true,
    copyZh: {
      title: '天台 · 实拍2.5D',
      subtitle: 'PARAPANE · 2.5D PHOTO',
      quote: '晴空天台与四层真实景深拆解的立体瞬间',
      tag: 'PHOTO 04 · 2.5D',
      stamp: '实拍 04',
      accentColor: '#1E3A5F',
    },
    copyEn: {
      title: 'Rooftop · 2.5D',
      subtitle: 'PARAPANE · 2.5D PHOTO',
      quote: 'Crisp blue rooftop sky split into four true parallax depth planes',
      tag: 'PHOTO 04 · 2.5D',
      stamp: 'PHOTO 04',
      accentColor: '#1E3A5F',
    },
  },
];

export const STUDIO_SAMPLE_PACKS = SAMPLE_PACKS.filter((p) => p.category !== 'photo25d');
export const PUBLIC_PHOTO_25D_PACKS = SAMPLE_PACKS.filter((p) => p.category === 'photo25d');

const processedCache = new Map<string, string>();

function createCanvas(w: number, h: number): [HTMLCanvasElement, CanvasRenderingContext2D] {
  const canvas = document.createElement('canvas');
  canvas.width = w;
  canvas.height = h;
  const ctx = canvas.getContext('2d')!;
  return [canvas, ctx];
}

function drawFourPointStar(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  outerR: number,
  innerR: number,
  fill: string
): void {
  ctx.save();
  ctx.translate(x, y);
  ctx.beginPath();
  for (let i = 0; i < 8; i++) {
    const r = i % 2 === 0 ? outerR : innerR;
    const angle = (i * Math.PI) / 4;
    const px = Math.cos(angle) * r;
    const py = Math.sin(angle) * r;
    if (i === 0) ctx.moveTo(px, py);
    else ctx.lineTo(px, py);
  }
  ctx.closePath();
  ctx.fillStyle = fill;
  ctx.fill();
  ctx.restore();
}

function drawBlossom(ctx: CanvasRenderingContext2D, cx: number, cy: number, radius: number, rot = 0): void {
  ctx.save();
  ctx.translate(cx, cy);
  ctx.rotate(rot);
  for (let i = 0; i < 5; i++) {
    ctx.save();
    ctx.rotate((i * Math.PI * 2) / 5);
    const pg = ctx.createRadialGradient(0, -radius * 0.45, 2, 0, -radius * 0.55, radius);
    pg.addColorStop(0, '#FFF6F8');
    pg.addColorStop(0.55, '#F7B8CC');
    pg.addColorStop(1, '#DA799B');
    ctx.fillStyle = pg;
    ctx.beginPath();
    ctx.moveTo(0, 0);
    ctx.bezierCurveTo(-radius * 0.48, -radius * 0.35, -radius * 0.42, -radius * 0.95, -radius * 0.08, -radius);
    ctx.lineTo(0, -radius * 0.84);
    ctx.lineTo(radius * 0.08, -radius);
    ctx.bezierCurveTo(radius * 0.42, -radius * 0.95, radius * 0.48, -radius * 0.35, 0, 0);
    ctx.closePath();
    ctx.fill();
    ctx.restore();
  }
  ctx.fillStyle = '#E6A85C';
  ctx.beginPath();
  ctx.arc(0, 0, radius * 0.15, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();
}

function buildDeepSeekGirlPreset(): RenderedSamplePack {
  return {
    l1: {
      url: dsL1Url,
      fileName: 'ds-l1-caustics.png',
      alphaMode: 'none',
      tolerance: 22,
      feather: true,
      scale: 0.96,
      offsetX: 0,
      offsetY: -36,
      opacity: 0.72,
      needsMatting: false,
    },
    l2: {
      url: dsL2Url,
      fileName: 'ds-l2-tail-waves.png',
      alphaMode: 'none',
      tolerance: 24,
      feather: true,
      scale: 0.92,
      offsetX: 0,
      offsetY: -38,
      opacity: 0.94,
      needsMatting: false,
    },
    l3: {
      url: dsL3Url,
      fileName: 'ds-l3-hero.png',
      alphaMode: 'none',
      tolerance: 22,
      feather: true,
      scale: 0.84,
      offsetX: 0,
      offsetY: -46,
      opacity: 1.0,
      needsMatting: false,
    },
    l4: {
      url: dsL4Url,
      fileName: 'ds-l4-whales.png',
      alphaMode: 'none',
      tolerance: 22,
      feather: true,
      scale: 0.96,
      offsetX: 0,
      offsetY: 8,
      opacity: 0.96,
      needsMatting: false,
    },
  };
}

function renderSakuraGlassPack(): RenderedSamplePack {
  const W = 720;
  const H = 1120;

  // L1: Soft blush watercolor wash
  const [c1, ctx1] = createCanvas(W, H);
  const g1 = ctx1.createRadialGradient(W * 0.5, H * 0.4, 30, W * 0.5, H * 0.42, W * 0.62);
  g1.addColorStop(0, 'rgba(255, 212, 224, 0.52)');
  g1.addColorStop(0.5, 'rgba(232, 166, 190, 0.25)');
  g1.addColorStop(1, 'rgba(232, 166, 190, 0)');
  ctx1.fillStyle = g1;
  ctx1.fillRect(0, 0, W, H);

  // L2: Soft sunlit bokeh halo behind wind chime
  const [c2, ctx2] = createCanvas(W, H);
  const bokeh: [number, number, number, string][] = [
    [220, 260, 95, 'rgba(255, 244, 228, 0.45)'],
    [510, 380, 120, 'rgba(255, 222, 232, 0.38)'],
    [320, 620, 110, 'rgba(255, 240, 216, 0.36)'],
  ];
  for (const [x, y, r, col] of bokeh) {
    const bg = ctx2.createRadialGradient(x, y, 6, x, y, r);
    bg.addColorStop(0, col);
    bg.addColorStop(1, 'rgba(255, 255, 255, 0)');
    ctx2.fillStyle = bg;
    ctx2.beginPath();
    ctx2.arc(x, y, r, 0, Math.PI * 2);
    ctx2.fill();
  }

  // L3: Translucent Glass Wind Chime (Furin) & Botanical Sakura Branch
  const [c3, ctx3] = createCanvas(W, H);
  ctx3.save();
  ctx3.strokeStyle = '#5E3947';
  ctx3.lineWidth = 10;
  ctx3.lineCap = 'round';
  ctx3.beginPath();
  ctx3.moveTo(640, 180);
  ctx3.bezierCurveTo(490, 240, 330, 248, 165, 315);
  ctx3.stroke();

  ctx3.strokeStyle = '#C96A88';
  ctx3.lineWidth = 3;
  ctx3.beginPath();
  ctx3.moveTo(360, 252);
  ctx3.lineTo(360, 342);
  ctx3.stroke();

  const domeGrad = ctx3.createRadialGradient(320, 385, 18, 360, 425, 145);
  domeGrad.addColorStop(0, 'rgba(255, 255, 255, 0.92)');
  domeGrad.addColorStop(0.38, 'rgba(255, 214, 228, 0.68)');
  domeGrad.addColorStop(0.75, 'rgba(210, 118, 152, 0.52)');
  domeGrad.addColorStop(1, 'rgba(148, 66, 98, 0.68)');
  ctx3.fillStyle = domeGrad;
  ctx3.beginPath();
  ctx3.arc(360, 445, 112, Math.PI * 0.92, Math.PI * 2.08);
  ctx3.bezierCurveTo(465, 515, 435, 540, 360, 540);
  ctx3.bezierCurveTo(285, 540, 255, 515, 250, 472);
  ctx3.closePath();
  ctx3.fill();
  ctx3.strokeStyle = 'rgba(255, 255, 255, 0.88)';
  ctx3.lineWidth = 3;
  ctx3.stroke();

  drawBlossom(ctx3, 334, 448, 28, 0.25);
  drawBlossom(ctx3, 396, 474, 20, 0.9);

  ctx3.strokeStyle = '#C96A88';
  ctx3.lineWidth = 2.5;
  ctx3.beginPath();
  ctx3.moveTo(360, 452);
  ctx3.lineTo(360, 588);
  ctx3.stroke();

  ctx3.save();
  ctx3.translate(360, 585);
  ctx3.rotate(0.06);
  const tagGrad = ctx3.createLinearGradient(-32, 0, 32, 178);
  tagGrad.addColorStop(0, '#FFFDF9');
  tagGrad.addColorStop(1, '#FCE7EE');
  ctx3.fillStyle = tagGrad;
  ctx3.fillRect(-30, 0, 60, 172);
  ctx3.strokeStyle = '#D88AA5';
  ctx3.lineWidth = 1.6;
  ctx3.strokeRect(-30, 0, 60, 172);
  drawBlossom(ctx3, 0, 134, 15, 0.4);
  ctx3.restore();

  drawBlossom(ctx3, 468, 224, 42, -0.2);
  drawBlossom(ctx3, 232, 286, 36, 0.5);
  drawBlossom(ctx3, 535, 258, 28, 0.8);
  drawBlossom(ctx3, 186, 314, 24, -0.5);
  ctx3.restore();

  // L4: Drifting Petals
  const [c4, ctx4] = createCanvas(W, H);
  const petals: [number, number, number, number][] = [
    [125, 195, 22, 0.5],
    [590, 290, 26, -0.7],
    [138, 635, 24, 0.9],
    [570, 668, 20, -0.4],
    [245, 765, 18, 0.3],
    [492, 165, 17, -1.1],
  ];
  for (const [px, py, pr, rot] of petals) {
    ctx4.save();
    ctx4.translate(px, py);
    ctx4.rotate(rot);
    const pg = ctx4.createLinearGradient(0, -pr, 0, pr);
    pg.addColorStop(0, 'rgba(255, 242, 247, 0.92)');
    pg.addColorStop(1, 'rgba(232, 136, 168, 0.72)');
    ctx4.fillStyle = pg;
    ctx4.beginPath();
    ctx4.moveTo(0, -pr);
    ctx4.bezierCurveTo(pr * 0.8, -pr * 0.4, pr * 0.6, pr * 0.8, 0, pr);
    ctx4.bezierCurveTo(-pr * 0.6, pr * 0.8, -pr * 0.8, -pr * 0.4, 0, -pr);
    ctx4.closePath();
    ctx4.fill();
    ctx4.restore();
  }

  for (const [sx, sy, sr] of [
    [104, 340, 15],
    [618, 495, 16],
    [548, 745, 13],
  ] as [number, number, number][]) {
    drawFourPointStar(ctx4, sx, sy, sr, sr * 0.25, 'rgba(255, 246, 226, 0.95)');
  }

  return {
    l1: {
      url: c1.toDataURL('image/png'),
      fileName: 'sakura-l1-wash.png',
      alphaMode: 'none',
      tolerance: 20,
      feather: true,
      scale: 1,
      offsetX: 0,
      offsetY: 0,
      opacity: 1,
    },
    l2: {
      url: c2.toDataURL('image/png'),
      fileName: 'sakura-l2-bokeh.png',
      alphaMode: 'none',
      tolerance: 20,
      feather: true,
      scale: 1,
      offsetX: 0,
      offsetY: 0,
      opacity: 1,
    },
    l3: {
      url: c3.toDataURL('image/png'),
      fileName: 'sakura-l3-furin.png',
      alphaMode: 'none',
      tolerance: 28,
      feather: true,
      scale: 1,
      offsetX: 0,
      offsetY: 0,
      opacity: 1,
    },
    l4: {
      url: c4.toDataURL('image/png'),
      fileName: 'sakura-l4-petals.png',
      alphaMode: 'none',
      tolerance: 20,
      feather: true,
      scale: 1,
      offsetX: 0,
      offsetY: 0,
      opacity: 1,
    },
  };
}

function buildGptGirlPreset(): RenderedSamplePack {
  return {
    l1: {
      url: gptL1Url,
      fileName: 'gpt-l1-prism.png',
      alphaMode: 'none',
      tolerance: 20,
      feather: true,
      scale: 0.98,
      offsetX: 0,
      offsetY: -34,
      opacity: 0.72,
      needsMatting: false,
    },
    l2: {
      url: gptL2Url,
      fileName: 'gpt-l2-wings-tail.png',
      alphaMode: 'none',
      tolerance: 22,
      feather: true,
      scale: 0.94,
      offsetX: 0,
      offsetY: -34,
      opacity: 0.96,
      needsMatting: false,
    },
    l3: {
      url: gptL3Url,
      fileName: 'gpt-l3-hero.png',
      alphaMode: 'none',
      tolerance: 22,
      feather: true,
      scale: 0.84,
      offsetX: 0,
      offsetY: -44,
      opacity: 1.0,
      needsMatting: false,
    },
    l4: {
      url: gptL4Url,
      fileName: 'gpt-l4-charms.png',
      alphaMode: 'none',
      tolerance: 22,
      feather: true,
      scale: 0.96,
      offsetX: 0,
      offsetY: 12,
      opacity: 0.96,
      needsMatting: false,
    },
  };
}

function buildGrokGirlPreset(): RenderedSamplePack {
  return {
    l1: {
      url: grkL1Url,
      fileName: 'grk-l1-eclipse.png',
      alphaMode: 'none',
      tolerance: 20,
      feather: true,
      scale: 0.98,
      offsetX: 0,
      offsetY: -36,
      opacity: 0.78,
      needsMatting: false,
    },
    l2: {
      url: grkL2Url,
      fileName: 'grk-l2-goth-ribbons.png',
      alphaMode: 'none',
      tolerance: 22,
      feather: true,
      scale: 0.94,
      offsetX: 0,
      offsetY: -34,
      opacity: 0.96,
      needsMatting: false,
    },
    l3: {
      url: grkL3Url,
      fileName: 'grk-l3-hero.png',
      alphaMode: 'none',
      tolerance: 22,
      feather: true,
      scale: 0.84,
      offsetX: 0,
      offsetY: -46,
      opacity: 1.0,
      needsMatting: false,
    },
    l4: {
      url: grkL4Url,
      fileName: 'grk-l4-charms.png',
      alphaMode: 'none',
      tolerance: 22,
      feather: true,
      scale: 0.96,
      offsetX: 0,
      offsetY: 12,
      opacity: 0.96,
      needsMatting: false,
    },
  };
}

function buildGeminiGirlPreset(): RenderedSamplePack {
  return {
    l1: {
      url: gemL1Url,
      fileName: 'gem-l1-nebula.png',
      alphaMode: 'none',
      tolerance: 20,
      feather: true,
      scale: 0.98,
      offsetX: 0,
      offsetY: -36,
      opacity: 0.76,
      needsMatting: false,
    },
    l2: {
      url: gemL2Url,
      fileName: 'gem-l2-tail-ribbons.png',
      alphaMode: 'none',
      tolerance: 22,
      feather: true,
      scale: 0.94,
      offsetX: 0,
      offsetY: -34,
      opacity: 0.96,
      needsMatting: false,
    },
    l3: {
      url: gemL3Url,
      fileName: 'gem-l3-hero.png',
      alphaMode: 'none',
      tolerance: 22,
      feather: true,
      scale: 0.84,
      offsetX: 0,
      offsetY: -44,
      opacity: 1.0,
      needsMatting: false,
    },
    l4: {
      url: gemL4Url,
      fileName: 'gem-l4-stars.png',
      alphaMode: 'none',
      tolerance: 22,
      feather: true,
      scale: 0.96,
      offsetX: 0,
      offsetY: 12,
      opacity: 0.96,
      needsMatting: false,
    },
  };
}

function buildClaudeGirlPreset(): RenderedSamplePack {
  return {
    l1: {
      url: cldL1Url,
      fileName: 'cld-l1-sunbeams.png',
      alphaMode: 'none',
      tolerance: 20,
      feather: true,
      scale: 0.98,
      offsetX: 0,
      offsetY: -36,
      opacity: 0.74,
      needsMatting: false,
    },
    l2: {
      url: cldL2Url,
      fileName: 'cld-l2-ribbons-pages.png',
      alphaMode: 'none',
      tolerance: 22,
      feather: true,
      scale: 0.94,
      offsetX: 0,
      offsetY: -34,
      opacity: 0.95,
      needsMatting: false,
    },
    l3: {
      url: cldL3Url,
      fileName: 'cld-l3-hero.png',
      alphaMode: 'none',
      tolerance: 22,
      feather: true,
      scale: 0.84,
      offsetX: 0,
      offsetY: -46,
      opacity: 1.0,
      needsMatting: false,
    },
    l4: {
      url: cldL4Url,
      fileName: 'cld-l4-charms.png',
      alphaMode: 'none',
      tolerance: 22,
      feather: true,
      scale: 0.96,
      offsetX: 0,
      offsetY: 12,
      opacity: 0.96,
      needsMatting: false,
    },
  };
}

interface Photo25dLayerNames {
  l1Zh: string;
  l1En: string;
  l2Zh: string;
  l2En: string;
  l3Zh: string;
  l3En: string;
  l4Zh: string;
  l4En: string;
}

function buildPhoto25dPreset(
  slug: string,
  names: Photo25dLayerNames,
  l4Opacity: number
): RenderedSamplePack {
  const makeLayer = (
    file: string,
    customNameZh: string,
    customNameEn: string,
    scale: number,
    opacity: number
  ): SampleLayerPreset => ({
    url: publicAssetUrl(`photo-25d/${slug}/${file}`),
    fileName: file,
    customNameZh,
    customNameEn,
    alphaMode: 'none',
    tolerance: 20,
    feather: true,
    scale,
    offsetX: 0,
    offsetY: 0,
    opacity,
    needsMatting: false,
  });

  return {
    l1: makeLayer('l1.webp', names.l1Zh, names.l1En, 1.12, 1),
    l2: makeLayer('l2.webp', names.l2Zh, names.l2En, 1.19, 1),
    l3: makeLayer('l3.webp', names.l3Zh, names.l3En, 1.27, 1),
    l4: makeLayer('l4.webp', names.l4Zh, names.l4En, 1.12, l4Opacity),
  };
}

export function getSamplePackPreset(packId: string): RenderedSamplePack {
  if (packId === 'gpt-girl') return buildGptGirlPreset();
  if (packId === 'claude-girl') return buildClaudeGirlPreset();
  if (packId === 'grok-girl') return buildGrokGirlPreset();
  if (packId === 'gemini-girl') return buildGeminiGirlPreset();
  if (packId === 'deepseek-girl' || packId === 'da-feiyu') return buildDeepSeekGirlPreset();
  if (packId === 'sakura-glass') return renderSakuraGlassPack();
  if (packId === 'snow-fireworks-25d') {
    return buildPhoto25dPreset(
      'snow-fireworks-25d',
      {
        l1Zh: 'L1 远景夜空雪山',
        l1En: 'L1 Snow Night Sky',
        l2Zh: 'L2 中景烟火冬枝',
        l2En: 'L2 Fireworks & Twigs',
        l3Zh: 'L3 人物花束纸伞',
        l3En: 'L3 Portrait & Parasol',
        l4Zh: 'L4 近景冬枝雪沫',
        l4En: 'L4 Snow & Bokeh',
      },
      0.88
    );
  }
  if (packId === 'twilight-glance-25d') {
    return buildPhoto25dPreset(
      'twilight-glance-25d',
      {
        l1Zh: 'L1 远景落日虚化',
        l1En: 'L1 Sunset Bokeh',
        l2Zh: 'L2 中景逆光栏杆',
        l2En: 'L2 Sunlit Railing',
        l3Zh: 'L3 回眸人物主体',
        l3En: 'L3 Portrait Hero',
        l4Zh: 'L4 近景暮光眩斑',
        l4En: 'L4 Golden Flare',
      },
      0.82
    );
  }
  if (packId === 'blinds-afternoon-25d') {
    return buildPhoto25dPreset(
      'blinds-afternoon-25d',
      {
        l1Zh: 'L1 远景木叶窗墙',
        l1En: 'L1 Wooden Blinds',
        l2Zh: 'L2 中景书桌尤克里里',
        l2En: 'L2 Desk & Ukulele',
        l3Zh: 'L3 桌畔少女主体',
        l3En: 'L3 Portrait Hero',
        l4Zh: 'L4 近景拉绳光雾',
        l4En: 'L4 Cord & Sunbeams',
      },
      0.9
    );
  }
  if (packId === 'cosplay-rooftop-25d') {
    return buildPhoto25dPreset(
      'cosplay-rooftop-25d',
      {
        l1Zh: 'L1 远景晴空楼体',
        l1En: 'L1 Rooftop Sky',
        l2Zh: 'L2 中景天桥护栏',
        l2En: 'L2 Overpass Railing',
        l3Zh: 'L3 前景人物主体',
        l3En: 'L3 Portrait Hero',
        l4Zh: 'L4 近景光晕尘埃',
        l4En: 'L4 Sunflare & Dust',
      },
      0.85
    );
  }
  return buildGptGirlPreset();
}

export function buildProjectStateFromSamplePack(
  packId: string,
  locale: Locale = 'zh'
): CardProjectState {
  const meta = SAMPLE_PACKS.find((p) => p.id === packId) ?? SAMPLE_PACKS[0];
  const presets = getSamplePackPreset(meta.id);
  const toLayer = (id: LayerKey) => {
    const p = presets[id];
    return {
      id,
      customName: locale === 'zh' ? p.customNameZh : p.customNameEn,
      visible: true,
      scale: p.scale,
      offsetX: p.offsetX,
      offsetY: p.offsetY,
      rotation: 0,
      opacity: p.opacity,
      alphaMode: p.alphaMode,
      tolerance: p.tolerance,
      feather: p.feather,
      blend: 'normal' as const,
      zOffset: 0,
      sourceUrl: p.url,
      processedUrl: p.needsMatting ? null : p.url,
      fileName: p.fileName,
    };
  };

  return {
    scene: meta.recommendedScene,
    template: meta.recommendedTemplate,
    coating: meta.recommendedCoating,
    samplePackId: meta.id,
    copy: locale === 'zh' ? { ...meta.copyZh } : { ...meta.copyEn },
    craft: {
      aspectRatio: meta.recommendedAspectRatio ?? '64:100',
      customWidthMm: meta.recommendedCustomWidthMm,
      customHeightMm: meta.recommendedCustomHeightMm,
      depth: 1.2,
      radius: 20,
      borderThick: 1.5,
      hole: false,
      grommet: 'silver',
      fx: meta.recommendedFx,
      livingMotion: true,
      pureMode: Boolean(meta.recommendedPureMode),
    },
    layers: {
      l1: toLayer('l1'),
      l2: toLayer('l2'),
      l3: toLayer('l3'),
      l4: toLayer('l4'),
    },
  };
}

export async function resolveProcessedSampleUrl(preset: SampleLayerPreset): Promise<string | null> {
  if (!preset.url) return null;
  if (!preset.needsMatting || preset.alphaMode === 'none') return preset.url;

  const cacheKey = `${preset.url}|${preset.alphaMode}|${preset.tolerance}|${preset.feather}`;
  const cached = processedCache.get(cacheKey);
  if (cached) return cached;

  const processed = await processImageWithMatting(preset.url, {
    mode: preset.alphaMode,
    tolerance: preset.tolerance,
    feather: preset.feather,
  });
  processedCache.set(cacheKey, processed);
  return processed;
}
