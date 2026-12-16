import { ChevronLeft, ChevronRight, Eye, EyeOff, RotateCcw } from 'lucide-react';
import { useLanguage } from '../../i18n/LanguageContext';
import { Button } from '../common/Button';

interface StepNavigatorProps {
  /** Zero-based index of the selected step. */
  index: number;
  total: number;
  showAll: boolean;
  onIndexChange: (index: number) => void;
  onToggleShowAll: () => void;
}

export function StepNavigator({ index, total, showAll, onIndexChange, onToggleShowAll }: StepNavigatorProps) {
  const { t, dir } = useLanguage();
  // "Next" points in the reading direction of the current language.
  const PrevIcon = dir === 'rtl' ? ChevronRight : ChevronLeft;
  const NextIcon = dir === 'rtl' ? ChevronLeft : ChevronRight;

  return (
    <div className="space-y-3">
      <div className="flex flex-wrap items-center gap-2">
        <Button
          variant="secondary"
          icon={<PrevIcon className="h-4 w-4" aria-hidden="true" />}
          disabled={index <= 0}
          onClick={() => onIndexChange(index - 1)}
        >
          {t('expr.prev')}
        </Button>
        <Button
          icon={<NextIcon className="h-4 w-4 order-last" aria-hidden="true" />}
          disabled={index >= total - 1}
          onClick={() => onIndexChange(index + 1)}
        >
          {t('expr.next')}
        </Button>
        <Button
          variant="ghost"
          icon={<RotateCcw className="h-4 w-4" aria-hidden="true" />}
          disabled={index === 0}
          onClick={() => onIndexChange(0)}
        >
          {t('expr.reset')}
        </Button>
        <Button
          variant="secondary"
          className="ms-auto"
          icon={showAll ? <EyeOff className="h-4 w-4" aria-hidden="true" /> : <Eye className="h-4 w-4" aria-hidden="true" />}
          onClick={onToggleShowAll}
        >
          {showAll ? t('expr.hideAll') : t('expr.showAll')}
        </Button>
      </div>

      <div className="flex items-center gap-3">
        <span className="whitespace-nowrap text-sm font-medium text-slate-700">
          {t('expr.step', { current: index + 1, total })}
        </span>
        <input
          type="range"
          min={0}
          max={total - 1}
          value={index}
          aria-label={t('expr.step', { current: index + 1, total })}
          onChange={(e) => onIndexChange(Number(e.target.value))}
          dir="ltr"
          className="h-2 w-full cursor-pointer accent-indigo-600"
        />
      </div>
    </div>
  );
}
