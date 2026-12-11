import { Copy, Download, FileCode2, FolderOpen, Image, Layers, Scissors, Share2, X } from 'lucide-react';
import { useState } from 'react';
import type { Translations } from '../i18n/translations';

interface ExportModalProps {
  open: boolean;
  busy: boolean;
  t: Translations;
  onClose: () => void;
  onExportSharePng: (scale: 1 | 2 | 3) => void;
  onCopySharePng: (scale: 1 | 2 | 3) => void;
  onExportTransparent: (scale: 1 | 2 | 3) => void;
  onExportGalleryScene: (scale: 1 | 2 | 3) => void;
  onExportPrintDieCut: (scale: 1 | 2 | 3) => void;
  onExportLayersPng: () => void;
  onSaveProjectJson: () => void;
  onTriggerImportProject: () => void;
}

export function ExportModal({
  open,
  busy,
  t,
  onClose,
  onExportSharePng,
  onCopySharePng,
  onExportTransparent,
  onExportGalleryScene,
  onExportPrintDieCut,
  onExportLayersPng,
  onSaveProjectJson,
  onTriggerImportProject,
}: ExportModalProps) {
  const [scale, setScale] = useState<1 | 2 | 3>(2);

  if (!open) return null;

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="export-modal-title"
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
      className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/38 backdrop-blur-md p-4"
    >
      <div className="w-full max-w-[460px] max-h-[90dvh] overflow-y-auto no-scrollbar rounded-[26px] apple-glass-panel p-5 space-y-4 text-slate-900 dark:text-slate-100">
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
            onClick={onClose}
            aria-label={t.actions.close}
            className="w-8 h-8 rounded-full apple-glass-pill flex items-center justify-center text-slate-600 dark:text-slate-200 cursor-pointer shrink-0"
          >
            <X className="w-4 h-4" aria-hidden="true" />
          </button>
        </div>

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

          {/* Grouped Secondary PNG Rows (Apple Grouped List) */}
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

            <button
              type="button"
              disabled={busy}
              onClick={() => onExportPrintDieCut(scale)}
              className="w-full p-3.5 hover:bg-white/45 dark:hover:bg-white/[0.06] flex items-center justify-between gap-3 text-left transition-colors disabled:opacity-50 cursor-pointer"
            >
              <div className="flex items-start gap-2.5 min-w-0">
                <Scissors className="w-4 h-4 mt-0.5 text-[var(--apple-accent-text)] shrink-0" aria-hidden="true" />
                <div className="min-w-0">
                  <div className="text-[12.5px] font-semibold">{t.exportModal.printTitle}</div>
                  <div className="text-[11px] text-slate-600 dark:text-slate-300 mt-0.5 leading-snug">
                    {t.exportModal.printDesc}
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
      </div>
    </div>
  );
}
