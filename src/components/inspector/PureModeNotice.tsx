import { Focus } from 'lucide-react';
import type { Translations } from '../../i18n/translations';

interface PureModeNoticeProps {
  t: Translations;
  pureMode: boolean;
  onExitPureMode: () => void;
}

export function PureModeNotice({ t, pureMode, onExitPureMode }: PureModeNoticeProps) {
  if (!pureMode) return null;
  return (
    <div
      role="status"
      className="px-3 py-2 rounded-[14px] apple-glass-tinted flex items-center justify-between gap-2 text-[11px]"
    >
      <div className="flex items-center gap-1.5 min-w-0">
        <Focus className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
        <span className="truncate">{t.actions.pureModeNotice}</span>
      </div>
      <button
        type="button"
        onClick={onExitPureMode}
        className="shrink-0 px-2.5 py-1 rounded-full apple-glass-prominent text-[10.5px] font-medium cursor-pointer whitespace-nowrap"
      >
        {t.actions.exitPureMode}
      </button>
    </div>
  );
}
