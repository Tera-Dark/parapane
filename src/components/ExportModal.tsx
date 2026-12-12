import {
  Copy,
  Download,
  FileCode2,
  Film,
  FolderOpen,
  Image,
  Layers,
  Monitor,
  Package,
  Scissors,
  Share2,
  Smartphone,
  X,
} from 'lucide-react';
import { useEffect, useMemo, useState } from 'react';
import type { Translations } from '../i18n/translations';
import type { AspectRatioId } from '../types/card';
import { selectSupportedVideoMime, type WallpaperTargetPreset } from '../utils/wallpaperExporter';

interface ExportModalProps {
  open: boolean;
  busy: boolean;
  t: Translations;
  activeAspectRatio: AspectRatioId;
  initialTab?: 'wallpaper' | 'card';
  exportProgress: { label: string; pct: number } | null;
  onClose: () => void;
  onCancelExport?: () => void;
  onExportSharePng: (scale: 1 | 2 | 3) => void;
  onCopySharePng: (scale: 1 | 2 | 3) => void;
  onExportTransparent: (scale: 1 | 2 | 3) => void;
  onExportGalleryScene: (scale: 1 | 2 | 3) => void;
  onExportPrintDieCut: (scale: 1 | 2 | 3) => void;
  onExportDieCutSvg: () => void;
  onExportLayersPng: () => void;
  onExportWallpaperEngine: (target: WallpaperTargetPreset) => void;
  onExportLoopingVideo: (target: WallpaperTargetPreset, durationSec: 4 | 6) => void;
  onExportLockDepthPng: (target: WallpaperTargetPreset) => void;
  onSaveProjectJson: () => void;
  onTriggerImportProject: () => void;
}

function defaultTargetFromAspect(ratio: AspectRatioId): WallpaperTargetPreset {
  if (ratio === '21:9') return 'desktop-21x9';
  if (ratio === '16:10') return 'desktop-16x10';
  if (ratio === '16:9') return 'desktop-16x9';
  if (ratio === '9:19.5') return 'phone-195x9';
  if (ratio === '9:16') return 'phone-16x9';
  if (ratio === '9:20') return 'phone-20x9';
  return 'phone-20x9';
}

export function ExportModal({
  open,
  busy,
  t,
  activeAspectRatio,
  initialTab = 'card',
  exportProgress,
  onClose,
  onCancelExport,
  onExportSharePng,
  onCopySharePng,
  onExportTransparent,
  onExportGalleryScene,
  onExportPrintDieCut,
  onExportDieCutSvg,
  onExportLayersPng,
  onExportWallpaperEngine,
  onExportLoopingVideo,
  onExportLockDepthPng,
  onSaveProjectJson,
  onTriggerImportProject,
}: ExportModalProps) {
  const [scale, setScale] = useState<1 | 2 | 3>(3);
  const [tab, setTab] = useState<'wallpaper' | 'card'>(initialTab);
  const [wpTarget, setWpTarget] = useState<WallpaperTargetPreset>(() =>
    defaultTargetFromAspect(activeAspectRatio)
  );
  const [videoDuration, setVideoDuration] = useState<4 | 6>(4);
  const detectedVideo = useMemo(() => selectSupportedVideoMime(), []);

  useEffect(() => {
    if (open) {
      setTab(initialTab);
      setWpTarget(defaultTargetFromAspect(activeAspectRatio));
    }
  }, [open, initialTab, activeAspectRatio]);

  if (!open) return null;

  const wpTargets: {
    id: WallpaperTargetPreset;
    label: string;
    dims: string;
    icon: typeof Smartphone;
  }[] = [
    { id: 'phone-20x9', label: t.exportModal.targetPhone209, dims: '1220×2712', icon: Smartphone },
    { id: 'phone-195x9', label: t.exportModal.targetPhone195, dims: '1179×2556', icon: Smartphone },
    { id: 'phone-16x9', label: t.exportModal.targetPhone169, dims: '1080×1920', icon: Smartphone },
    { id: 'desktop-16x9', label: t.exportModal.targetDesktop169, dims: '2560×1440', icon: Monitor },
    { id: 'desktop-16x10', label: t.exportModal.targetDesktop1610, dims: '2560×1600', icon: Monitor },
    { id: 'desktop-21x9', label: t.exportModal.targetDesktop219, dims: '3440×1440', icon: Monitor },
  ];

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="export-modal-title"
      onClick={(e) => {
        if (e.target === e.currentTarget && !busy) onClose();
      }}
      className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/38 backdrop-blur-md p-4"
    >
      <div className="w-full max-w-[490px] max-h-[90dvh] overflow-y-auto no-scrollbar rounded-[26px] apple-glass-panel p-5 space-y-4 text-slate-900 dark:text-slate-100">
        {/* Header */}
        <div className="flex items-start justify-between gap-3">
          <div>
            <h2 id="export-modal-title" className="text-base font-semibold tracking-tight">
              {t.exportModal.title}
            </h2>
            <p className="text-xs text-slate-600 dark:text-slate-300 mt-0.5 leading-relaxed">
              {t.exportModal.subtitle}
            </p>
          </div>
          <button
            type="button"
            disabled={busy}
            onClick={onClose}
            aria-label={t.actions.close}
            className="w-8 h-8 rounded-full apple-glass-pill flex items-center justify-center text-slate-600 dark:text-slate-200 cursor-pointer shrink-0 disabled:opacity-40"
          >
            <X className="w-4 h-4" aria-hidden="true" />
          </button>
        </div>

        {/* Apple Segmented Tabs: 4D Wallpaper vs Card PNG */}
        <div className="grid grid-cols-2 gap-1 p-1 rounded-full apple-segmented">
          <button
            type="button"
            onClick={() => setTab('wallpaper')}
            aria-pressed={tab === 'wallpaper'}
            className={`py-1.5 rounded-full text-xs font-medium transition-all cursor-pointer flex items-center justify-center gap-1.5 ${
              tab === 'wallpaper'
                ? 'apple-segmented-active font-semibold'
                : 'text-slate-600 dark:text-slate-300 hover:text-slate-900 dark:hover:text-white'
            }`}
          >
            <Smartphone className="w-3.5 h-3.5" aria-hidden="true" />
            <span>{t.exportModal.tabWallpaper}</span>
          </button>
          <button
            type="button"
            onClick={() => setTab('card')}
            aria-pressed={tab === 'card'}
            className={`py-1.5 rounded-full text-xs font-medium transition-all cursor-pointer flex items-center justify-center gap-1.5 ${
              tab === 'card'
                ? 'apple-segmented-active font-semibold'
                : 'text-slate-600 dark:text-slate-300 hover:text-slate-900 dark:hover:text-white'
            }`}
          >
            <Share2 className="w-3.5 h-3.5" aria-hidden="true" />
            <span>{t.exportModal.tabCard}</span>
          </button>
        </div>

        {/* Active Export Progress Banner */}
        {exportProgress && (
          <div className="p-3 rounded-[16px] apple-glass-tinted space-y-1.5">
            <div className="flex items-center justify-between gap-2 text-[11.5px] font-medium">
              <span>{exportProgress.label}</span>
              <div className="flex items-center gap-2">
                <span className="font-mono-code">{exportProgress.pct}%</span>
                {onCancelExport && (
                  <button
                    type="button"
                    onClick={onCancelExport}
                    className="px-2 py-0.5 rounded-full bg-rose-600/90 hover:bg-rose-600 text-white text-[10.5px] font-medium cursor-pointer"
                  >
                    {t.exportModal.cancelExportBtn}
                  </button>
                )}
              </div>
            </div>
            <div className="h-1.5 w-full rounded-full bg-slate-900/10 dark:bg-white/15 overflow-hidden">
              <div
                className="h-full rounded-full bg-[var(--apple-accent-text)] transition-all duration-150"
                style={{ width: `${Math.max(4, exportProgress.pct)}%` }}
              />
            </div>
          </div>
        )}

        {tab === 'wallpaper' ? (
          <div className="space-y-3">
            {/* Target Device Resolution Selector */}
            <div className="space-y-1.5">
              <div className="px-1 flex items-center justify-between gap-2">
                <span className="text-[11px] font-semibold tracking-wide text-slate-500 dark:text-slate-400">
                  {t.exportModal.wallpaperTargetLabel}
                </span>
                <button
                  type="button"
                  onClick={() => setWpTarget('current')}
                  aria-pressed={wpTarget === 'current'}
                  className={`px-2.5 py-0.5 rounded-full text-[10.5px] font-medium cursor-pointer transition-all ${
                    wpTarget === 'current'
                      ? 'apple-glass-prominent'
                      : 'apple-glass-pill text-slate-600 dark:text-slate-300'
                  }`}
                >
                  {t.exportModal.targetCurrent}
                </button>
              </div>
              <div className="grid grid-cols-3 gap-1.5 p-1.5 rounded-[16px] apple-segmented">
                {wpTargets.map(({ id, label, dims, icon: Icon }) => {
                  const active = wpTarget === id;
                  return (
                    <button
                      key={id}
                      type="button"
                      onClick={() => setWpTarget(id)}
                      aria-pressed={active}
                      className={`py-1.5 px-1.5 rounded-[12px] text-[10.5px] font-medium transition-all cursor-pointer flex flex-col items-center justify-center gap-0.5 ${
                        active
                          ? 'apple-segmented-active font-semibold'
                          : 'text-slate-600 dark:text-slate-300 hover:text-slate-900 dark:hover:text-white'
                      }`}
                    >
                      <span className="flex items-center gap-1 whitespace-nowrap">
                        <Icon className="w-3 h-3 shrink-0" aria-hidden="true" />
                        <span>{label}</span>
                      </span>
                      <span className="font-mono-code text-[9px] opacity-75">{dims}</span>
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Option 1: Wallpaper Engine 4D Package (.zip) */}
            <div className="p-3.5 rounded-[18px] apple-glass-card space-y-2.5">
              <div className="flex items-start justify-between gap-2">
                <div className="flex items-start gap-2.5 min-w-0">
                  <div className="w-8 h-8 rounded-full apple-glass-tinted flex items-center justify-center shrink-0">
                    <Package className="w-4 h-4" aria-hidden="true" />
                  </div>
                  <div className="min-w-0">
                    <div className="text-[13px] font-semibold">{t.exportModal.weTitle}</div>
                    <p className="text-[11px] text-slate-600 dark:text-slate-300 mt-0.5 leading-snug">
                      {t.exportModal.weDesc}
                    </p>
                  </div>
                </div>
                <span className="font-mono-code text-[10px] px-2 py-0.5 rounded-full apple-glass-tinted shrink-0">
                  {t.exportModal.weBadge}
                </span>
              </div>

              <button
                type="button"
                disabled={busy}
                onClick={() => onExportWallpaperEngine(wpTarget)}
                className="w-full h-9 px-3 rounded-full apple-glass-prominent text-xs font-medium flex items-center justify-center gap-1.5 disabled:opacity-50 cursor-pointer"
              >
                <Download className="w-3.5 h-3.5" aria-hidden="true" />
                <span>{t.exportModal.weBtn}</span>
              </button>

              <p className="text-[10.5px] text-slate-500 dark:text-slate-400 leading-snug">
                {t.exportModal.weHint}
              </p>
            </div>

            {/* Option 2: Zero-Install Looping 4D Live Video Wallpaper */}
            <div className="p-3.5 rounded-[18px] apple-glass-card space-y-2.5">
              <div className="flex items-start justify-between gap-2">
                <div className="flex items-start gap-2.5 min-w-0">
                  <div className="w-8 h-8 rounded-full apple-glass-pill flex items-center justify-center text-[var(--apple-accent-text)] shrink-0">
                    <Film className="w-4 h-4" aria-hidden="true" />
                  </div>
                  <div className="min-w-0">
                    <div className="text-[13px] font-semibold">{t.exportModal.videoTitle}</div>
                    <p className="text-[11px] text-slate-600 dark:text-slate-300 mt-0.5 leading-snug">
                      {t.exportModal.videoDesc}
                    </p>
                  </div>
                </div>
                <span className="font-mono-code text-[10px] px-2 py-0.5 rounded-full bg-slate-900/[0.06] dark:bg-white/[0.12] text-slate-700 dark:text-slate-200 shrink-0 uppercase">
                  {detectedVideo ? detectedVideo.ext : 'N/A'} · {t.exportModal.videoBadge}
                </span>
              </div>

              <div className="flex items-center gap-2">
                <div className="flex items-center gap-1 p-0.5 rounded-full apple-segmented shrink-0">
                  {([4, 6] as const).map((sec) => (
                    <button
                      key={sec}
                      type="button"
                      disabled={busy}
                      onClick={() => setVideoDuration(sec)}
                      aria-pressed={videoDuration === sec}
                      className={`px-2.5 py-1 rounded-full font-mono-code text-[11px] font-medium cursor-pointer ${
                        videoDuration === sec
                          ? 'apple-segmented-active'
                          : 'text-slate-600 dark:text-slate-300'
                      }`}
                    >
                      {sec}s
                    </button>
                  ))}
                </div>
                <button
                  type="button"
                  disabled={busy}
                  onClick={() => onExportLoopingVideo(wpTarget, videoDuration)}
                  className="flex-1 h-9 px-3 rounded-full apple-glass-tinted text-xs font-semibold flex items-center justify-center gap-1.5 disabled:opacity-50 cursor-pointer"
                >
                  <Film className="w-3.5 h-3.5" aria-hidden="true" />
                  <span>{t.exportModal.videoBtn}</span>
                </button>
              </div>

              {detectedVideo?.ext === 'webm' && (
                <p className="text-[10.5px] text-amber-700 dark:text-amber-300/90 leading-snug">
                  {t.exportModal.webmHint}
                </p>
              )}
            </div>

            {/* Option 3: Zero-Install Full-Bleed Depth PNG */}
            <div className="p-3.5 rounded-[18px] apple-glass-card space-y-2.5">
              <div className="flex items-start justify-between gap-2">
                <div className="flex items-start gap-2.5 min-w-0">
                  <div className="w-8 h-8 rounded-full apple-glass-pill flex items-center justify-center text-[var(--apple-accent-text)] shrink-0">
                    <Image className="w-4 h-4" aria-hidden="true" />
                  </div>
                  <div className="min-w-0">
                    <div className="text-[13px] font-semibold">{t.exportModal.lockDepthTitle}</div>
                    <p className="text-[11px] text-slate-600 dark:text-slate-300 mt-0.5 leading-snug">
                      {t.exportModal.lockDepthDesc}
                    </p>
                  </div>
                </div>
                <span className="font-mono-code text-[10px] px-2 py-0.5 rounded-full bg-slate-900/[0.06] dark:bg-white/[0.12] text-slate-700 dark:text-slate-200 shrink-0">
                  {t.exportModal.lockDepthBadge}
                </span>
              </div>

              <button
                type="button"
                disabled={busy}
                onClick={() => onExportLockDepthPng(wpTarget)}
                className="w-full h-9 px-3 rounded-full apple-glass-pill text-xs font-medium text-slate-800 dark:text-slate-100 flex items-center justify-center gap-1.5 disabled:opacity-50 cursor-pointer"
              >
                <Download className="w-3.5 h-3.5" aria-hidden="true" />
                <span>{t.exportModal.lockDepthBtn}</span>
              </button>
            </div>
          </div>
        ) : (
          <>
            {/* Output Scale Segmented Control */}
            <div className="flex items-center justify-between gap-3 py-2 px-3 rounded-[16px] apple-glass-card">
              <span className="text-xs font-medium text-slate-700 dark:text-slate-200">
                {t.exportModal.resolution}
              </span>
              <div className="flex items-center gap-1 p-0.5 rounded-full apple-segmented">
                {([1, 2, 3] as const).map((s) => (
                  <button
                    key={s}
                    type="button"
                    onClick={() => setScale(s)}
                    aria-pressed={scale === s}
                    className={`px-3 py-1 rounded-full font-mono-code text-[11px] font-medium transition-all cursor-pointer ${
                      scale === s
                        ? 'apple-segmented-active'
                        : 'text-slate-600 dark:text-slate-300 hover:text-slate-900 dark:hover:text-white'
                    }`}
                  >
                    {s}× {s === 3 ? '300DPI' : s === 2 ? 'HD' : ''}
                  </button>
                ))}
              </div>
            </div>

            {/* Grouped Section 1: PNG Export & Share */}
            <div className="space-y-2">
              <div className="px-1 text-[11px] font-semibold tracking-wide text-slate-500 dark:text-slate-400">
                {t.exportModal.pngGroupLabel}
              </div>

              {/* Primary Shareable Pure PNG Card */}
              <div className="p-3.5 rounded-[18px] apple-glass-card space-y-3">
                <div className="flex items-start justify-between gap-2.5">
                  <div className="flex items-start gap-2.5 min-w-0">
                    <div className="w-8 h-8 rounded-full apple-glass-tinted flex items-center justify-center shrink-0">
                      <Share2 className="w-4 h-4" aria-hidden="true" />
                    </div>
                    <div className="min-w-0">
                      <div className="text-[13px] font-semibold text-slate-900 dark:text-slate-100">
                        {t.exportModal.shareTitle}
                      </div>
                      <p className="text-[11px] text-slate-600 dark:text-slate-300 mt-0.5 leading-snug">
                        {t.exportModal.shareDesc}
                      </p>
                    </div>
                  </div>
                  <span className="font-mono-code text-[10.5px] px-2 py-0.5 rounded-full bg-slate-900/[0.06] dark:bg-white/[0.1] text-slate-600 dark:text-slate-300 shrink-0">
                    {scale}×
                  </span>
                </div>

                <div className="grid grid-cols-2 gap-2">
                  <button
                    type="button"
                    disabled={busy}
                    onClick={() => onCopySharePng(scale)}
                    className="h-9 px-3 rounded-full apple-glass-pill text-xs font-medium text-slate-800 dark:text-slate-100 flex items-center justify-center gap-1.5 disabled:opacity-50 cursor-pointer"
                  >
                    <Copy className="w-3.5 h-3.5" aria-hidden="true" />
                    <span>{t.exportModal.copyPngBtn}</span>
                  </button>
                  <button
                    type="button"
                    disabled={busy}
                    onClick={() => onExportSharePng(scale)}
                    className="h-9 px-3 rounded-full apple-glass-prominent text-xs font-medium flex items-center justify-center gap-1.5 disabled:opacity-50 cursor-pointer"
                  >
                    <Download className="w-3.5 h-3.5" aria-hidden="true" />
                    <span>{t.exportModal.downloadBtn} PNG</span>
                  </button>
                </div>
              </div>

              {/* Grouped Secondary PNG Rows */}
              <div className="rounded-[18px] apple-glass-card divide-y divide-slate-900/8 dark:divide-white/10 overflow-hidden">
                <button
                  type="button"
                  disabled={busy}
                  onClick={() => onExportTransparent(scale)}
                  className="w-full p-3.5 hover:bg-white/45 dark:hover:bg-white/[0.06] flex items-center justify-between gap-3 text-left transition-colors disabled:opacity-50 cursor-pointer"
                >
                  <div className="flex items-start gap-2.5 min-w-0">
                    <Download className="w-4 h-4 mt-0.5 text-[var(--apple-accent-text)] shrink-0" aria-hidden="true" />
                    <div className="min-w-0">
                      <div className="text-[12.5px] font-semibold">{t.exportModal.transparentTitle}</div>
                      <div className="text-[11px] text-slate-600 dark:text-slate-300 mt-0.5 leading-snug">
                        {t.exportModal.transparentDesc}
                      </div>
                    </div>
                  </div>
                  <span className="font-mono-code text-[11px] text-slate-500 dark:text-slate-400 shrink-0">
                    {scale}×
                  </span>
                </button>

                <button
                  type="button"
                  disabled={busy}
                  onClick={() => onExportGalleryScene(scale)}
                  className="w-full p-3.5 hover:bg-white/45 dark:hover:bg-white/[0.06] flex items-center justify-between gap-3 text-left transition-colors disabled:opacity-50 cursor-pointer"
                >
                  <div className="flex items-start gap-2.5 min-w-0">
                    <Image className="w-4 h-4 mt-0.5 text-[var(--apple-accent-text)] shrink-0" aria-hidden="true" />
                    <div className="min-w-0">
                      <div className="text-[12.5px] font-semibold">{t.exportModal.sceneTitle}</div>
                      <div className="text-[11px] text-slate-600 dark:text-slate-300 mt-0.5 leading-snug">
                        {t.exportModal.sceneDesc}
                      </div>
                    </div>
                  </div>
                  <span className="font-mono-code text-[11px] text-slate-500 dark:text-slate-400 shrink-0">
                    {scale}×
                  </span>
                </button>

                <div className="w-full p-3.5 hover:bg-white/45 dark:hover:bg-white/[0.06] flex items-center justify-between gap-2 transition-colors">
                  <button
                    type="button"
                    disabled={busy}
                    onClick={() => onExportPrintDieCut(scale)}
                    className="flex-1 flex items-start gap-2.5 min-w-0 text-left disabled:opacity-50 cursor-pointer"
                  >
                    <Scissors className="w-4 h-4 mt-0.5 text-[var(--apple-accent-text)] shrink-0" aria-hidden="true" />
                    <div className="min-w-0">
                      <div className="text-[12.5px] font-semibold">{t.exportModal.printTitle}</div>
                      <div className="text-[11px] text-slate-600 dark:text-slate-300 mt-0.5 leading-snug">
                        {t.exportModal.printDesc}
                      </div>
                    </div>
                  </button>
                  <div className="flex items-center gap-1.5 shrink-0">
                    <button
                      type="button"
                      disabled={busy}
                      onClick={onExportDieCutSvg}
                      className="px-2 py-0.5 rounded-full apple-glass-pill font-mono-code text-[10px] font-medium text-slate-700 dark:text-slate-200 cursor-pointer disabled:opacity-50"
                    >
                      {t.exportModal.vectorSvgBtn}
                    </button>
                    <span className="font-mono-code text-[11px] text-slate-500 dark:text-slate-400">
                      {scale}×
                    </span>
                  </div>
                </div>

                <button
                  type="button"
                  disabled={busy}
                  onClick={onExportLayersPng}
                  className="w-full p-3.5 hover:bg-white/45 dark:hover:bg-white/[0.06] flex items-center justify-between gap-3 text-left transition-colors disabled:opacity-50 cursor-pointer"
                >
                  <div className="flex items-start gap-2.5 min-w-0">
                    <Layers className="w-4 h-4 mt-0.5 text-[var(--apple-accent-text)] shrink-0" aria-hidden="true" />
                    <div className="min-w-0">
                      <div className="text-[12.5px] font-semibold">{t.exportModal.layersTitle}</div>
                      <div className="text-[11px] text-slate-600 dark:text-slate-300 mt-0.5 leading-snug">
                        {t.exportModal.layersDesc}
                      </div>
                    </div>
                  </div>
                  <span className="font-mono-code text-[11px] text-slate-500 dark:text-slate-400 shrink-0">
                    L1–L4
                  </span>
                </button>
              </div>
            </div>

            {/* Grouped Section 2: Portable Open-Source Project File */}
            <div className="space-y-2">
              <div className="px-1 text-[11px] font-semibold tracking-wide text-slate-500 dark:text-slate-400">
                {t.exportModal.projectGroupLabel}
              </div>
              <div className="rounded-[16px] apple-glass-card divide-y divide-slate-900/8 dark:divide-white/10 overflow-hidden">
                <button
                  type="button"
                  onClick={onSaveProjectJson}
                  className="w-full p-3 hover:bg-white/45 dark:hover:bg-white/[0.06] flex items-center gap-2.5 text-left transition-colors cursor-pointer"
                >
                  <FileCode2 className="w-4 h-4 text-slate-600 dark:text-slate-300 shrink-0" aria-hidden="true" />
                  <div className="flex-1 min-w-0">
                    <div className="text-xs font-semibold">{t.exportModal.projectTitle}</div>
                    <div className="text-[11px] text-slate-600 dark:text-slate-300 truncate">
                      {t.exportModal.projectDesc}
                    </div>
                  </div>
                </button>

                <button
                  type="button"
                  onClick={onTriggerImportProject}
                  className="w-full py-2.5 px-3 text-xs font-medium text-[var(--apple-accent-text)] hover:bg-white/45 dark:hover:bg-white/[0.06] flex items-center justify-center gap-1.5 transition-colors cursor-pointer"
                >
                  <FolderOpen className="w-3.5 h-3.5" aria-hidden="true" />
                  <span>{t.exportModal.importBtn}</span>
                </button>
              </div>
            </div>
          </>
        )}
      </div>
    </div>
  );
}
