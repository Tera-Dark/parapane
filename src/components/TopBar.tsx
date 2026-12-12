import {
  Download,
  Focus,
  FolderKanban,
  Globe,
  ImageDown,
  Layers,
  Redo2,
  Save,
  Sparkles,
  Sun,
  Undo2,
} from 'lucide-react';
import type { Translations } from '../i18n/translations';
import type { Locale, SceneId } from '../types/card';

interface TopBarProps {
  t: Translations;
  locale: Locale;
  scene: SceneId;
  exploded: boolean;
  pureMode: boolean;
  canUndo: boolean;
  canRedo: boolean;
  savedCardCount: number;
  activeCardTitle: string;
  onOpenLibrary: () => void;
  onOpenShowcase: () => void;
  onQuickSave: () => void;
  onQuickExportPng: () => void;
  onCycleScene: () => void;
  onToggleExploded: () => void;
  onTogglePureMode: () => void;
  onUndo: () => void;
  onRedo: () => void;
  onToggleLocale: () => void;
  onOpenExport: () => void;
}

export function TopBar({
  t,
  locale,
  scene,
  exploded,
  pureMode,
  canUndo,
  canRedo,
  savedCardCount,
  activeCardTitle,
  onOpenLibrary,
  onOpenShowcase,
  onQuickSave,
  onQuickExportPng,
  onCycleScene,
  onToggleExploded,
  onTogglePureMode,
  onUndo,
  onRedo,
  onToggleLocale,
  onOpenExport,
}: TopBarProps) {
  return (
    <header className="relative z-40 h-14 px-3.5 lg:px-5 flex items-center justify-between gap-2 apple-glass-bar shrink-0 overflow-x-auto no-scrollbar">
      {/* Zone 1: Wordmark + Multi-Card Library + Showcase Pills */}
      <div className="flex items-center gap-2 shrink-0">
        <a
          href="#stage"
          onClick={(e) => e.preventDefault()}
          className="font-display text-[22px] font-semibold tracking-[0.06em] text-slate-900 dark:text-slate-100 whitespace-nowrap shrink-0 leading-none px-1"
        >
          ParaPane
        </a>

        <div className="h-4 w-px bg-slate-900/12 dark:bg-white/14 hidden sm:block" aria-hidden="true" />

        <button
          type="button"
          onClick={onOpenLibrary}
          aria-label={t.actions.library}
          className="h-8 px-3 rounded-full apple-glass-pill flex items-center gap-1.5 text-xs font-medium text-slate-800 dark:text-slate-100 cursor-pointer shrink-0 whitespace-nowrap"
        >
          <FolderKanban className="w-3.5 h-3.5 text-[var(--apple-accent-text)] shrink-0" aria-hidden="true" />
          <span className="whitespace-nowrap">{t.actions.library}</span>
          <span className="font-mono-code text-[10.5px] px-1.5 py-0.5 rounded-full bg-slate-900/[0.07] dark:bg-white/[0.12] text-slate-700 dark:text-slate-200 shrink-0">
            {savedCardCount}
          </span>
          {activeCardTitle && (
            <span className="hidden xl:inline text-[11px] text-slate-500 dark:text-slate-300 truncate max-w-[110px]">
              · {activeCardTitle}
            </span>
          )}
        </button>

        <button
          type="button"
          onClick={onOpenShowcase}
          aria-label={t.actions.showcase}
          className="h-8 px-3 rounded-full apple-glass-tinted flex items-center gap-1.5 text-xs font-medium cursor-pointer whitespace-nowrap shrink-0"
        >
          <Sparkles className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
          <span className="hidden sm:inline">{t.actions.showcase}</span>
        </button>

        <button
          type="button"
          onClick={onQuickSave}
          aria-label={t.actions.quickSave}
          title={`${t.actions.quickSave} (Ctrl/Cmd + S)`}
          className="w-8 h-8 rounded-full apple-glass-pill flex items-center justify-center text-slate-700 dark:text-slate-200 cursor-pointer shrink-0"
        >
          <Save className="w-3.5 h-3.5" aria-hidden="true" />
        </button>
      </div>

      {/* Zone 2: Studio controls */}
      <div className="flex items-center gap-1.5 shrink-0">
        <button
          type="button"
          onClick={onCycleScene}
          aria-label={t.scenes[scene]}
          title={t.scenes[scene]}
          className="h-8 px-3 rounded-full apple-glass-pill flex items-center gap-1.5 text-xs font-medium text-slate-800 dark:text-slate-100 whitespace-nowrap shrink-0 cursor-pointer"
        >
          <Sun className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
          <span className="hidden xl:inline">{t.scenes[scene]}</span>
        </button>

        <button
          type="button"
          onClick={onToggleExploded}
          aria-pressed={exploded}
          className={`h-8 px-3 rounded-full flex items-center gap-1.5 text-xs font-medium whitespace-nowrap shrink-0 cursor-pointer ${
            exploded ? 'apple-glass-prominent' : 'apple-glass-pill text-slate-800 dark:text-slate-100'
          }`}
        >
          <Layers className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
          <span>{exploded ? t.actions.explodeActive : t.actions.explode}</span>
        </button>

        <button
          type="button"
          onClick={onTogglePureMode}
          aria-pressed={pureMode}
          title={t.actions.pureModeTooltip}
          className={`h-8 px-3 rounded-full flex items-center gap-1.5 text-xs font-medium whitespace-nowrap shrink-0 cursor-pointer ${
            pureMode ? 'apple-glass-prominent' : 'apple-glass-pill text-slate-800 dark:text-slate-100'
          }`}
        >
          <Focus className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
          <span>{t.actions.pureMode}</span>
        </button>

        <div className="flex items-center gap-1 pl-0.5 sm:pl-1">
          <button
            type="button"
            onClick={onUndo}
            disabled={!canUndo}
            aria-label={t.actions.undo}
            title={`${t.actions.undo} (Ctrl/Cmd + Z)`}
            className="w-7 h-7 sm:w-8 sm:h-8 rounded-full apple-glass-pill flex items-center justify-center text-slate-700 dark:text-slate-200 disabled:opacity-35 disabled:pointer-events-none cursor-pointer"
          >
            <Undo2 className="w-3.5 h-3.5" aria-hidden="true" />
          </button>
          <button
            type="button"
            onClick={onRedo}
            disabled={!canRedo}
            aria-label={t.actions.redo}
            title={`${t.actions.redo} (Ctrl/Cmd + Shift + Z)`}
            className="w-7 h-7 sm:w-8 sm:h-8 rounded-full apple-glass-pill flex items-center justify-center text-slate-700 dark:text-slate-200 disabled:opacity-35 disabled:pointer-events-none cursor-pointer"
          >
            <Redo2 className="w-3.5 h-3.5" aria-hidden="true" />
          </button>
        </div>

        <button
          type="button"
          onClick={onToggleLocale}
          aria-label={locale === 'zh' ? 'Switch to English' : '切换为中文'}
          className="h-8 px-2.5 rounded-full apple-glass-pill flex items-center gap-1 text-xs font-medium text-slate-800 dark:text-slate-100 whitespace-nowrap shrink-0 cursor-pointer"
        >
          <Globe className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
          <span className="font-mono-code text-[11px]">{locale === 'zh' ? 'EN' : '中文'}</span>
        </button>
      </div>

      {/* Zone 3: Quick Share PNG + Export Sheet CTA */}
      <div className="flex items-center gap-1.5 shrink-0">
        <button
          type="button"
          onClick={onQuickExportPng}
          aria-label={t.actions.quickPngTooltip}
          title={t.actions.quickPngTooltip}
          className="h-8 px-3 rounded-full apple-glass-tinted text-xs font-medium flex items-center gap-1.5 whitespace-nowrap shrink-0 cursor-pointer"
        >
          <ImageDown className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
          <span className="hidden sm:inline">{t.actions.quickPng}</span>
        </button>

        <button
          type="button"
          onClick={onOpenExport}
          className="h-8 px-3.5 rounded-full apple-glass-prominent text-xs font-medium flex items-center gap-1.5 whitespace-nowrap shrink-0 cursor-pointer"
        >
          <Download className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
          <span>{t.actions.export}</span>
        </button>
      </div>
    </header>
  );
}
