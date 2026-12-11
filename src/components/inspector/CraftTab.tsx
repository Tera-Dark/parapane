import { Eye, Monitor, Smartphone, Sparkles } from 'lucide-react';
import type { Translations } from '../../i18n/translations';
import type { AspectRatioId, CardCraft, ParticleFxId } from '../../types/card';
import { ASPECT_RATIOS } from '../../types/card';

type WallpaperRatioId = '9:20' | '9:19.5' | '9:16' | '16:9' | '16:10' | '21:9';

interface CraftTabProps {
  t: Translations;
  craft: CardCraft;
  gyroEnabled: boolean;
  showSafeZone: boolean;
  onUpdateCraft: (patch: Partial<CardCraft>) => void;
  onToggleGyro: () => void;
  onToggleSafeZone: () => void;
  onApplyWallpaperWorkflow: (targetRatio?: WallpaperRatioId, fitCoverOnly?: boolean) => void;
  onOpenWallpaperExport: () => void;
}

const CARD_ASPECT_LIST: AspectRatioId[] = ['64:100', '2:3', '3:4', '1:1', 'custom'];
const WALLPAPER_ASPECT_LIST: {
  id: WallpaperRatioId;
  dimsLabel: string;
  icon: typeof Smartphone;
  tagKey:
    | 'ratioPhone209Tag'
    | 'ratioPhone195Tag'
    | 'ratioPhone169Tag'
    | 'ratioDesktop169Tag'
    | 'ratioDesktop1610Tag'
    | 'ratioDesktop219Tag';
}[] = [
  { id: '9:20', dimsLabel: '1220×2712', icon: Smartphone, tagKey: 'ratioPhone209Tag' },
  { id: '9:19.5', dimsLabel: '1179×2556', icon: Smartphone, tagKey: 'ratioPhone195Tag' },
  { id: '9:16', dimsLabel: '1080×1920', icon: Smartphone, tagKey: 'ratioPhone169Tag' },
  { id: '16:9', dimsLabel: '2560×1440', icon: Monitor, tagKey: 'ratioDesktop169Tag' },
  { id: '16:10', dimsLabel: '2560×1600', icon: Monitor, tagKey: 'ratioDesktop1610Tag' },
  { id: '21:9', dimsLabel: '3440×1440', icon: Monitor, tagKey: 'ratioDesktop219Tag' },
];
const FX_LIST: ParticleFxId[] = ['none', 'fairy_motes', 'stars', 'embers', 'rain'];

export function CraftTab({
  t,
  craft,
  gyroEnabled,
  showSafeZone,
  onUpdateCraft,
  onToggleGyro,
  onToggleSafeZone,
  onApplyWallpaperWorkflow,
  onOpenWallpaperExport,
}: CraftTabProps) {
  return (
    <div className="space-y-4">
      <div className="space-y-2.5">
        <span className="block text-[11px] font-medium text-slate-600 dark:text-slate-300">
          {t.craft.aspectRatio}
        </span>
        <div className="grid grid-cols-5 gap-1">
          {CARD_ASPECT_LIST.map((ratio) => {
            const active = craft.aspectRatio === ratio;
            const isCustom = ratio === 'custom';
            return (
              <button
                key={ratio}
                type="button"
                onClick={() =>
                  onUpdateCraft(
                    isCustom
                      ? {
                          aspectRatio: 'custom',
                          customWidthMm: craft.customWidthMm ?? 70,
                          customHeightMm: craft.customHeightMm ?? 100,
                        }
                      : { aspectRatio: ratio }
                  )
                }
                aria-pressed={active}
                className={`py-2 px-1 rounded-[14px] text-center cursor-pointer ${
                  active
                    ? 'apple-glass-prominent'
                    : 'apple-glass-card text-slate-800 dark:text-slate-200 hover:bg-white/75 dark:hover:bg-white/[0.12]'
                }`}
              >
                <div className="font-mono-code text-[10.5px] font-medium truncate">
                  {isCustom ? t.craft.customRatio : ratio}
                </div>
                <div className="text-[9px] opacity-70 mt-0.5 truncate">
                  {isCustom
                    ? `${craft.customWidthMm ?? 70}×${craft.customHeightMm ?? 100}`
                    : `${ASPECT_RATIOS[ratio].mmLabel.split(' ')[0]}mm`}
                </div>
              </button>
            );
          })}
        </div>

        {craft.aspectRatio === 'custom' && (
          <div className="grid grid-cols-2 gap-2.5 p-2.5 rounded-xl bg-slate-900/[0.035] dark:bg-white/[0.04] border border-slate-900/8 dark:border-white/10">
            <div>
              <div className="flex justify-between text-[10.5px] text-slate-600 dark:text-slate-300 mb-1">
                <label htmlFor="custom-width-mm">{t.craft.customWidthMm}</label>
                <span className="font-mono-code">{craft.customWidthMm ?? 70}</span>
              </div>
              <input
                id="custom-width-mm"
                type="range"
                min={40}
                max={160}
                step={2}
                value={craft.customWidthMm ?? 70}
                onChange={(e) => onUpdateCraft({ customWidthMm: Number(e.target.value) })}
                className="studio-slider"
              />
            </div>
            <div>
              <div className="flex justify-between text-[10.5px] text-slate-600 dark:text-slate-300 mb-1">
                <label htmlFor="custom-height-mm">{t.craft.customHeightMm}</label>
                <span className="font-mono-code">{craft.customHeightMm ?? 100}</span>
              </div>
              <input
                id="custom-height-mm"
                type="range"
                min={40}
                max={180}
                step={2}
                value={craft.customHeightMm ?? 100}
                onChange={(e) => onUpdateCraft({ customHeightMm: Number(e.target.value) })}
                className="studio-slider"
              />
            </div>
          </div>
        )}

        {/* Wallpaper Format Selector (6 Mainstream Templates) */}
        <div className="pt-1 space-y-1.5">
          <span className="block text-[11px] font-medium text-slate-600 dark:text-slate-300">
            {t.craft.wallpaperRatiosLabel}
          </span>
          <div className="grid grid-cols-3 gap-1.5">
            {WALLPAPER_ASPECT_LIST.map(({ id, dimsLabel, icon: Icon, tagKey }) => {
              const active = craft.aspectRatio === id;
              return (
                <button
                  key={id}
                  type="button"
                  onClick={() => onApplyWallpaperWorkflow(id, false)}
                  aria-pressed={active}
                  className={`py-2 px-1.5 rounded-[14px] text-center cursor-pointer transition-all ${
                    active
                      ? 'apple-glass-prominent'
                      : 'apple-glass-card text-slate-800 dark:text-slate-200 hover:bg-white/75 dark:hover:bg-white/[0.12]'
                  }`}
                >
                  <div className="flex items-center justify-center gap-1 font-mono-code text-[11px] font-semibold">
                    <Icon className="w-3 h-3 shrink-0" aria-hidden="true" />
                    <span>{id}</span>
                  </div>
                  <div className="font-mono-code text-[9px] opacity-80 mt-0.5 truncate">
                    {dimsLabel}
                  </div>
                  <div className="text-[9px] opacity-70 truncate">{t.craft[tagKey]}</div>
                </button>
              );
            })}
          </div>
        </div>

        {/* 4D Wallpaper Quick Workflow Card */}
        <div className="p-3 rounded-[16px] apple-glass-card space-y-2.5">
          <div className="flex items-start gap-2">
            <div className="w-7 h-7 rounded-full apple-glass-tinted flex items-center justify-center shrink-0">
              <Sparkles className="w-3.5 h-3.5" aria-hidden="true" />
            </div>
            <div className="min-w-0">
              <div className="text-[12px] font-semibold text-slate-900 dark:text-slate-100">
                {t.craft.wallpaperWorkflowTitle}
              </div>
              <p className="text-[10.5px] text-slate-600 dark:text-slate-300 leading-snug mt-0.5">
                {t.craft.wallpaperWorkflowDesc}
              </p>
            </div>
          </div>

          <div className="grid grid-cols-2 gap-1.5">
            <button
              type="button"
              aria-pressed={showSafeZone}
              onClick={onToggleSafeZone}
              className={`h-8 px-2.5 rounded-full text-[11px] font-medium flex items-center justify-center gap-1.5 truncate cursor-pointer ${
                showSafeZone
                  ? 'apple-glass-prominent'
                  : 'apple-glass-pill text-slate-800 dark:text-slate-100'
              }`}
            >
              <Eye className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
              <span>{t.craft.safeZoneBtn}</span>
            </button>
            <button
              type="button"
              onClick={() => onApplyWallpaperWorkflow(undefined, true)}
              className="h-8 px-2.5 rounded-full apple-glass-pill text-[11px] font-medium text-slate-800 dark:text-slate-100 truncate cursor-pointer"
            >
              {t.craft.fitCoverBtn}
            </button>
          </div>

          <button
            type="button"
            onClick={onOpenWallpaperExport}
            className="w-full h-8 px-3 rounded-full apple-glass-tinted text-[11.5px] font-semibold flex items-center justify-center gap-1.5 cursor-pointer"
          >
            <Smartphone className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
            <span>{t.craft.openWallpaperExportBtn}</span>
          </button>
        </div>
      </div>

      <div className="space-y-3 pt-2 border-t border-slate-900/8 dark:border-white/10">
        <div>
          <div className="flex justify-between text-xs text-slate-700 dark:text-slate-200 mb-1.5">
            <span>{t.craft.depth}</span>
            <span className="font-mono-code text-[11px]">{craft.depth.toFixed(1)}×</span>
          </div>
          <input
            type="range"
            min={0}
            max={2.2}
            step={0.1}
            value={craft.depth}
            aria-label={t.craft.depth}
            onChange={(e) => onUpdateCraft({ depth: Number(e.target.value) })}
            className="studio-slider"
          />
        </div>

        <div>
          <div className="flex justify-between text-xs text-slate-700 dark:text-slate-200 mb-1.5">
            <span>{t.craft.radius}</span>
            <span className="font-mono-code text-[11px]">{craft.radius}px</span>
          </div>
          <input
            type="range"
            min={4}
            max={34}
            step={2}
            value={craft.radius}
            aria-label={t.craft.radius}
            onChange={(e) => onUpdateCraft({ radius: Number(e.target.value) })}
            className="studio-slider"
          />
        </div>

        <div>
          <div className="flex justify-between text-xs text-slate-700 dark:text-slate-200 mb-1.5">
            <span>{t.craft.borderThick}</span>
            <span className="font-mono-code text-[11px]">{craft.borderThick.toFixed(1)}px</span>
          </div>
          <input
            type="range"
            min={0.5}
            max={3.5}
            step={0.5}
            value={craft.borderThick}
            aria-label={t.craft.borderThick}
            onChange={(e) => onUpdateCraft({ borderThick: Number(e.target.value) })}
            className="studio-slider"
          />
        </div>
      </div>

      <div className="pt-3 border-t border-slate-900/8 dark:border-white/10 space-y-2.5">
        <div className="flex items-center justify-between">
          <span className="text-[11px] font-medium text-slate-600 dark:text-slate-300">
            {t.craft.fxTitle}
          </span>
          <button
            type="button"
            onClick={() => onUpdateCraft({ livingMotion: !craft.livingMotion })}
            aria-pressed={craft.livingMotion}
            className={`h-7 px-3 rounded-full text-[11px] font-medium cursor-pointer ${
              craft.livingMotion
                ? 'apple-glass-prominent'
                : 'apple-glass-pill text-slate-700 dark:text-slate-200'
            }`}
          >
            {t.craft.livingMotion}
          </button>
        </div>
        <div className="grid grid-cols-5 gap-1.5">
          {FX_LIST.map((fxId) => {
            const active = craft.fx === fxId;
            return (
              <button
                key={fxId}
                type="button"
                aria-pressed={active}
                onClick={() => onUpdateCraft({ fx: fxId })}
                className={`h-8 px-1 rounded-full text-[10.5px] font-medium cursor-pointer whitespace-nowrap ${
                  active
                    ? 'apple-glass-prominent'
                    : 'apple-glass-pill text-slate-700 dark:text-slate-200'
                }`}
              >
                {t.craft.fxOptions[fxId]}
              </button>
            );
          })}
        </div>
      </div>

      <div className="pt-3 border-t border-slate-900/8 dark:border-white/10 space-y-2.5">
        <div className="flex items-center justify-between gap-2">
          <button
            type="button"
            onClick={() => onUpdateCraft({ hole: !craft.hole })}
            aria-pressed={craft.hole}
            className={`flex-1 h-9 px-3 rounded-full text-xs font-medium cursor-pointer ${
              craft.hole
                ? 'apple-glass-prominent'
                : 'apple-glass-pill text-slate-800 dark:text-slate-100'
            }`}
          >
            {t.craft.punchHole}
          </button>

          <button
            type="button"
            onClick={onToggleGyro}
            aria-pressed={gyroEnabled}
            className={`h-9 px-3.5 rounded-full text-xs font-medium cursor-pointer whitespace-nowrap ${
              gyroEnabled
                ? 'apple-glass-prominent'
                : 'apple-glass-pill text-slate-800 dark:text-slate-100'
            }`}
          >
            {t.craft.gyroscope}
          </button>
        </div>

        {craft.hole && (
          <div className="grid grid-cols-2 gap-2">
            <button
              type="button"
              onClick={() => onUpdateCraft({ grommet: 'silver' })}
              aria-pressed={craft.grommet === 'silver'}
              className={`h-8 rounded-full text-[11px] font-medium cursor-pointer ${
                craft.grommet === 'silver'
                  ? 'apple-glass-tinted'
                  : 'apple-glass-pill text-slate-700 dark:text-slate-200'
              }`}
            >
              {t.craft.grommetSilver}
            </button>
            <button
              type="button"
              onClick={() => onUpdateCraft({ grommet: 'gold' })}
              aria-pressed={craft.grommet === 'gold'}
              className={`h-8 rounded-full text-[11px] font-medium cursor-pointer ${
                craft.grommet === 'gold'
                  ? 'apple-glass-tinted'
                  : 'apple-glass-pill text-slate-700 dark:text-slate-200'
              }`}
            >
              {t.craft.grommetGold}
            </button>
          </div>
        )}
      </div>

      <div className="pt-3 border-t border-slate-900/8 dark:border-white/10 text-[11px] text-slate-500 dark:text-slate-400">
        <span className="font-medium text-slate-700 dark:text-slate-200">{t.craft.shortcutsTitle}</span>
        <span className="mx-1.5" aria-hidden="true">·</span>
        <span>{t.craft.shortcutsHint}</span>
      </div>
    </div>
  );
}
