import type { AspectRatioId, AspectRatioSpec, CardCopy, TemplateId } from '../types/card';
import { resolveAspectSpec } from '../types/card';

export const TEMPLATE_DEFAULTS: Record<TemplateId, CardCopy> = {
  specimen: {
    title: '透卡档案',
    subtitle: 'PARAPANE · SPECIMEN 01',
    quote: '三毫米高透亚克力与四层景深的折射瞬间',
    tag: 'SERIES 01 · 3MM ACRYLIC',
    stamp: '档案',
    accentColor: '#1F356B',
  },
  magazine: {
    title: '光影画报',
    subtitle: 'PARAPANE · ISSUE 01',
    quote: 'Quiet refraction across translucent acrylic planes.',
    tag: 'EDITORIAL · 01',
    stamp: 'VOL.01',
    accentColor: '#182A58',
  },
  ticket: {
    title: '特展票根',
    subtitle: 'PARAPANE · PASS 01',
    quote: '凭此透卡入场，收藏光影定格的立体瞬间',
    tag: 'NO.0001 · ADMIT ONE',
    stamp: '入场',
    accentColor: '#1F356B',
  },
  journal: {
    title: '透窗手账',
    subtitle: 'PARAPANE · FOLIO 01',
    quote: '记录日光穿过透明亚克力与图层留白的片刻',
    tag: 'FOLIO 01 · ARCHIVE',
    stamp: '手账',
    accentColor: '#25448A',
  },
  polaroid: {
    title: '光影留念',
    subtitle: 'PARAPANE · FRAME 01',
    quote: '把最喜爱的角色定格在晶透立体相框里',
    tag: 'FRAME 01 / 12',
    stamp: '留念',
    accentColor: '#1C1917',
  },
  minimal: {
    title: '极简透卡',
    subtitle: 'PARAPANE · EDITION 01',
    quote: 'Translucent Light Study',
    tag: 'ED. 01',
    stamp: '透',
    accentColor: '#1F356B',
  },
};

function esc(str: string): string {
  return String(str || '').replace(/[&<>"']/g, (m) => {
    const map: Record<string, string> = {
      '&': '&amp;',
      '<': '&lt;',
      '>': '&gt;',
      '"': '&quot;',
      "'": '&#39;',
    };
    return map[m] ?? m;
  });
}

/**
 * Returns true when the chosen print ink color is bright (used on dark acrylic scenes
 * like Abyss Darkroom) so translucent UV backing panels automatically invert to smoked glass.
 */
function isLightInkColor(hex: string): boolean {
  const clean = (hex || '').replace('#', '').trim();
  if (clean.length !== 6) return false;
  const r = parseInt(clean.slice(0, 2), 16);
  const g = parseInt(clean.slice(2, 4), 16);
  const b = parseInt(clean.slice(4, 6), 16);
  if (Number.isNaN(r) || Number.isNaN(g) || Number.isNaN(b)) return false;
  const luminance = (0.299 * r + 0.587 * g + 0.114 * b) / 255;
  return luminance > 0.68;
}

const DISALLOWED_SVG_TAGS = new Set([
  'script',
  'foreignobject',
  'iframe',
  'object',
  'embed',
  'audio',
  'video',
  'link',
  'meta',
  'base',
]);

function isUnsafeUri(value: string): boolean {
  const normalized = value.replace(/[\s\u0000-\u001F]+/g, '').toLowerCase();
  return (
    normalized.startsWith('javascript:') ||
    normalized.startsWith('vbscript:') ||
    normalized.startsWith('data:text/html')
  );
}

function isUnsafeCssValue(value: string): boolean {
  const lower = value.toLowerCase();
  return (
    lower.includes('expression(') ||
    lower.includes('javascript:') ||
    lower.includes('vbscript:') ||
    lower.includes('@import') ||
    /url\s*\(\s*['"]?\s*(?:https?:|data:text\/html|javascript:)/i.test(value)
  );
}

function sanitizeSvgWithRegex(trimmed: string): string {
  return trimmed
    .replace(/<script[\s\S]*?<\/script>/gi, '')
    .replace(/<foreignObject[\s\S]*?<\/foreignObject>/gi, '')
    .replace(/<(?:iframe|object|embed|audio|video|link|meta|base)\b[\s\S]*?(?:\/>|<\/(?:iframe|object|embed|audio|video|link|meta|base)>)/gi, '')
    .replace(/<use\b[^>]*?(?:href|xlink:href)\s*=\s*(?:"(?!#)[^"]*"|'(?!#)[^']*'|[^\s>]+)[^>]*?(?:\/>|<\/use>)/gi, '')
    .replace(/<style[\s\S]*?<\/style>/gi, (block) => (isUnsafeCssValue(block) ? '' : block))
    .replace(/\son[a-z]+\s*=\s*(?:"[^"]*"|'[^']*'|[^\s>]+)/gi, '')
    .replace(/\sstyle\s*=\s*(?:"([^"]*)"|'([^']*)')/gi, (full, d, s) =>
      isUnsafeCssValue(d ?? s ?? '') ? '' : full
    )
    .replace(/\s(?:href|xlink:href|src)\s*=\s*(?:"([^"]*)"|'([^']*)'|([^\s>]+))/gi, (full, a, b, c) =>
      isUnsafeUri(a ?? b ?? c ?? '') ? '' : full
    );
}

/**
 * Sanitizes optional AI-authored custom SVG overlays so external manifests or
 * agents can design bespoke acrylic frames safely without script injection.
 */
export function sanitizeCustomSvg(rawSvg: string | null | undefined): string | null {
  if (!rawSvg || typeof rawSvg !== 'string') return null;
  const trimmed = rawSvg.trim();
  if (!trimmed.toLowerCase().includes('<svg')) return null;

  if (typeof DOMParser !== 'undefined' && typeof XMLSerializer !== 'undefined') {
    try {
      const doc = new DOMParser().parseFromString(trimmed, 'image/svg+xml');
      const root = doc.documentElement;
      if (
        !root ||
        root.nodeName.toLowerCase() !== 'svg' ||
        doc.getElementsByTagName('parsererror').length > 0
      ) {
        return sanitizeSvgWithRegex(trimmed);
      }

      const walk = (el: Element): void => {
        const children = Array.from(el.children);
        for (const child of children) {
          const tag = child.tagName.toLowerCase();
          if (DISALLOWED_SVG_TAGS.has(tag)) {
            child.remove();
            continue;
          }
          if (tag === 'style' && isUnsafeCssValue(child.textContent ?? '')) {
            child.remove();
            continue;
          }
          if (tag === 'use') {
            const href = child.getAttribute('href') ?? child.getAttribute('xlink:href') ?? '';
            if (href && !href.trim().startsWith('#')) {
              child.remove();
              continue;
            }
          }
          for (const attr of Array.from(child.attributes)) {
            const attrName = attr.name.toLowerCase();
            if (attrName.startsWith('on')) {
              child.removeAttribute(attr.name);
            } else if (
              (attrName === 'href' || attrName === 'xlink:href' || attrName === 'src') &&
              isUnsafeUri(attr.value)
            ) {
              child.removeAttribute(attr.name);
            } else if (attrName === 'style' && isUnsafeCssValue(attr.value)) {
              child.removeAttribute(attr.name);
            }
          }
          walk(child);
        }
      };

      for (const attr of Array.from(root.attributes)) {
        const attrName = attr.name.toLowerCase();
        if (attrName.startsWith('on')) root.removeAttribute(attr.name);
        else if (attrName === 'style' && isUnsafeCssValue(attr.value)) root.removeAttribute(attr.name);
      }
      walk(root);

      return new XMLSerializer().serializeToString(root);
    } catch {
      return sanitizeSvgWithRegex(trimmed);
    }
  }

  return sanitizeSvgWithRegex(trimmed);
}

function computeBehindWordSpec(
  rawWord: string,
  W: number
): { fontSize: number; letterSpacing: number } {
  const fontSize = Math.min(
    52,
    Math.max(30, Math.round((W - 56) / Math.max(3.6, rawWord.length * 0.72)))
  );
  const letterSpacing = rawWord.length <= 4 ? 5 : rawWord.length <= 6 ? 4 : 3.2;
  return { fontSize, letterSpacing };
}

export function buildTemplateBehindSVG(
  template: TemplateId,
  copy: CardCopy,
  aspectOrSpec: AspectRatioId | AspectRatioSpec
): string {
  const { viewBoxW: W, viewBoxH: H } =
    typeof aspectOrSpec === 'string'
      ? resolveAspectSpec({ aspectRatio: aspectOrSpec })
      : aspectOrSpec;
  const ink = copy.accentColor || '#1F356B';
  const darkPanel = isLightInkColor(ink);
  const tagWord = esc((copy.tag || 'PARAPANE').split(/[·/]/)[0].trim().toUpperCase());
  const rawHeroWord = (copy.subtitle || 'PARAPANE').split(/[·\s]/)[0].trim().toUpperCase() || 'PARAPANE';
  const heroWord = esc(rawHeroWord);
  const { fontSize: behindWordSize, letterSpacing: behindWordTracking } = computeBehindWordSpec(
    rawHeroWord,
    W
  );
  const behindWordY = Math.round(H * 0.24);
  const renderBehindWord = (opacity: number) =>
    `<text x="${W / 2}" y="${behindWordY}" text-anchor="middle" font-family="'Cormorant Garamond', Georgia, serif" font-weight="700" font-size="${behindWordSize}" letter-spacing="${behindWordTracking}" fill="${ink}" fill-opacity="${opacity}">${heroWord}</text>`;

  if (template === 'magazine') {
    return `
      <svg viewBox="0 0 ${W} ${H}" xmlns="http://www.w3.org/2000/svg" width="100%" height="100%">
        ${renderBehindWord(0.3)}
        <line x1="20" y1="${Math.round(H * 0.295)}" x2="${W - 20}" y2="${Math.round(H * 0.295)}" stroke="${ink}" stroke-width="0.65" stroke-opacity="0.22"/>
        <line x1="20" y1="${Math.round(H * 0.74)}" x2="${W - 20}" y2="${Math.round(H * 0.74)}" stroke="${ink}" stroke-width="0.65" stroke-opacity="0.22"/>
        <text x="${W / 2}" y="${Math.round(H * 0.56)}" text-anchor="middle" font-family="'JetBrains Mono', monospace" font-size="8.5" letter-spacing="5" fill="${ink}" fill-opacity="0.22">${tagWord}</text>
      </svg>
    `;
  }

  if (template === 'specimen') {
    const winTop = 52;
    const winBottom = H - 134;
    const cy = Math.round((winTop + winBottom) * 0.52);
    const radius = Math.round(Math.min(W, winBottom - winTop) * 0.36);
    // Side millimeter calibration ticks printed on the rear acrylic plane for depth separation
    const tickYs = [0.22, 0.32, 0.42, 0.52, 0.62].map((f) => Math.round(H * f));
    const sideTicks = tickYs
      .map(
        (ty, idx) =>
          `<line x1="18" y1="${ty}" x2="${idx % 2 === 0 ? 27 : 23}" y2="${ty}"/>
           <line x1="${W - 18}" y1="${ty}" x2="${idx % 2 === 0 ? W - 27 : W - 23}" y2="${ty}"/>`
      )
      .join('');

    return `
      <svg viewBox="0 0 ${W} ${H}" xmlns="http://www.w3.org/2000/svg" width="100%" height="100%">
        <!-- 100% crystal-clear rear acrylic plane: crisp watermark & reticle with zero milky perimeter box -->
        ${renderBehindWord(0.22)}
        <text x="${W / 2}" y="${Math.round(winTop + (winBottom - winTop) * 0.84)}" text-anchor="middle" font-family="'JetBrains Mono', monospace" font-weight="600" font-size="9.5" letter-spacing="5.5" fill="${ink}" fill-opacity="0.22">4D · ACRYLIC · ARCHIVE</text>

        <!-- Fine depth calibration reticle & millimeter ticks on rear plane -->
        <g stroke="${ink}" stroke-opacity="0.22" stroke-width="0.7" fill="none">
          <circle cx="${W / 2}" cy="${cy}" r="${radius}" stroke-dasharray="3 4"/>
          <circle cx="${W / 2}" cy="${cy}" r="${Math.round(radius * 0.78)}" stroke-opacity="0.12"/>
          <line x1="${W / 2}" y1="${winTop + 10}" x2="${W / 2}" y2="${winBottom - 10}" stroke-opacity="0.13"/>
          <line x1="28" y1="${cy}" x2="${W - 28}" y2="${cy}" stroke-opacity="0.13"/>
          ${sideTicks}
        </g>
      </svg>
    `;
  }

  if (template === 'ticket') {
    const bandY = Math.round(H * 0.74);
    const fill = darkPanel ? 'rgba(12, 22, 44, 0.64)' : 'rgba(248, 251, 255, 0.72)';
    return `
      <svg viewBox="0 0 ${W} ${H}" xmlns="http://www.w3.org/2000/svg" width="100%" height="100%">
        ${renderBehindWord(0.24)}
        <line x1="28" y1="${Math.round(H * 0.275)}" x2="${W - 28}" y2="${Math.round(H * 0.275)}" stroke="${ink}" stroke-width="0.6" stroke-opacity="0.2"/>
        <rect x="0" y="${bandY}" width="${W}" height="${H - bandY}" fill="${fill}"/>
      </svg>
    `;
  }

  if (template === 'journal') {
    const winBottom = Math.round(H * 0.73);
    const fill = darkPanel ? 'rgba(14, 22, 38, 0.72)' : 'rgba(250, 246, 238, 0.8)';
    return `
      <svg viewBox="0 0 ${W} ${H}" xmlns="http://www.w3.org/2000/svg" width="100%" height="100%">
        ${renderBehindWord(0.22)}
        <path d="M0 0 H${W} V${H} H0 Z M20 26 V${winBottom} H${W - 20} V26 Z" fill="${fill}" fill-rule="evenodd"/>
        <rect x="20" y="26" width="${W - 40}" height="${winBottom - 26}" rx="6" fill="none" stroke="${ink}" stroke-opacity="0.2" stroke-width="0.8"/>
      </svg>
    `;
  }

  if (template === 'polaroid') {
    const winBottom = Math.round(H * 0.735);
    const fill = darkPanel ? 'rgba(14, 20, 34, 0.78)' : 'rgba(255, 255, 255, 0.84)';
    return `
      <svg viewBox="0 0 ${W} ${H}" xmlns="http://www.w3.org/2000/svg" width="100%" height="100%">
        ${renderBehindWord(0.22)}
        <path d="M0 0 H${W} V${H} H0 Z M18 22 V${winBottom} H${W - 18} V22 Z" fill="${fill}" fill-rule="evenodd"/>
        <rect x="18" y="22" width="${W - 36}" height="${winBottom - 22}" rx="3" fill="none" stroke="${ink}" stroke-opacity="0.14" stroke-width="0.8"/>
      </svg>
    `;
  }

  // minimal
  return `<svg viewBox="0 0 ${W} ${H}" xmlns="http://www.w3.org/2000/svg" width="100%" height="100%"></svg>`;
}

function estimateVisualUnits(str: string): number {
  let units = 0;
  for (const ch of str) {
    units += ch.charCodeAt(0) > 0xff ? 1.05 : 0.62;
  }
  return Math.max(1, units);
}

function computeTitleLayout(
  rawTitle: string,
  maxWidth: number,
  baseSize: number,
  baseTracking: number
): { fontSize: number; letterSpacing: number } {
  const trimmed = (rawTitle || '').trim();
  const units = estimateVisualUnits(trimmed);
  const chars = Math.max(0, trimmed.length - 1);
  const estWidth = units * baseSize + chars * baseTracking;
  if (estWidth <= maxWidth) {
    return { fontSize: baseSize, letterSpacing: baseTracking };
  }
  const ratio = maxWidth / estWidth;
  const fontSize = Math.max(14, Number((baseSize * ratio).toFixed(1)));
  const letterSpacing = Number(Math.max(0.4, baseTracking * ratio * 0.7).toFixed(2));
  return { fontSize, letterSpacing };
}

export function buildTemplateFrontSVG(
  template: TemplateId,
  copy: CardCopy,
  aspectOrSpec: AspectRatioId | AspectRatioSpec
): string {
  const { viewBoxW: W, viewBoxH: H } =
    typeof aspectOrSpec === 'string'
      ? resolveAspectSpec({ aspectRatio: aspectOrSpec })
      : aspectOrSpec;
  const ink = copy.accentColor || '#1F356B';
  const darkPanel = isLightInkColor(ink);
  const trayFill = darkPanel ? 'rgba(12, 22, 44, 0.68)' : 'rgba(255, 255, 255, 0.78)';
  const headerFill = darkPanel ? 'rgba(12, 22, 44, 0.52)' : 'rgba(255, 255, 255, 0.58)';
  const rimHighlight = darkPanel ? 'rgba(200, 225, 255, 0.34)' : 'rgba(255, 255, 255, 0.92)';

  const title = esc(copy.title);
  const sub = esc(copy.subtitle);
  const quote = esc(copy.quote);
  const tag = esc(copy.tag);
  const stamp = esc(copy.stamp);

  if (template === 'specimen') {
    const winTop = 52;
    const winBottom = H - 134;
    const cardTop = H - 126;
    const cardHeight = 110;
    const barcodeX = W - 82;
    const dividerX = W - 92;
    const titleLayout = computeTitleLayout(copy.title, dividerX - 36, 25, 3.2);

    return `
      <svg viewBox="0 0 ${W} ${H}" xmlns="http://www.w3.org/2000/svg" width="100%" height="100%">
        <!-- Outer precision UV-printed acrylic frame -->
        <rect x="11" y="11" width="${W - 22}" height="${H - 22}" rx="14" fill="none" stroke="${rimHighlight}" stroke-width="1.2" stroke-opacity="0.72"/>
        <rect x="12" y="12" width="${W - 24}" height="${H - 24}" rx="13" fill="none" stroke="${ink}" stroke-width="0.8" stroke-opacity="0.42"/>

        <!-- Top Specimen Header Strip (UV-frosted bar) -->
        <rect x="18" y="18" width="${W - 36}" height="28" rx="8" fill="${headerFill}" stroke="${ink}" stroke-width="0.65" stroke-opacity="0.22"/>
        <circle cx="29" cy="32" r="2.6" fill="${ink}" fill-opacity="0.75"/>
        <text x="37" y="34.8" font-family="'JetBrains Mono', monospace" font-size="7.8" font-weight="500" letter-spacing="1.2" fill="${ink}" fill-opacity="0.86">${tag}</text>
        ${
          stamp
            ? `<rect x="${W - 84}" y="23" width="60" height="18" rx="6" fill="${ink}" fill-opacity="0.12" stroke="${ink}" stroke-width="0.65" stroke-opacity="0.42"/>
               <text x="${W - 54}" y="34.8" text-anchor="middle" font-family="'Noto Sans SC', sans-serif" font-size="8.4" font-weight="600" fill="${ink}">${stamp}</text>`
            : ''
        }

        <!-- Crystal-Clear Showcase Window Viewfinder Corner Brackets & Side Micro-Specs -->
        <g fill="none" stroke="${ink}" stroke-width="1.15" stroke-opacity="0.48" stroke-linecap="square">
          <path d="M20 ${winTop + 14} V${winTop} H34"/>
          <path d="M${W - 34} ${winTop} H${W - 20} V${winTop + 14}"/>
          <path d="M20 ${winBottom - 14} V${winBottom} H34"/>
          <path d="M${W - 34} ${winBottom} H${W - 20} V${winBottom - 14}"/>
        </g>
        <text x="23" y="${Math.round((winTop + winBottom) / 2)}" text-anchor="middle" font-family="'JetBrains Mono', monospace" font-size="5.8" letter-spacing="2.1" fill="${ink}" fill-opacity="0.42" transform="rotate(-90 23 ${Math.round((winTop + winBottom) / 2)})">PARAPANE · 4D ACRYLIC</text>
        <text x="${W - 23}" y="${Math.round((winTop + winBottom) / 2)}" text-anchor="middle" font-family="'JetBrains Mono', monospace" font-size="5.8" letter-spacing="2.1" fill="${ink}" fill-opacity="0.42" transform="rotate(90 ${W - 23} ${Math.round((winTop + winBottom) / 2)})">3MM CAST · UV SPECIMEN</text>

        <!-- Bottom Frosted Translucent Character Profile Card (角色介绍卡) -->
        <rect x="18" y="${cardTop}" width="${W - 36}" height="${cardHeight}" rx="11" fill="${trayFill}" stroke="${ink}" stroke-width="0.8" stroke-opacity="0.3"/>
        <line x1="26" y1="${cardTop + 1}" x2="${W - 26}" y2="${cardTop + 1}" stroke="${rimHighlight}" stroke-width="1.1" stroke-opacity="0.88"/>

        <!-- Profile Card Eyebrow Row -->
        <text x="28" y="${cardTop + 14.5}" font-family="'JetBrains Mono', monospace" font-size="6.8" font-weight="600" letter-spacing="1.4" fill="${ink}" fill-opacity="0.64">CHARACTER ARCHIVE · 角色透卡档案</text>
        <text x="${W - 28}" y="${cardTop + 14.5}" text-anchor="end" font-family="'JetBrains Mono', monospace" font-size="6.8" font-weight="600" letter-spacing="1.1" fill="${ink}" fill-opacity="0.64">4D · 5 LAYERS</text>
        <line x1="26" y1="${cardTop + 21}" x2="${W - 26}" y2="${cardTop + 21}" stroke="${ink}" stroke-width="0.6" stroke-opacity="0.22"/>

        <!-- Profile Card Main Left: Character Name + Series Code -->
        <text x="28" y="${cardTop + 50}" font-family="'Noto Serif SC', serif" font-weight="700" font-size="${titleLayout.fontSize}" letter-spacing="${titleLayout.letterSpacing}" fill="${ink}">${title}</text>
        <text x="28" y="${cardTop + 67}" font-family="'JetBrains Mono', monospace" font-size="7.6" font-weight="500" letter-spacing="1.35" fill="${ink}" fill-opacity="0.72">${sub}</text>

        <!-- Profile Card Main Right: Vertical Spec Divider + Collector Barcode -->
        <line x1="${dividerX}" y1="${cardTop + 27}" x2="${dividerX}" y2="${cardTop + 71}" stroke="${ink}" stroke-width="0.6" stroke-opacity="0.22"/>
        <text x="${barcodeX + 27}" y="${cardTop + 37}" text-anchor="middle" font-family="'JetBrains Mono', monospace" font-size="6.4" font-weight="600" letter-spacing="1.1" fill="${ink}" fill-opacity="0.72">UV-3MM · ED.01</text>
        <g fill="${ink}" fill-opacity="0.74" transform="translate(${barcodeX}, ${cardTop + 42})">
          <rect x="0" y="0" width="2.2" height="25"/><rect x="4" y="0" width="1.1" height="25"/>
          <rect x="7" y="0" width="3" height="25"/><rect x="12" y="0" width="1.2" height="25"/>
          <rect x="15" y="0" width="2.2" height="25"/><rect x="19.5" y="0" width="1.4" height="25"/>
          <rect x="23" y="0" width="3.2" height="25"/><rect x="28" y="0" width="1.1" height="25"/>
          <rect x="31.5" y="0" width="2.1" height="25"/><rect x="36" y="0" width="1.2" height="25"/>
          <rect x="39.5" y="0" width="2.8" height="25"/><rect x="44.5" y="0" width="1.4" height="25"/>
          <rect x="48" y="0" width="2.2" height="25"/><rect x="52" y="0" width="1.6" height="25"/>
        </g>

        <!-- Profile Card Bottom Bio Strip (Full Width, Unobstructed) -->
        <line x1="26" y1="${cardTop + 76}" x2="${W - 26}" y2="${cardTop + 76}" stroke="${ink}" stroke-width="0.55" stroke-opacity="0.18"/>
        <text x="28" y="${cardTop + 95}" font-family="'Noto Sans SC', sans-serif" font-size="9.5" font-weight="500" letter-spacing="0.45" fill="${ink}" fill-opacity="0.86">${quote}</text>
      </svg>
    `;
  }

  if (template === 'magazine') {
    const cardTop = H - 110;
    const magTitle = computeTitleLayout(copy.title, W - 110, 25, 2.8);
    return `
      <svg viewBox="0 0 ${W} ${H}" xmlns="http://www.w3.org/2000/svg" width="100%" height="100%">
        <rect x="13" y="13" width="${W - 26}" height="${H - 26}" rx="12" fill="none" stroke="${ink}" stroke-width="0.75" stroke-opacity="0.38"/>
        <rect x="18" y="18" width="${W - 36}" height="24" rx="6" fill="${headerFill}" stroke="${ink}" stroke-width="0.5" stroke-opacity="0.18"/>
        <text x="26" y="33" font-family="'JetBrains Mono', monospace" font-size="7.8" letter-spacing="1.5" fill="${ink}" fill-opacity="0.84">${sub}</text>
        ${stamp ? `<text x="${W - 26}" y="33" text-anchor="end" font-family="'JetBrains Mono', monospace" font-size="8.2" font-weight="600" fill="${ink}">${stamp}</text>` : ''}

        <rect x="18" y="${cardTop}" width="${W - 36}" height="92" rx="10" fill="${trayFill}" stroke="${ink}" stroke-width="0.7" stroke-opacity="0.26"/>
        <text x="28" y="${cardTop + 34}" font-family="'Noto Serif SC', serif" font-weight="700" font-size="${magTitle.fontSize}" letter-spacing="${magTitle.letterSpacing}" fill="${ink}">${title}</text>
        <text x="28" y="${cardTop + 56}" font-family="'Cormorant Garamond', 'Noto Sans SC', Georgia, serif" font-style="italic" font-size="11.5" letter-spacing="0.4" fill="${ink}" fill-opacity="0.82">${quote}</text>
        <text x="28" y="${cardTop + 76}" font-family="'JetBrains Mono', monospace" font-size="7.6" letter-spacing="1.4" fill="${ink}" fill-opacity="0.65">${tag}</text>
        <g fill="${ink}" fill-opacity="0.72" transform="translate(${W - 72}, ${cardTop + 20})">
          <rect x="0" y="0" width="2" height="44"/><rect x="4" y="0" width="1" height="44"/>
          <rect x="7" y="0" width="3" height="44"/><rect x="12" y="0" width="1" height="44"/>
          <rect x="15" y="0" width="2" height="44"/><rect x="20" y="0" width="1.5" height="44"/>
          <rect x="24" y="0" width="3" height="44"/><rect x="29" y="0" width="1" height="44"/>
          <rect x="33" y="0" width="2" height="44"/><rect x="38" y="0" width="2.5" height="44"/>
        </g>
      </svg>
    `;
  }

  if (template === 'ticket') {
    const notchY = Math.round(H * 0.74);
    const ticketTitle = computeTitleLayout(copy.title, W - 110, 24, 2.8);
    return `
      <svg viewBox="0 0 ${W} ${H}" xmlns="http://www.w3.org/2000/svg" width="100%" height="100%">
        <path d="M16 24 L24 16 L${W - 24} 16 L${W - 16} 24 L${W - 16} ${notchY - 10} A10 10 0 0 0 ${W - 16} ${notchY + 10} L${W - 16} ${H - 24} L${W - 24} ${H - 16} L24 ${H - 16} L16 ${H - 24} L16 ${notchY + 10} A10 10 0 0 0 16 ${notchY - 10} Z"
              fill="none" stroke="${ink}" stroke-width="0.9" stroke-opacity="0.52"/>
        <line x1="28" y1="${notchY}" x2="${W - 28}" y2="${notchY}" stroke="${ink}" stroke-width="0.75" stroke-dasharray="3 4" stroke-opacity="0.5"/>
        <text x="26" y="34" font-family="'JetBrains Mono', monospace" font-size="8" letter-spacing="1.1" fill="${ink}" fill-opacity="0.82">${sub}</text>
        <text x="${W - 26}" y="34" text-anchor="end" font-family="'JetBrains Mono', monospace" font-size="8" fill="${ink}" fill-opacity="0.82">35MM</text>
        <text x="26" y="${H - 78}" font-family="'Noto Serif SC', serif" font-weight="700" font-size="${ticketTitle.fontSize}" letter-spacing="${ticketTitle.letterSpacing}" fill="${ink}">${title}</text>
        <text x="26" y="${H - 54}" font-family="'Noto Sans SC', sans-serif" font-size="9.6" letter-spacing="0.4" fill="${ink}" fill-opacity="0.82">${quote}</text>
        <text x="26" y="${H - 31}" font-family="'JetBrains Mono', monospace" font-size="7.8" letter-spacing="1.2" fill="${ink}" fill-opacity="0.66">${tag}</text>
        ${
          stamp
            ? `<g transform="translate(${W - 52}, ${H - 64}) rotate(-12)">
                 <circle cx="0" cy="0" r="19" fill="none" stroke="${ink}" stroke-width="1.2" stroke-opacity="0.76"/>
                 <circle cx="0" cy="0" r="15.5" fill="none" stroke="${ink}" stroke-width="0.5" stroke-dasharray="2 2" stroke-opacity="0.65"/>
                 <text x="0" y="3.5" text-anchor="middle" font-family="'Noto Sans SC', sans-serif" font-size="8.5" font-weight="600" fill="${ink}">${stamp}</text>
               </g>`
            : ''
        }
      </svg>
    `;
  }

  if (template === 'journal') {
    const winBottom = Math.round(H * 0.73);
    const journalTitle = computeTitleLayout(copy.title, W - 120, 24, 2.8);
    return `
      <svg viewBox="0 0 ${W} ${H}" xmlns="http://www.w3.org/2000/svg" width="100%" height="100%">
        <path d="M16 38 V22 H32 M${W - 32} 22 H${W - 16} V38 M16 ${winBottom - 12} V${winBottom + 4} H32 M${W - 32} ${winBottom + 4} H${W - 16} V${winBottom - 12}" fill="none" stroke="${ink}" stroke-width="1.2" stroke-opacity="0.52"/>
        <text x="28" y="${H - 82}" font-family="'Noto Serif SC', serif" font-weight="700" font-size="${journalTitle.fontSize}" letter-spacing="${journalTitle.letterSpacing}" fill="${ink}">${title}</text>
        ${
          stamp
            ? `<rect x="${W - 86}" y="${H - 100}" width="58" height="20" rx="10" fill="${ink}" fill-opacity="0.12"/>
               <text x="${W - 57}" y="${H - 86.5}" text-anchor="middle" font-family="'Noto Sans SC', sans-serif" font-size="9.2" fill="${ink}">${stamp}</text>`
            : ''
        }
        <text x="28" y="${H - 56}" font-family="'Noto Sans SC', sans-serif" font-size="9.8" letter-spacing="0.4" fill="${ink}" fill-opacity="0.8">${quote}</text>
        <text x="28" y="${H - 32}" font-family="'JetBrains Mono', monospace" font-size="7.8" letter-spacing="1.2" fill="${ink}" fill-opacity="0.62">${tag} · ${sub}</text>
      </svg>
    `;
  }

  if (template === 'polaroid') {
    const polaroidTitle = computeTitleLayout(copy.title, W - 52, 24, 2);
    return `
      <svg viewBox="0 0 ${W} ${H}" xmlns="http://www.w3.org/2000/svg" width="100%" height="100%">
        <text x="24" y="${H - 78}" font-family="'Cormorant Garamond', 'Noto Serif SC', serif" font-weight="700" font-size="${polaroidTitle.fontSize}" letter-spacing="${polaroidTitle.letterSpacing}" fill="${ink}">${title}</text>
        <text x="24" y="${H - 54}" font-family="'Noto Sans SC', sans-serif" font-size="9.8" letter-spacing="0.45" fill="${ink}" fill-opacity="0.78">${quote}</text>
        <line x1="24" y1="${H - 38}" x2="${W - 24}" y2="${H - 38}" stroke="${ink}" stroke-opacity="0.18" stroke-width="0.7"/>
        <text x="24" y="${H - 22}" font-family="'JetBrains Mono', monospace" font-size="7.6" letter-spacing="1.3" fill="${ink}" fill-opacity="0.6">${sub}</text>
        <text x="${W - 24}" y="${H - 22}" text-anchor="end" font-family="'JetBrains Mono', monospace" font-size="7.6" letter-spacing="1.1" fill="${ink}" fill-opacity="0.6">${tag}</text>
      </svg>
    `;
  }

  // minimal
  const minimalTitle = computeTitleLayout(copy.title, W - 52, 23, 3);
  return `
    <svg viewBox="0 0 ${W} ${H}" xmlns="http://www.w3.org/2000/svg" width="100%" height="100%">
      <text x="24" y="34" font-family="'JetBrains Mono', monospace" font-size="8" letter-spacing="1.8" fill="${ink}" fill-opacity="0.68">${tag}</text>
      ${
        stamp
          ? `<circle cx="${W - 34}" cy="31" r="11" fill="none" stroke="${ink}" stroke-width="0.9" stroke-opacity="0.58"/>
             <text x="${W - 34}" y="34.5" text-anchor="middle" font-family="'Noto Serif SC', serif" font-size="9.5" fill="${ink}">${stamp}</text>`
          : ''
      }
      <text x="24" y="${H - 44}" font-family="'Noto Serif SC', serif" font-weight="700" font-size="${minimalTitle.fontSize}" letter-spacing="${minimalTitle.letterSpacing}" fill="${ink}">${title}</text>
      <text x="24" y="${H - 24}" font-family="'JetBrains Mono', monospace" font-size="7.8" letter-spacing="1.4" fill="${ink}" fill-opacity="0.65">${sub}</text>
    </svg>
  `;
}
