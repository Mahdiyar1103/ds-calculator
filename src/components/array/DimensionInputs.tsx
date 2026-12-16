import { Input } from '../common/Input';
import { useLanguage } from '../../i18n/LanguageContext';
import { arrayErrorMessage } from '../../i18n/errorMessages';
import type { ArrayField, ArrayInputError, RawDimensionInput } from '../../types/array';

interface DimensionInputsProps {
  /** How many dimension rows to show. */
  count: number;
  dimensions: RawDimensionInput[];
  showIndex: boolean;
  errors: ArrayInputError[];
  onChange: (dimension: number, field: 'lower' | 'upper' | 'index', value: string) => void;
}

const EMPTY: RawDimensionInput = { lower: '', upper: '', index: '' };

export function DimensionInputs({ count, dimensions, showIndex, errors, onChange }: DimensionInputsProps) {
  const { t } = useLanguage();

  const messageFor = (field: ArrayField, dimension: number): string | undefined => {
    const error = errors.find((e) => e.field === field && e.dimension === dimension);
    return error ? arrayErrorMessage(error, t) : undefined;
  };

  return (
    <div className="space-y-3">
      {Array.from({ length: count }, (_, i) => {
        const row = dimensions[i] ?? EMPTY;
        return (
          <fieldset key={i} className="rounded-lg border border-slate-200 p-3">
            <legend className="px-1 text-sm font-semibold text-indigo-700">
              {t('array.dimension', { n: i + 1 })}
            </legend>
            <div className={`grid grid-cols-1 gap-3 ${showIndex ? 'sm:grid-cols-3' : 'sm:grid-cols-2'}`}>
              <Input
                label={t('array.lower')}
                inputMode="numeric"
                value={row.lower}
                error={messageFor('lower', i)}
                onChange={(e) => onChange(i, 'lower', e.target.value)}
              />
              <Input
                label={t('array.upper')}
                inputMode="numeric"
                value={row.upper}
                error={messageFor('upper', i)}
                onChange={(e) => onChange(i, 'upper', e.target.value)}
              />
              {showIndex ? (
                <Input
                  label={t('array.index')}
                  inputMode="numeric"
                  value={row.index}
                  error={messageFor('index', i)}
                  onChange={(e) => onChange(i, 'index', e.target.value)}
                />
              ) : null}
            </div>
          </fieldset>
        );
      })}
    </div>
  );
}
