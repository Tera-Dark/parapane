import type { Translations } from '../../i18n/translations';
import type { CardCopy, Locale } from '../../types/card';
import { ACCENT_SWATCHES } from '../../types/card';
import { PureModeNotice } from './PureModeNotice';

interface CopyTabProps {
  t: Translations;
  locale: Locale;
  copy: CardCopy;
  pureMode: boolean;
  onUpdateCopy: (patch: Partial<CardCopy>) => void;
  onFillTemplateCopy: () => void;
  onExitPureMode: () => void;
}

export function CopyTab({
  t,
  locale,
  copy,
  pureMode,
  onUpdateCopy,
  onFillTemplateCopy,
  onExitPureMode,
}: CopyTabProps) {
  return (
    <div className="space-y-3.5">
      <PureModeNotice t={t} pureMode={pureMode} onExitPureMode={onExitPureMode} />
      <div className="grid grid-cols-2 gap-2.5">
        <div>
          <label
            htmlFor="copy-title"
            className="block text-[11px] font-medium text-slate-600 dark:text-slate-300 mb-1"
          >
            {t.copy.title}
          </label>
          <input
            id="copy-title"
            type="text"
            value={copy.title}
            onChange={(e) => onUpdateCopy({ title: e.target.value })}
            className="w-full h-9 px-3 rounded-[12px] text-xs apple-input text-slate-900 dark:text-slate-100"
          />
        </div>
        <div>
          <label
            htmlFor="copy-subtitle"
            className="block text-[11px] font-medium text-slate-600 dark:text-slate-300 mb-1"
          >
            {t.copy.subtitle}
          </label>
          <input
            id="copy-subtitle"
            type="text"
            value={copy.subtitle}
            onChange={(e) => onUpdateCopy({ subtitle: e.target.value })}
            className="w-full h-9 px-3 rounded-[12px] font-mono-code text-[11px] apple-input text-slate-900 dark:text-slate-100"
          />
        </div>
      </div>

      <div>
        <label
          htmlFor="copy-quote"
          className="block text-[11px] font-medium text-slate-600 dark:text-slate-300 mb-1"
        >
          {t.copy.quote}
        </label>
        <input
          id="copy-quote"
          type="text"
          value={copy.quote}
          onChange={(e) => onUpdateCopy({ quote: e.target.value })}
          className="w-full h-9 px-3 rounded-[12px] text-xs apple-input text-slate-900 dark:text-slate-100"
        />
      </div>

      <div className="grid grid-cols-3 gap-2.5">
        <div className="col-span-2">
          <label
            htmlFor="copy-tag"
            className="block text-[11px] font-medium text-slate-600 dark:text-slate-300 mb-1"
          >
            {t.copy.tag}
          </label>
          <input
            id="copy-tag"
            type="text"
            value={copy.tag}
            onChange={(e) => onUpdateCopy({ tag: e.target.value })}
            className="w-full h-9 px-3 rounded-[12px] font-mono-code text-[11px] apple-input text-slate-900 dark:text-slate-100"
          />
        </div>
        <div>
          <label
            htmlFor="copy-stamp"
            className="block text-[11px] font-medium text-slate-600 dark:text-slate-300 mb-1"
          >
            {t.copy.stamp}
          </label>
          <input
            id="copy-stamp"
            type="text"
            maxLength={8}
            value={copy.stamp}
            onChange={(e) => onUpdateCopy({ stamp: e.target.value })}
            className="w-full h-9 px-2.5 rounded-[12px] text-xs text-center apple-input text-slate-900 dark:text-slate-100"
          />
        </div>
      </div>

      <div className="pt-1 space-y-2.5">
        <span className="block text-[11px] font-medium text-slate-600 dark:text-slate-300">
          {t.copy.accentColor}
        </span>
        <div className="flex items-center justify-between gap-2">
          <div className="flex items-center gap-2">
            {ACCENT_SWATCHES.map((sw) => {
              const active = copy.accentColor.toLowerCase() === sw.color.toLowerCase();
              return (
                <button
                  key={sw.id}
                  type="button"
                  onClick={() => onUpdateCopy({ accentColor: sw.color })}
                  aria-label={locale === 'zh' ? sw.labelZh : sw.labelEn}
                  title={locale === 'zh' ? sw.labelZh : sw.labelEn}
                  className={`w-7 h-7 rounded-full border transition-transform cursor-pointer ${
                    active
                      ? 'scale-110 ring-2 ring-[var(--apple-accent)] ring-offset-2 ring-offset-white dark:ring-offset-slate-900 border-slate-400/50'
                      : 'border-slate-900/20 dark:border-white/25 hover:scale-105'
                  }`}
                  style={{ backgroundColor: sw.color }}
                />
              );
            })}
          </div>
          <div className="flex items-center gap-1.5">
            <input
              type="color"
              aria-label={t.copy.customColor}
              value={/^#[0-9a-f]{6}$/i.test(copy.accentColor) ? copy.accentColor : '#1F356B'}
              onChange={(e) => onUpdateCopy({ accentColor: e.target.value })}
              className="w-7 h-7 rounded-md border border-slate-900/15 dark:border-white/20 bg-transparent p-0.5 cursor-pointer"
            />
            <input
              type="text"
              aria-label={`${t.copy.customColor} hex`}
              value={copy.accentColor}
              onChange={(e) => onUpdateCopy({ accentColor: e.target.value })}
              className="w-[74px] h-7 px-2 rounded-full font-mono-code text-[11px] uppercase apple-input text-slate-900 dark:text-slate-100"
            />
          </div>
        </div>
      </div>

      <div className="pt-2 border-t border-slate-900/8 dark:border-white/10 flex justify-end">
        <button
          type="button"
          onClick={onFillTemplateCopy}
          className="px-3 py-1.5 rounded-full apple-glass-pill text-xs font-medium text-slate-700 dark:text-slate-200 cursor-pointer"
        >
          {t.actions.fillTemplateCopy}
        </button>
      </div>
    </div>
  );
}
