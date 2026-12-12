import { ChevronDown, ChevronUp, Code2 } from 'lucide-react';
import { useRef, useState } from 'react';
import type { Translations } from '../../i18n/translations';
import type { CardCopy, CardCraft, TemplateId } from '../../types/card';
import { resolveAspectSpec } from '../../types/card';
import { buildTemplateBehindSVG, buildTemplateFrontSVG } from '../../utils/templates';
import { PureModeNotice } from './PureModeNotice';

interface TemplatesTabProps {
  t: Translations;
  template: TemplateId;
  copy: CardCopy;
  craft: Pick<CardCraft, 'aspectRatio' | 'customWidthMm' | 'customHeightMm'>;
  pureMode: boolean;
  customBehindSvg?: string | null;
  customFrontSvg?: string | null;
  onSelectTemplate: (tpl: TemplateId) => void;
  onUpdateCustomSvg: (behindSvg: string | null, frontSvg: string | null) => void;
  onExitPureMode: () => void;
  onNotify: (msg: string) => void;
}

const TEMPLATE_LIST: TemplateId[] = ['specimen', 'magazine', 'ticket', 'journal', 'polaroid', 'minimal'];

const PREVIEW_COLORS: Record<TemplateId, string> = {
  specimen: 'from-sky-100 to-blue-200/70 text-[#1F356B]',
  magazine: 'from-slate-100 to-slate-200 text-[#182A58]',
  ticket: 'from-blue-100/80 to-indigo-100/80 text-[#1F356B]',
  journal: 'from-[#FBF6EC] to-[#EFE5D5] text-[#2F477A]',
  polaroid: 'from-white to-stone-200/80 text-[#1C1917]',
  minimal: 'from-slate-50 to-sky-50 text-[#1F356B]',
};

export function TemplatesTab({
  t,
  template,
  copy,
  craft,
  pureMode,
  customBehindSvg,
  customFrontSvg,
  onSelectTemplate,
  onUpdateCustomSvg,
  onExitPureMode,
  onNotify,
}: TemplatesTabProps) {
  const [svgEditorOpen, setSvgEditorOpen] = useState(false);
  const behindSvgFileRef = useRef<HTMLInputElement>(null);
  const frontSvgFileRef = useRef<HTMLInputElement>(null);

  const hasCustomSvg = Boolean(customBehindSvg || customFrontSvg);
  const activeSpec = resolveAspectSpec(craft);

  const handleLoadTemplateSvgSource = () => {
    const behind = buildTemplateBehindSVG(template, copy, activeSpec).trim();
    const front = buildTemplateFrontSVG(template, copy, activeSpec).trim();
    onUpdateCustomSvg(behind, front);
    setSvgEditorOpen(true);
    onNotify(t.toasts.customSvgLoaded);
  };

  const handleSvgFileUpload = async (file: File, slot: 'behind' | 'front') => {
    const text = await file.text();
    if (slot === 'behind') {
      onUpdateCustomSvg(text, customFrontSvg ?? null);
    } else {
      onUpdateCustomSvg(customBehindSvg ?? null, text);
    }
    setSvgEditorOpen(true);
  };

  return (
    <div className="space-y-4">
      <PureModeNotice t={t} pureMode={pureMode} onExitPureMode={onExitPureMode} />
      <div className="grid grid-cols-2 gap-2.5">
        {TEMPLATE_LIST.map((tpl, idx) => {
          const active = template === tpl && !hasCustomSvg;
          const info = t.templates[tpl];
          return (
            <button
              key={tpl}
              type="button"
              onClick={() => onSelectTemplate(tpl)}
              aria-pressed={active}
              className={`p-2.5 rounded-[18px] apple-glass-card text-left transition-all cursor-pointer ${
                active
                  ? 'ring-2 ring-[var(--apple-accent)] border-[var(--apple-accent)]'
                  : 'hover:bg-white/75 dark:hover:bg-white/[0.12]'
              }`}
            >
              <div
                className={`h-11 rounded-[12px] bg-gradient-to-br ${PREVIEW_COLORS[tpl]} mb-2 px-2.5 flex items-center justify-between`}
              >
                <span className="font-serif-sc text-xs font-semibold truncate">{info.name}</span>
                <span className="font-mono-code text-[10px] opacity-65">0{idx + 1}</span>
              </div>
              <p className="text-[11px] text-slate-600 dark:text-slate-300 leading-snug">
                {info.desc}
              </p>
            </button>
          );
        })}
      </div>

      {/* Open Custom SVG Frame & Overlay Studio */}
      <section className="rounded-[18px] apple-glass-card overflow-hidden">
        <button
          type="button"
          onClick={() => setSvgEditorOpen((prev) => !prev)}
          aria-expanded={svgEditorOpen || hasCustomSvg}
          className="w-full px-3.5 py-3 flex items-center justify-between gap-2 text-left hover:bg-white/40 dark:hover:bg-white/[0.05] cursor-pointer"
        >
          <div className="flex items-center gap-2 min-w-0">
            <Code2 className="w-4 h-4 text-[#1F356B] dark:text-sky-300 shrink-0" aria-hidden="true" />
            <div className="min-w-0">
              <div className="flex items-center gap-1.5">
                <span className="text-xs font-semibold text-slate-900 dark:text-slate-100">
                  {t.customSvg.title}
                </span>
                {hasCustomSvg && (
                  <span className="px-1.5 py-0.5 rounded bg-[#1F356B]/12 dark:bg-sky-400/20 text-[#1F356B] dark:text-sky-200 text-[9.5px] font-medium">
                    {t.customSvg.activeBadge}
                  </span>
                )}
              </div>
              <p className="text-[10.5px] text-slate-500 dark:text-slate-400 truncate mt-0.5">
                {t.customSvg.subtitle}
              </p>
            </div>
          </div>
          {svgEditorOpen || hasCustomSvg ? (
            <ChevronUp className="w-4 h-4 text-slate-400 shrink-0" aria-hidden="true" />
          ) : (
            <ChevronDown className="w-4 h-4 text-slate-400 shrink-0" aria-hidden="true" />
          )}
        </button>

        {(svgEditorOpen || hasCustomSvg) && (
          <div className="px-3 pb-3 pt-2 border-t border-slate-900/8 dark:border-white/10 space-y-3">
            <div className="flex items-center gap-1.5">
              <button
                type="button"
                onClick={handleLoadTemplateSvgSource}
                className="flex-1 h-8 px-3 rounded-full apple-glass-pill text-[11px] font-medium text-slate-800 dark:text-slate-100 cursor-pointer whitespace-nowrap"
              >
                {t.customSvg.loadTemplateCode}
              </button>
              {hasCustomSvg && (
                <button
                  type="button"
                  onClick={() => {
                    onUpdateCustomSvg(null, null);
                    onNotify(t.toasts.customSvgReset);
                  }}
                  className="h-8 px-3 rounded-full border border-rose-500/30 bg-rose-500/8 text-rose-700 dark:text-rose-300 hover:bg-rose-500/15 text-[11px] font-medium cursor-pointer whitespace-nowrap"
                >
                  {t.customSvg.resetBuiltIn}
                </button>
              )}
            </div>

            <div className="space-y-1">
              <div className="flex items-center justify-between gap-2">
                <label
                  htmlFor="custom-behind-svg"
                  className="text-[10.5px] font-medium text-slate-600 dark:text-slate-300"
                >
                  {t.customSvg.behindLabel}
                </label>
                <button
                  type="button"
                  onClick={() => behindSvgFileRef.current?.click()}
                  className="text-[10.5px] text-[#1F356B] dark:text-sky-300 hover:underline cursor-pointer"
                >
                  {t.customSvg.uploadSvg}
                </button>
              </div>
              <textarea
                id="custom-behind-svg"
                rows={3}
                value={customBehindSvg ?? ''}
                onChange={(e) => onUpdateCustomSvg(e.target.value || null, customFrontSvg ?? null)}
                placeholder={t.customSvg.placeholder}
                className="w-full p-2.5 rounded-[12px] font-mono-code text-[10.5px] leading-relaxed apple-input text-slate-900 dark:text-slate-100 resize-y"
              />
            </div>

            <div className="space-y-1">
              <div className="flex items-center justify-between gap-2">
                <label
                  htmlFor="custom-front-svg"
                  className="text-[10.5px] font-medium text-slate-600 dark:text-slate-300"
                >
                  {t.customSvg.frontLabel}
                </label>
                <button
                  type="button"
                  onClick={() => frontSvgFileRef.current?.click()}
                  className="text-[10.5px] text-[var(--apple-accent-text)] hover:underline cursor-pointer"
                >
                  {t.customSvg.uploadSvg}
                </button>
              </div>
              <textarea
                id="custom-front-svg"
                rows={4}
                value={customFrontSvg ?? ''}
                onChange={(e) => onUpdateCustomSvg(customBehindSvg ?? null, e.target.value || null)}
                placeholder={t.customSvg.placeholder}
                className="w-full p-2.5 rounded-[12px] font-mono-code text-[10.5px] leading-relaxed apple-input text-slate-900 dark:text-slate-100 resize-y"
              />
            </div>

            <input
              ref={behindSvgFileRef}
              type="file"
              accept=".svg,image/svg+xml"
              className="hidden"
              onChange={(e) => {
                const f = e.target.files?.[0];
                if (f) void handleSvgFileUpload(f, 'behind');
                e.target.value = '';
              }}
            />
            <input
              ref={frontSvgFileRef}
              type="file"
              accept=".svg,image/svg+xml"
              className="hidden"
              onChange={(e) => {
                const f = e.target.files?.[0];
                if (f) void handleSvgFileUpload(f, 'front');
                e.target.value = '';
              }}
            />
          </div>
        )}
      </section>
    </div>
  );
}
