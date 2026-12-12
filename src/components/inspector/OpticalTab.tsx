import type { Translations } from '../../i18n/translations';
import type { CoatingId } from '../../types/card';
import { PureModeNotice } from './PureModeNotice';

interface OpticalTabProps {
  t: Translations;
  coating: CoatingId;
  pureMode: boolean;
  onSelectCoating: (coat: CoatingId) => void;
  onExitPureMode: () => void;
}

const COATING_LIST: CoatingId[] = ['holo', 'clear', 'glitter', 'gold', 'prism'];

const COATING_SWATCH_STYLES: Record<CoatingId, string> = {
  holo: 'linear-gradient(135deg, #b6ecff 0%, #dfc0ff 48%, #ffebb3 100%)',
  clear: 'linear-gradient(135deg, #ffffff 0%, #e7eef8 55%, #ffffff 100%)',
  glitter: 'radial-gradient(circle at 30% 30%, #ffffff 0%, #d4e3f6 65%, #b7cde8 100%)',
  gold: 'linear-gradient(135deg, #f9e6b2 0%, #d4a652 55%, #fff3cf 100%)',
  prism: 'conic-gradient(from 120deg, #ffbdd0, #ffe7a8, #b2f2de, #b2d4ff, #dfc0ff, #ffbdd0)',
};

export function OpticalTab({
  t,
  coating,
  pureMode,
  onSelectCoating,
  onExitPureMode,
}: OpticalTabProps) {
  return (
    <div className="space-y-2.5">
      <PureModeNotice t={t} pureMode={pureMode} onExitPureMode={onExitPureMode} />
      {COATING_LIST.map((coat) => {
        const active = coating === coat;
        const info = t.coatings[coat];
        return (
          <button
            key={coat}
            type="button"
            onClick={() => onSelectCoating(coat)}
            aria-pressed={active}
            className={`w-full p-3 rounded-[18px] apple-glass-card flex items-center gap-3 text-left transition-all cursor-pointer ${
              active
                ? 'ring-2 ring-[var(--apple-accent)] border-[var(--apple-accent)]'
                : 'hover:bg-white/75 dark:hover:bg-white/[0.12]'
            }`}
          >
            <span
              className="w-9 h-9 rounded-[12px] shrink-0 border border-white/60 shadow-inner"
              style={{ background: COATING_SWATCH_STYLES[coat] }}
            />
            <div className="flex-1 min-w-0">
              <div className="flex items-center justify-between gap-2">
                <span className="text-xs font-semibold text-slate-900 dark:text-slate-100">
                  {info.name}
                </span>
                <span className="font-mono-code text-[10px] text-slate-500 dark:text-slate-400">
                  {info.code}
                </span>
              </div>
              <p className="text-[11px] text-slate-500 dark:text-slate-400 mt-0.5 truncate">
                {info.desc}
              </p>
            </div>
          </button>
        );
      })}
    </div>
  );
}
