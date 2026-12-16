import { allowedTargets } from '../../algorithms/expression/convert';
import { useLanguage } from '../../i18n/LanguageContext';
import type { Notation } from '../../types/expression';
import { Select } from '../common/Select';

interface ConversionSelectorProps {
  from: Notation;
  to: Notation;
  onFromChange: (notation: Notation) => void;
  onToChange: (notation: Notation) => void;
}

const ALL: Notation[] = ['infix', 'prefix', 'postfix'];

export function ConversionSelector({ from, to, onFromChange, onToChange }: ConversionSelectorProps) {
  const { t } = useLanguage();
  const label = (notation: Notation) => t(`expr.notation.${notation}` as const);
  return (
    <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
      <Select
        label={t('expr.from')}
        value={from}
        options={ALL.map((n) => ({ value: n, label: label(n) }))}
        onChange={onFromChange}
      />
      <Select
        label={t('expr.to')}
        value={to}
        // Only targets that have an implemented algorithm for this source are offered.
        options={allowedTargets(from).map((n) => ({ value: n, label: label(n) }))}
        onChange={onToChange}
      />
    </div>
  );
}
