import {
  Archive,
  ArrowDown,
  ArrowUp,
  ChevronDown,
  ChevronUp,
  FolderUp,
  Eye,
  EyeOff,
  Link2,
  RotateCcw,
  Trash2,
  Upload,
} from 'lucide-react';
import { useState } from 'react';
import type { Translations } from '../../i18n/translations';
import type {
  AlphaMode,
  BlendMode,
  ExplodedLayerId,
  LayerConfig,
  LayerKey,
  Locale,
} from '../../types/card';
import {
  PUBLIC_PHOTO_25D_PACKS,
  STUDIO_SAMPLE_PACKS,
  type SamplePackMeta,
} from '../../utils/samplePacks';

interface LayersTabProps {
  t: Translations;
  locale: Locale;
  samplePackId: string | null;
  layers: Record<LayerKey, LayerConfig>;
  exploded: boolean;
  focusedLayer: ExplodedLayerId | null;
  onSelectSamplePack: (packId: string) => void;
  onCopyShareLink: () => void;
  onSelectFocusedLayer: (layer: ExplodedLayerId | null) => void;
  onTriggerBatchUpload: () => void;
  onTriggerLayerUpload: (key: LayerKey) => void;
  onUpdateLayer: (key: LayerKey, patch: Partial<LayerConfig>, reprocessAlpha?: boolean) => void;
  onSwapLayers: (a: LayerKey, b: LayerKey) => void;
  onClearLayer: (key: LayerKey) => void;
  onResetLayer: (key: LayerKey) => void;
  onSaveLayerToVault: (key: LayerKey) => void;
}

const LAYER_ORDER: LayerKey[] = ['l3', 'l4', 'l2', 'l1'];
const DEPTH_ORDER: LayerKey[] = ['l4', 'l3', 'l2', 'l1'];

export function LayersTab({
  t,
  locale,
  samplePackId,
  layers,
  exploded,
  focusedLayer,
  onSelectSamplePack,
  onCopyShareLink,
  onSelectFocusedLayer,
  onTriggerBatchUpload,
  onTriggerLayerUpload,
  onUpdateLayer,
  onSwapLayers,
  onClearLayer,
  onResetLayer,
  onSaveLayerToVault,
}: LayersTabProps) {
  const [expandedLayer, setExpandedLayer] = useState<LayerKey>('l3');

  const layerMeta: Record<LayerKey, { name: string; sub: string }> = {
    l1: { name: t.layers.l1Name, sub: t.layers.l1Sub },
    l2: { name: t.layers.l2Name, sub: t.layers.l2Sub },
    l3: { name: t.layers.l3Name, sub: t.layers.l3Sub },
    l4: { name: t.layers.l4Name, sub: t.layers.l4Sub },
  };

  const renderPackGrid = (packs: SamplePackMeta[]) => (
    <div className="grid grid-cols-2 gap-2">
      {packs.map((pack) => {
        const active = samplePackId === pack.id;
        return (
          <button
            key={pack.id}
            type="button"
            onClick={() => onSelectSamplePack(pack.id)}
            aria-pressed={active}
            className={`px-3 py-2.5 rounded-[16px] text-left cursor-pointer ${
              active
                ? 'apple-glass-prominent'
                : 'apple-glass-card text-slate-800 dark:text-slate-100 hover:bg-white/75 dark:hover:bg-white/[0.12]'
            }`}
          >
            <div className="flex items-center gap-2">
              <span
                className="w-2.5 h-2.5 rounded-full shrink-0 border border-white/60 shadow-xs"
                style={{ backgroundColor: pack.swatch }}
              />
              <span className="text-[11.5px] font-semibold truncate">
                {locale === 'zh' ? pack.nameZh : pack.nameEn}
              </span>
            </div>
            {(pack.badgeZh || pack.badgeEn) && (
              <div
                className={`mt-1 text-[10px] font-mono-code truncate ${
                  active ? 'opacity-88' : 'text-slate-500 dark:text-slate-400'
                }`}
              >
                {locale === 'zh' ? pack.badgeZh : pack.badgeEn}
              </div>
            )}
          </button>
        );
      })}
    </div>
  );

  return (
    <div className="space-y-5">
      {/* Built-in Offline Multi-Layer Sample Packs (5 AI-Girls + 1 Botanical) */}
      <section className="space-y-2.5">
        <div>
          <h3 className="text-xs font-semibold text-slate-900 dark:text-slate-100">
            {t.layers.samplePacksTitle}
          </h3>
          <p className="text-[11px] text-slate-600 dark:text-slate-300 mt-0.5">
            {t.layers.samplePacksHint}
          </p>
        </div>
        {renderPackGrid(STUDIO_SAMPLE_PACKS)}
      </section>

      {/* Public Real-Photo 2.5D Showcase Packs */}
      <section className="space-y-2.5 pt-3 border-t border-slate-900/8 dark:border-white/10">
        <div className="flex items-start justify-between gap-2">
          <div className="min-w-0">
            <h3 className="text-xs font-semibold text-slate-900 dark:text-slate-100">
              {t.layers.photo25dTitle}
            </h3>
            <p className="text-[11px] text-slate-600 dark:text-slate-300 mt-0.5">
              {t.layers.photo25dHint}
            </p>
          </div>
          {samplePackId && (
            <button
              type="button"
              onClick={onCopyShareLink}
              className="shrink-0 h-7 px-2.5 rounded-full apple-glass-pill text-[10.5px] font-medium text-slate-700 dark:text-slate-200 flex items-center gap-1 cursor-pointer whitespace-nowrap"
            >
              <Link2 className="w-3 h-3" aria-hidden="true" />
              <span>{t.actions.copyShareLink}</span>
            </button>
          )}
        </div>
        {renderPackGrid(PUBLIC_PHOTO_25D_PACKS)}
      </section>

      {/* Batch Import Strip */}
      <div className="flex items-center justify-between gap-2 pt-3 border-t border-slate-900/8 dark:border-white/10">
        <span className="text-[11px] text-slate-600 dark:text-slate-300">{t.layers.dropHint}</span>
        <button
          type="button"
          onClick={onTriggerBatchUpload}
          className="shrink-0 h-8 px-3 rounded-full apple-glass-pill text-[11px] font-medium text-slate-800 dark:text-slate-100 flex items-center gap-1.5 cursor-pointer whitespace-nowrap"
        >
          <FolderUp className="w-3.5 h-3.5" aria-hidden="true" />
          <span>{t.actions.batchImport}</span>
        </button>
      </div>

      {/* Layer Stack */}
      <div className="space-y-2.5">
        {LAYER_ORDER.map((key) => {
          const layer = layers[key];
          const meta = layerMeta[key];
          const displayName = layer.customName?.trim() || meta.name;
          const hasImage = Boolean(layer.processedUrl);
          const isOpen = expandedLayer === key;
          const isSoloFocused = exploded && focusedLayer === key;

          return (
            <div
              key={key}
              className={`rounded-[18px] apple-glass-card overflow-hidden transition-all ${
                isSoloFocused
                  ? 'ring-2 ring-[var(--apple-accent)] border-[var(--apple-accent)]'
                  : ''
              }`}
            >
              <div className="p-2.5 flex items-center gap-2.5">
                <button
                  type="button"
                  onClick={() => onTriggerLayerUpload(key)}
                  aria-label={`${t.actions.upload} ${displayName}`}
                  className="w-11 h-11 shrink-0 rounded-[12px] border border-dashed border-slate-900/20 dark:border-white/25 checker-bg overflow-hidden flex items-center justify-center cursor-pointer"
                >
                  {hasImage ? (
                    <img
                      src={layer.processedUrl!}
                      alt={displayName}
                      referrerPolicy="no-referrer"
                      className="w-full h-full object-contain"
                    />
                  ) : (
                    <span className="font-mono-code text-[10px] uppercase text-slate-500 dark:text-slate-400">
                      {key}
                    </span>
                  )}
                </button>

                <div className="flex-1 min-w-0">
                  <div className="flex items-center justify-between gap-1">
                    <button
                      type="button"
                      onClick={() => {
                        if (exploded) {
                          onSelectFocusedLayer(focusedLayer === key ? null : key);
                        }
                        setExpandedLayer(key);
                      }}
                      className="text-left text-xs font-semibold text-slate-900 dark:text-slate-100 truncate hover:text-[#1F356B] dark:hover:text-sky-300 transition-colors cursor-pointer"
                    >
                      {displayName}
                    </button>
                    <div className="flex items-center gap-0.5 shrink-0">
                      {(() => {
                        const depthIdx = DEPTH_ORDER.indexOf(key);
                        const forwardTarget = depthIdx > 0 ? DEPTH_ORDER[depthIdx - 1] : null;
                        const backwardTarget =
                          depthIdx >= 0 && depthIdx < DEPTH_ORDER.length - 1
                            ? DEPTH_ORDER[depthIdx + 1]
                            : null;
                        return (
                          <>
                            {forwardTarget && (
                              <button
                                type="button"
                                onClick={() => onSwapLayers(key, forwardTarget)}
                                aria-label={t.layers.moveUp}
                                title={t.layers.moveUp}
                                className="w-6 h-7 rounded-full flex items-center justify-center text-slate-500 dark:text-slate-400 hover:bg-white/60 dark:hover:bg-white/10 cursor-pointer"
                              >
                                <ArrowUp className="w-3 h-3" aria-hidden="true" />
                              </button>
                            )}
                            {backwardTarget && (
                              <button
                                type="button"
                                onClick={() => onSwapLayers(key, backwardTarget)}
                                aria-label={t.layers.moveDown}
                                title={t.layers.moveDown}
                                className="w-6 h-7 rounded-full flex items-center justify-center text-slate-500 dark:text-slate-400 hover:bg-white/60 dark:hover:bg-white/10 cursor-pointer"
                              >
                                <ArrowDown className="w-3 h-3" aria-hidden="true" />
                              </button>
                            )}
                          </>
                        );
                      })()}
                      <button
                        type="button"
                        onClick={() => onUpdateLayer(key, { visible: !layer.visible })}
                        aria-label={`${layer.visible ? t.actions.hide : t.actions.show} ${meta.name}`}
                        className="w-7 h-7 rounded-full flex items-center justify-center text-slate-600 dark:text-slate-300 hover:bg-white/60 dark:hover:bg-white/10 cursor-pointer"
                      >
                        {layer.visible ? (
                          <Eye className="w-3.5 h-3.5" aria-hidden="true" />
                        ) : (
                          <EyeOff className="w-3.5 h-3.5 opacity-45" aria-hidden="true" />
                        )}
                      </button>
                      <button
                        type="button"
                        onClick={() => onTriggerLayerUpload(key)}
                        aria-label={`${hasImage ? t.actions.replace : t.actions.upload} ${meta.name}`}
                        className="w-7 h-7 rounded-full flex items-center justify-center text-slate-600 dark:text-slate-300 hover:bg-white/60 dark:hover:bg-white/10 cursor-pointer"
                      >
                        <Upload className="w-3.5 h-3.5" aria-hidden="true" />
                      </button>
                      <button
                        type="button"
                        onClick={() => setExpandedLayer(isOpen ? ('' as LayerKey) : key)}
                        aria-expanded={isOpen}
                        aria-label={`Toggle ${meta.name} settings`}
                        className="w-7 h-7 rounded-full flex items-center justify-center text-slate-600 dark:text-slate-300 hover:bg-white/60 dark:hover:bg-white/10 cursor-pointer"
                      >
                        {isOpen ? (
                          <ChevronUp className="w-3.5 h-3.5" aria-hidden="true" />
                        ) : (
                          <ChevronDown className="w-3.5 h-3.5" aria-hidden="true" />
                        )}
                      </button>
                    </div>
                  </div>
                  <p className="text-[10.5px] text-slate-500 dark:text-slate-400 truncate mt-0.5">
                    {layer.fileName || meta.sub}
                  </p>
                </div>
              </div>

              {isOpen && (
                <div className="px-3 pb-3 pt-2.5 border-t border-slate-900/8 dark:border-white/10 space-y-3">
                  <div>
                    <label
                      htmlFor={`layer-name-${key}`}
                      className="block text-[10.5px] text-slate-500 dark:text-slate-400 mb-1"
                    >
                      {t.layers.customNameLabel}
                    </label>
                    <input
                      id={`layer-name-${key}`}
                      type="text"
                      maxLength={40}
                      value={layer.customName ?? ''}
                      onChange={(e) => onUpdateLayer(key, { customName: e.target.value })}
                      placeholder={t.layers.customNamePlaceholder}
                      className="w-full h-8 px-2.5 rounded-[12px] text-[11px] apple-input text-slate-900 dark:text-slate-100"
                    />
                  </div>

                  <div className="grid grid-cols-2 gap-2.5">
                    <div>
                      <label
                        htmlFor={`alpha-${key}`}
                        className="block text-[10.5px] text-slate-500 dark:text-slate-400 mb-1"
                      >
                        {t.layers.alphaMode}
                      </label>
                      <select
                        id={`alpha-${key}`}
                        value={layer.alphaMode}
                        onChange={(e) =>
                          onUpdateLayer(key, { alphaMode: e.target.value as AlphaMode }, true)
                        }
                        className="w-full h-8 px-2 rounded-[12px] text-[11px] apple-input text-slate-900 dark:text-slate-100"
                      >
                        <option value="flood-fill">{t.layers.alphaFlood}</option>
                        <option value="luminance">{t.layers.alphaLuma}</option>
                        <option value="none">{t.layers.alphaNone}</option>
                      </select>
                    </div>
                    <div>
                      <label
                        htmlFor={`blend-${key}`}
                        className="block text-[10.5px] text-slate-500 dark:text-slate-400 mb-1"
                      >
                        {t.layers.blend}
                      </label>
                      <select
                        id={`blend-${key}`}
                        value={layer.blend}
                        onChange={(e) => onUpdateLayer(key, { blend: e.target.value as BlendMode })}
                        className="w-full h-8 px-2 rounded-[12px] text-[11px] apple-input text-slate-900 dark:text-slate-100"
                      >
                        <option value="normal">{t.layers.blendNormal}</option>
                        <option value="multiply">{t.layers.blendMultiply}</option>
                        <option value="screen">{t.layers.blendScreen}</option>
                        <option value="overlay">{t.layers.blendOverlay}</option>
                      </select>
                    </div>
                  </div>

                  {layer.alphaMode !== 'none' && (
                    <div className="space-y-2">
                      <div className="flex items-center gap-3">
                        <div className="flex-1">
                          <div className="flex justify-between text-[10.5px] text-slate-500 dark:text-slate-400 mb-1">
                            <span>{t.layers.tolerance}</span>
                            <span className="font-mono-code">{layer.tolerance}</span>
                          </div>
                          <input
                            type="range"
                            min={6}
                            max={64}
                            step={1}
                            value={layer.tolerance}
                            aria-label={`${meta.name} ${t.layers.tolerance}`}
                            onChange={(e) =>
                              onUpdateLayer(key, { tolerance: Number(e.target.value) }, true)
                            }
                            className="studio-slider"
                          />
                        </div>
                        {layer.alphaMode === 'flood-fill' && (
                          <button
                            type="button"
                            onClick={() => onUpdateLayer(key, { feather: !layer.feather }, true)}
                            aria-pressed={layer.feather}
                            className={`mt-3 px-3 h-7 rounded-full text-[10.5px] font-medium whitespace-nowrap cursor-pointer ${
                              layer.feather
                                ? 'apple-glass-prominent'
                                : 'apple-glass-pill text-slate-700 dark:text-slate-300'
                            }`}
                          >
                            {t.layers.feather}
                          </button>
                        )}
                      </div>
                      {layer.alphaMode === 'flood-fill' && (
                        <div className="flex items-center justify-between gap-2">
                          <span className="text-[10.5px] text-slate-500 dark:text-slate-400">
                            {t.layers.edgeChoke}
                          </span>
                          <div className="flex items-center gap-1 p-0.5 rounded-full apple-segmented">
                            {([0, 1, 2] as const).map((px) => {
                              const active = (layer.edgeChoke ?? 0) === px;
                              return (
                                <button
                                  key={px}
                                  type="button"
                                  aria-pressed={active}
                                  onClick={() =>
                                    onUpdateLayer(key, { edgeChoke: px }, true)
                                  }
                                  className={`px-2 py-0.5 rounded-full font-mono-code text-[10px] font-medium cursor-pointer ${
                                    active
                                      ? 'apple-segmented-active'
                                      : 'text-slate-600 dark:text-slate-300'
                                  }`}
                                >
                                  {px}px
                                </button>
                              );
                            })}
                          </div>
                        </div>
                      )}
                    </div>
                  )}

                  <div className="grid grid-cols-2 gap-x-3 gap-y-2.5">
                    <div>
                      <div className="flex justify-between text-[10.5px] text-slate-500 dark:text-slate-400 mb-1">
                        <span>{t.layers.scale}</span>
                        <span className="font-mono-code">{Math.round(layer.scale * 100)}%</span>
                      </div>
                      <input
                        type="range"
                        min={0.2}
                        max={2.5}
                        step={0.02}
                        value={layer.scale}
                        aria-label={`${displayName} ${t.layers.scale}`}
                        onChange={(e) => onUpdateLayer(key, { scale: Number(e.target.value) })}
                        className="studio-slider"
                      />
                    </div>
                    <div>
                      <div className="flex justify-between text-[10.5px] text-slate-500 dark:text-slate-400 mb-1">
                        <span>{t.layers.opacity}</span>
                        <span className="font-mono-code">{Math.round(layer.opacity * 100)}%</span>
                      </div>
                      <input
                        type="range"
                        min={0.1}
                        max={1}
                        step={0.05}
                        value={layer.opacity}
                        aria-label={`${displayName} ${t.layers.opacity}`}
                        onChange={(e) => onUpdateLayer(key, { opacity: Number(e.target.value) })}
                        className="studio-slider"
                      />
                    </div>
                    <div>
                      <div className="flex justify-between text-[10.5px] text-slate-500 dark:text-slate-400 mb-1">
                        <span>{t.layers.offsetX}</span>
                        <span className="font-mono-code">{layer.offsetX}px</span>
                      </div>
                      <input
                        type="range"
                        min={-160}
                        max={160}
                        step={2}
                        value={layer.offsetX}
                        aria-label={`${displayName} ${t.layers.offsetX}`}
                        onChange={(e) => onUpdateLayer(key, { offsetX: Number(e.target.value) })}
                        className="studio-slider"
                      />
                    </div>
                    <div>
                      <div className="flex justify-between text-[10.5px] text-slate-500 dark:text-slate-400 mb-1">
                        <span>{t.layers.offsetY}</span>
                        <span className="font-mono-code">{layer.offsetY}px</span>
                      </div>
                      <input
                        type="range"
                        min={-160}
                        max={160}
                        step={2}
                        value={layer.offsetY}
                        aria-label={`${displayName} ${t.layers.offsetY}`}
                        onChange={(e) => onUpdateLayer(key, { offsetY: Number(e.target.value) })}
                        className="studio-slider"
                      />
                    </div>
                    <div>
                      <div className="flex justify-between text-[10.5px] text-slate-500 dark:text-slate-400 mb-1">
                        <span>{t.layers.rotation}</span>
                        <span className="font-mono-code">{layer.rotation}°</span>
                      </div>
                      <input
                        type="range"
                        min={-180}
                        max={180}
                        step={1}
                        value={layer.rotation}
                        aria-label={`${displayName} ${t.layers.rotation}`}
                        onChange={(e) => onUpdateLayer(key, { rotation: Number(e.target.value) })}
                        className="studio-slider"
                      />
                    </div>
                    <div>
                      <div className="flex justify-between text-[10.5px] text-slate-500 dark:text-slate-400 mb-1">
                        <span>{t.layers.zOffset}</span>
                        <span className="font-mono-code">
                          {layer.zOffset > 0 ? `+${layer.zOffset}` : layer.zOffset}px
                        </span>
                      </div>
                      <input
                        type="range"
                        min={-24}
                        max={24}
                        step={2}
                        value={layer.zOffset}
                        aria-label={`${displayName} ${t.layers.zOffset}`}
                        onChange={(e) => onUpdateLayer(key, { zOffset: Number(e.target.value) })}
                        className="studio-slider"
                      />
                    </div>
                  </div>

                  <div className="flex items-center justify-between gap-2 pt-1">
                    {hasImage ? (
                      <button
                        type="button"
                        onClick={() => onSaveLayerToVault(key)}
                        className="px-3 py-1 rounded-full apple-glass-tinted text-[11px] font-medium flex items-center gap-1 cursor-pointer"
                      >
                        <Archive className="w-3 h-3" aria-hidden="true" />
                        <span>{t.actions.saveToVault}</span>
                      </button>
                    ) : (
                      <span />
                    )}
                    <div className="flex items-center gap-1.5">
                      <button
                        type="button"
                        onClick={() => onResetLayer(key)}
                        className="px-3 py-1 rounded-full apple-glass-pill text-[11px] font-medium text-slate-700 dark:text-slate-200 flex items-center gap-1 cursor-pointer"
                      >
                        <RotateCcw className="w-3 h-3" aria-hidden="true" />
                        <span>{t.actions.resetLayer}</span>
                      </button>
                      {hasImage && (
                        <button
                          type="button"
                          onClick={() => onClearLayer(key)}
                          className="px-3 py-1 rounded-full text-[11px] font-medium text-rose-700 dark:text-rose-300 hover:bg-rose-500/12 flex items-center gap-1 cursor-pointer"
                        >
                          <Trash2 className="w-3 h-3" aria-hidden="true" />
                          <span>{t.actions.clear}</span>
                        </button>
                      )}
                    </div>
                  </div>
                </div>
              )}
            </div>
          );
        })}
      </div>
    </div>
  );
}
