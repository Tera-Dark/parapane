import { ArrowUpRight, Focus, Layers, Sparkles, X } from 'lucide-react';
import { useMemo, useRef, useState } from 'react';
import type { Translations } from '../i18n/translations';
import type { Locale } from '../types/card';
import { resolveAspectSpec, SCENE_META } from '../types/card';
import { LAYER_LAYOUT_SPEC } from '../utils/layerLayout';
import { computeHeroFloatShadow } from '../utils/parallaxMath';
import {
  getSamplePackPreset,
  PUBLIC_PHOTO_25D_PACKS,
  SAMPLE_PACKS,
  type SamplePackMeta,
} from '../utils/samplePacks';
import { buildTemplateBehindSVG, buildTemplateFrontSVG } from '../utils/templates';

interface ShowcaseGalleryModalProps {
  open: boolean;
  t: Translations;
  locale: Locale;
  activePackId: string | null;
  onClose: () => void;
  onSelectPack: (packId: string) => void;
  onQuickExportPackPng: (packId: string, pureMode?: boolean) => void;
}

const AI_GIRL_IDS = new Set(['gpt-girl', 'claude-girl', 'grok-girl', 'gemini-girl', 'deepseek-girl']);
const MINI_SLICE_FACTORS = [0.22, 0.48, 0.74];

function ShowcaseMiniCard({
  pack,
  t,
  locale,
  exploded,
  pureMode,
  active,
  onSelect,
  onQuickExportPng,
}: {
  pack: SamplePackMeta;
  t: Translations;
  locale: Locale;
  exploded: boolean;
  pureMode: boolean;
  active: boolean;
  onSelect: () => void;
  onQuickExportPng: () => void;
}) {
  const cardRef = useRef<HTMLDivElement>(null);
  const shadowRef = useRef<HTMLDivElement>(null);
  const layerRefs = useRef<Record<'l1' | 'l2' | 'l3' | 'l4' | 'l5', HTMLDivElement | null>>({
    l1: null,
    l2: null,
    l3: null,
    l4: null,
    l5: null,
  });
  const opticalRef = useRef<HTMLDivElement>(null);
  const glassRef = useRef<HTMLDivElement>(null);

  const preset = useMemo(() => getSamplePackPreset(pack.id), [pack.id]);
  const copy = locale === 'zh' ? pack.copyZh : pack.copyEn;
  const spec = useMemo(
    () =>
      resolveAspectSpec({
        aspectRatio: pack.recommendedAspectRatio ?? '64:100',
        customWidthMm: pack.recommendedCustomWidthMm,
        customHeightMm: pack.recommendedCustomHeightMm,
      }),
    [pack.recommendedAspectRatio, pack.recommendedCustomWidthMm, pack.recommendedCustomHeightMm]
  );
  const behindSvg = useMemo(
    () => buildTemplateBehindSVG(pack.recommendedTemplate, copy, spec),
    [pack.recommendedTemplate, copy, spec]
  );
  const frontSvg = useMemo(
    () => buildTemplateFrontSVG(pack.recommendedTemplate, copy, spec),
    [pack.recommendedTemplate, copy, spec]
  );

  const baseRx = exploded ? 12 : 0;
  const baseRy = exploded ? -22 : 0;
  const zOffsets = exploded
    ? { l1: -34, l2: -14, l3: 6, l4: 26, l5: 42 }
    : { l1: -11, l2: -4, l3: 4, l4: 10, l5: 14 };
  const pFactors = { l1: -0.9, l2: -0.4, l3: 0.32, l4: 0.85, l5: 0.1 };
  const effectivePure = pureMode || Boolean(pack.recommendedPureMode);
  const baseShadow = computeHeroFloatShadow(baseRx, baseRy);

  const applyTiltDom = (rxDelta: number, ryDelta: number, px: number, py: number) => {
    const rx = baseRx + (exploded ? rxDelta * 0.45 : rxDelta);
    const ry = baseRy + (exploded ? ryDelta * 0.45 : ryDelta);
    const hs = computeHeroFloatShadow(rx, ry);
    if (cardRef.current) {
      cardRef.current.style.transform = `rotateX(${rx.toFixed(2)}deg) rotateY(${ry.toFixed(2)}deg) ${exploded ? 'scale(0.88)' : ''}`;
      cardRef.current.style.setProperty('--hero-sx', `${hs.x}px`);
      cardRef.current.style.setProperty('--hero-sy', `${hs.y}px`);
    }
    if (shadowRef.current) {
      shadowRef.current.style.transform = `translate3d(${(-ry * 0.9).toFixed(1)}px, ${(14 + rx * 0.6).toFixed(1)}px, -22px)`;
    }
    (['l1', 'l2', 'l3', 'l4', 'l5'] as const).forEach((k) => {
      const el = layerRefs.current[k];
      if (!el) return;
      el.style.transform = `translate3d(${(ry * pFactors[k]).toFixed(1)}px, ${(-rx * pFactors[k]).toFixed(1)}px, ${zOffsets[k]}px)`;
    });
    if (opticalRef.current) {
      opticalRef.current.style.setProperty('--pointer-x', `${px.toFixed(1)}%`);
      opticalRef.current.style.setProperty('--pointer-y', `${py.toFixed(1)}%`);
    }
    if (glassRef.current) {
      glassRef.current.style.setProperty('--pointer-x', `${px.toFixed(1)}%`);
      glassRef.current.style.setProperty('--pointer-y', `${py.toFixed(1)}%`);
    }
  };

  const dark = SCENE_META[pack.recommendedScene].dark;

  return (
    <article
      className={`rounded-[22px] apple-glass-card overflow-hidden flex flex-col transition-all ${
        active
          ? 'ring-2 ring-[var(--apple-accent)] border-[var(--apple-accent)]'
          : ''
      }`}
    >
      {/* Interactive 3D Acrylic Stage Preview */}
      <div
        onPointerMove={(e) => {
          const rect = e.currentTarget.getBoundingClientRect();
          const nx = ((e.clientX - rect.left) / rect.width) * 2 - 1;
          const ny = ((e.clientY - rect.top) / rect.height) * 2 - 1;
          applyTiltDom(
            Math.max(-14, Math.min(14, -ny * 13)),
            Math.max(-16, Math.min(16, nx * 15)),
            Math.max(0, Math.min(100, ((nx + 1) / 2) * 100)),
            Math.max(0, Math.min(100, ((ny + 1) / 2) * 100))
          );
        }}
        onPointerLeave={() => applyTiltDom(0, 0, 50, 50)}
        className={`relative h-[320px] sm:h-[340px] flex items-center justify-center overflow-hidden scene-${pack.recommendedScene} select-none`}
        style={{ perspective: '1050px' }}
      >
        {/* Top corner badge */}
        <span
          className={`absolute top-2.5 left-2.5 z-20 px-2 py-0.5 rounded-full text-[10px] font-mono-code font-medium backdrop-blur-md border ${
            dark
              ? 'bg-slate-950/65 text-sky-200 border-white/15'
              : 'bg-white/78 text-slate-800 border-slate-900/10'
          }`}
        >
          {locale === 'zh' ? pack.badgeZh : pack.badgeEn}
        </span>

        <div
          ref={cardRef}
          className="relative transition-transform duration-200 ease-out"
          style={{
            width: spec.widthRatio / spec.heightRatio < 0.6 ? '152px' : '176px',
            aspectRatio: `${spec.widthRatio} / ${spec.heightRatio}`,
            transformStyle: 'preserve-3d',
            transform: `rotateX(${baseRx}deg) rotateY(${baseRy}deg) ${exploded ? 'scale(0.88)' : ''}`,
            ['--hero-sx' as string]: `${baseShadow.x}px`,
            ['--hero-sy' as string]: `${baseShadow.y}px`,
          }}
        >
          {/* Cast shadow */}
          <div
            ref={shadowRef}
            className="card-cast-shadow"
            style={{
              transform: `translate3d(${-baseRy * 0.9}px, ${14 + baseRx * 0.6}px, -22px)`,
              borderRadius: '14px',
            }}
          />

          {/* Clear acrylic slab */}
          <div
            className="acrylic-slab"
            style={{
              transform: `translateZ(${zOffsets.l1 - 2}px)`,
              borderRadius: '14px',
            }}
          />

          {/* Stacked 3D PMMA Edge Thickness Slices */}
          {!exploded &&
            MINI_SLICE_FACTORS.map((f) => (
              <div
                key={f}
                aria-hidden="true"
                className="acrylic-edge-slice"
                style={{
                  borderRadius: '14px',
                  transform: `translateZ(${(zOffsets.l1 - 2 + (zOffsets.l5 - (zOffsets.l1 - 2)) * f).toFixed(1)}px)`,
                }}
              />
            ))}

          {/* L1 */}
          <div
            ref={(el) => {
              layerRefs.current.l1 = el;
            }}
            className="card-layer"
            style={{
              borderRadius: '14px',
              transform: `translate3d(${baseRy * pFactors.l1}px, ${-baseRx * pFactors.l1}px, ${zOffsets.l1}px)`,
            }}
          >
            <div className="card-layer-inner" style={{ borderRadius: '14px' }}>
              <div className="card-layer-content">
                {preset.l1.url && (
                  <img
                    src={preset.l1.url}
                    alt=""
                    draggable={false}
                    className={LAYER_LAYOUT_SPEC.l1.stageSizeClass}
                    style={{
                      opacity: preset.l1.opacity,
                      transform: `translate(${preset.l1.offsetX * 0.55}px, ${preset.l1.offsetY * 0.55}px) scale(${preset.l1.scale})`,
                    }}
                  />
                )}
                {!effectivePure && (
                  <div className="absolute inset-0" dangerouslySetInnerHTML={{ __html: behindSvg }} />
                )}
              </div>
            </div>
          </div>

          {/* L2 */}
          <div
            ref={(el) => {
              layerRefs.current.l2 = el;
            }}
            className="card-layer"
            style={{
              borderRadius: '14px',
              transform: `translate3d(${baseRy * pFactors.l2}px, ${-baseRx * pFactors.l2}px, ${zOffsets.l2}px)`,
            }}
          >
            <div className="card-layer-inner" style={{ borderRadius: '14px' }}>
              <div className="card-layer-content">
                {preset.l2.url && (
                  <img
                    src={preset.l2.url}
                    alt=""
                    draggable={false}
                    className={LAYER_LAYOUT_SPEC.l2.stageSizeClass}
                    style={{
                      opacity: preset.l2.opacity,
                      transform: `translate(${preset.l2.offsetX * 0.55}px, ${preset.l2.offsetY * 0.55}px) scale(${preset.l2.scale})`,
                    }}
                  />
                )}
              </div>
            </div>
          </div>

          {/* L3 Hero */}
          <div
            ref={(el) => {
              layerRefs.current.l3 = el;
            }}
            className="card-layer"
            style={{
              borderRadius: '14px',
              transform: `translate3d(${baseRy * pFactors.l3}px, ${-baseRx * pFactors.l3}px, ${zOffsets.l3}px)`,
            }}
          >
            <div className="card-layer-inner" style={{ borderRadius: '14px' }}>
              <div className="card-layer-content">
                {preset.l3.url && (
                  <img
                    src={preset.l3.url}
                    alt={locale === 'zh' ? pack.nameZh : pack.nameEn}
                    draggable={false}
                    className={`${LAYER_LAYOUT_SPEC.l3.stageSizeClass} character-float-shadow`}
                    style={{
                      opacity: preset.l3.opacity,
                      transform: `translate(${preset.l3.offsetX * 0.55}px, ${preset.l3.offsetY * 0.55}px) scale(${preset.l3.scale})`,
                    }}
                  />
                )}
              </div>
            </div>
          </div>

          {/* L4 Foreground Charms */}
          <div
            ref={(el) => {
              layerRefs.current.l4 = el;
            }}
            className="card-layer"
            style={{
              borderRadius: '14px',
              transform: `translate3d(${baseRy * pFactors.l4}px, ${-baseRx * pFactors.l4}px, ${zOffsets.l4}px)`,
            }}
          >
            <div className="card-layer-inner" style={{ borderRadius: '14px' }}>
              <div className="card-layer-content">
                {preset.l4.url && (
                  <img
                    src={preset.l4.url}
                    alt=""
                    draggable={false}
                    className={`${LAYER_LAYOUT_SPEC.l4.stageSizeClass} popout-fg-shadow`}
                    style={{
                      opacity: preset.l4.opacity,
                      transform: `translate(${preset.l4.offsetX * 0.55}px, ${preset.l4.offsetY * 0.55}px) scale(${preset.l4.scale})`,
                    }}
                  />
                )}
              </div>
            </div>
          </div>

          {/* L5 Front SVG + Optical Coating */}
          <div
            ref={(el) => {
              layerRefs.current.l5 = el;
            }}
            className="card-layer"
            style={{
              borderRadius: '14px',
              transform: `translate3d(${baseRy * pFactors.l5}px, ${-baseRx * pFactors.l5}px, ${zOffsets.l5}px)`,
            }}
          >
            <div className="card-layer-inner" style={{ borderRadius: '14px' }}>
              <div className="card-layer-content">
                {!effectivePure && (
                  <>
                    <div className="absolute inset-0" dangerouslySetInnerHTML={{ __html: frontSvg }} />
                    <div
                      ref={opticalRef}
                      className={`optical-layer coat-${pack.recommendedCoating}`}
                      style={{
                        borderRadius: '14px',
                        ['--pointer-x' as string]: '50%',
                        ['--pointer-y' as string]: '50%',
                      }}
                    />
                    <div
                      ref={glassRef}
                      className="acrylic-front-glass"
                      style={{
                        borderRadius: '14px',
                        ['--pointer-x' as string]: '50%',
                        ['--pointer-y' as string]: '50%',
                      }}
                    />
                  </>
                )}
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Style Specification Footer & 1-Click Studio Load */}
      <div className="p-3.5 flex-1 flex flex-col justify-between gap-2.5 border-t border-slate-900/8 dark:border-white/10">
        <div className="space-y-2.5">
          <div className="min-w-0">
            <h3 className="text-sm font-semibold text-slate-900 dark:text-slate-100 truncate">
              {locale === 'zh' ? pack.nameZh : pack.nameEn}
            </h3>
            <p className="text-[11px] text-slate-500 dark:text-slate-400 truncate mt-0.5">
              {copy.quote}
            </p>
          </div>

          <div className="flex flex-wrap gap-1 text-[10px]">
            <span className="px-1.5 py-0.5 rounded-md bg-slate-900/[0.05] dark:bg-white/[0.08] text-slate-700 dark:text-slate-200 whitespace-nowrap">
              {t.templates[pack.recommendedTemplate].name}
            </span>
            <span className="px-1.5 py-0.5 rounded-md bg-slate-900/[0.05] dark:bg-white/[0.08] text-slate-700 dark:text-slate-200 whitespace-nowrap">
              {t.scenes[pack.recommendedScene]}
            </span>
            <span className="px-1.5 py-0.5 rounded-md bg-slate-900/[0.05] dark:bg-white/[0.08] text-slate-700 dark:text-slate-200 whitespace-nowrap">
              {t.coatings[pack.recommendedCoating].name}
            </span>
            <span className="px-1.5 py-0.5 rounded-md bg-slate-900/[0.05] dark:bg-white/[0.08] text-slate-700 dark:text-slate-200 whitespace-nowrap">
              {t.craft.fxOptions[pack.recommendedFx]}
            </span>
          </div>
        </div>

        <div className="flex items-center gap-1.5 mt-auto">
          <button
            type="button"
            onClick={onQuickExportPng}
            aria-label={`${pack.nameZh} ${t.actions.quickPngTooltip}`}
            title={t.actions.quickPngTooltip}
            className="h-9 px-3 rounded-full apple-glass-pill text-[11px] font-medium text-slate-800 dark:text-slate-100 shrink-0 cursor-pointer"
          >
            PNG
          </button>
          <button
            type="button"
            onClick={onSelect}
            className="flex-1 h-9 px-3 rounded-full apple-glass-prominent text-xs font-medium flex items-center justify-center gap-1.5 cursor-pointer whitespace-nowrap"
          >
            <span>{t.showcase.loadIntoStudio}</span>
            <ArrowUpRight className="w-3.5 h-3.5" aria-hidden="true" />
          </button>
        </div>
      </div>
    </article>
  );
}

export function ShowcaseGalleryModal({
  open,
  t,
  locale,
  activePackId,
  onClose,
  onSelectPack,
  onQuickExportPackPng,
}: ShowcaseGalleryModalProps) {
  const [collectionTab, setCollectionTab] = useState<'ai' | 'photo25d'>('ai');
  const [explodedAll, setExplodedAll] = useState(false);
  const [pureAll, setPureAll] = useState(false);

  if (!open) return null;

  const aiGirlPacks = SAMPLE_PACKS.filter((p) => AI_GIRL_IDS.has(p.id));
  const displayedPacks = collectionTab === 'photo25d' ? PUBLIC_PHOTO_25D_PACKS : aiGirlPacks;

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="showcase-modal-title"
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
      className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/42 backdrop-blur-md p-3 sm:p-5 overflow-y-auto"
    >
      <div className="w-full max-w-[1380px] max-h-[92dvh] flex flex-col rounded-[28px] apple-glass-panel overflow-hidden text-slate-900 dark:text-slate-100">
        {/* Header */}
        <div className="px-5 py-4 border-b border-slate-900/8 dark:border-white/10 flex flex-wrap items-center justify-between gap-3 shrink-0">
          <div className="min-w-0">
            <div className="flex items-center gap-2">
              <Sparkles className="w-4 h-4 text-[var(--apple-accent-text)] shrink-0" aria-hidden="true" />
              <h2 id="showcase-modal-title" className="text-base font-semibold tracking-tight">
                {t.showcase.title}
              </h2>
            </div>
            <p className="text-xs text-slate-600 dark:text-slate-300 mt-0.5">
              {t.showcase.subtitle}
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2 shrink-0">
            <div className="inline-flex p-0.5 rounded-full apple-segmented">
              <button
                type="button"
                aria-pressed={collectionTab === 'ai'}
                onClick={() => setCollectionTab('ai')}
                className={`px-3 py-1 rounded-full text-xs font-medium cursor-pointer whitespace-nowrap ${
                  collectionTab === 'ai'
                    ? 'apple-segmented-active font-semibold'
                    : 'text-slate-600 dark:text-slate-300'
                }`}
              >
                {t.showcase.tabAiGirls}
              </button>
              <button
                type="button"
                aria-pressed={collectionTab === 'photo25d'}
                onClick={() => setCollectionTab('photo25d')}
                className={`px-3 py-1 rounded-full text-xs font-medium cursor-pointer whitespace-nowrap ${
                  collectionTab === 'photo25d'
                    ? 'apple-segmented-active font-semibold'
                    : 'text-slate-600 dark:text-slate-300'
                }`}
              >
                {t.showcase.tabPhoto25d}
              </button>
            </div>

            <button
              type="button"
              onClick={() => setPureAll((prev) => !prev)}
              aria-pressed={pureAll}
              className={`h-8 px-3.5 rounded-full text-xs font-medium flex items-center gap-1.5 cursor-pointer ${
                pureAll
                  ? 'apple-glass-prominent'
                  : 'apple-glass-pill text-slate-800 dark:text-slate-100'
              }`}
            >
              <Focus className="w-3.5 h-3.5" aria-hidden="true" />
              <span>{t.showcase.pureToggle}</span>
            </button>

            <button
              type="button"
              onClick={() => setExplodedAll((prev) => !prev)}
              aria-pressed={explodedAll}
              className={`h-8 px-3.5 rounded-full text-xs font-medium flex items-center gap-1.5 cursor-pointer ${
                explodedAll
                  ? 'apple-glass-prominent'
                  : 'apple-glass-pill text-slate-800 dark:text-slate-100'
              }`}
            >
              <Layers className="w-3.5 h-3.5" aria-hidden="true" />
              <span>{explodedAll ? t.showcase.collapseToggle : t.showcase.explodeToggle}</span>
            </button>

            <button
              type="button"
              onClick={onClose}
              aria-label={t.actions.close}
              className="w-8 h-8 rounded-full apple-glass-pill flex items-center justify-center text-slate-600 dark:text-slate-200 cursor-pointer"
            >
              <X className="w-4 h-4" aria-hidden="true" />
            </button>
          </div>
        </div>

        {/* Multi-Style Exhibition Grid */}
        <div className="flex-1 overflow-y-auto p-4 sm:p-5">
          <div
            className={`grid grid-cols-1 sm:grid-cols-2 ${
              collectionTab === 'photo25d' ? 'lg:grid-cols-4' : 'lg:grid-cols-3 xl:grid-cols-5'
            } gap-3.5`}
          >
            {displayedPacks.map((pack) => (
              <ShowcaseMiniCard
                key={pack.id}
                pack={pack}
                t={t}
                locale={locale}
                exploded={explodedAll}
                pureMode={pureAll}
                active={activePackId === pack.id}
                onQuickExportPng={() =>
                  onQuickExportPackPng(pack.id, pureAll || Boolean(pack.recommendedPureMode))
                }
                onSelect={() => {
                  onSelectPack(pack.id);
                  onClose();
                }}
              />
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
