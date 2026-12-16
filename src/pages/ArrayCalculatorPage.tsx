import { Calculator } from 'lucide-react';
import { useMemo, useState, type FormEvent } from 'react';
import { calculateAddress } from '../algorithms/array/address';
import { calculateElementCount } from '../algorithms/array/elementCount';
import {
  MAX_DIMENSIONS,
  parseInteger,
  validateAddressInput,
  validateElementCountInput,
} from '../algorithms/array/validation';
import { ArrayResult, type ArrayCalculation } from '../components/array/ArrayResult';
import { CalculationSteps } from '../components/array/CalculationSteps';
import { DimensionInputs } from '../components/array/DimensionInputs';
import { Button } from '../components/common/Button';
import { Card } from '../components/common/Card';
import { Input } from '../components/common/Input';
import { Select } from '../components/common/Select';
import { useLanguage } from '../i18n/LanguageContext';
import { arrayErrorMessage } from '../i18n/errorMessages';
import type { ArrayInputError, RawDimensionInput, StorageOrder } from '../types/array';

type CalculationType = 'count' | 'address';

// Starting values: the worked example A[1..3][0..4][2..5].
const INITIAL_DIMENSIONS: RawDimensionInput[] = [
  { lower: '1', upper: '3', index: '2' },
  { lower: '0', upper: '4', index: '3' },
  { lower: '2', upper: '5', index: '4' },
];

export function ArrayCalculatorPage() {
  const { t } = useLanguage();
  const [calculationType, setCalculationType] = useState<CalculationType>('count');
  const [dimensionCount, setDimensionCount] = useState('3');
  const [dimensions, setDimensions] = useState<RawDimensionInput[]>(INITIAL_DIMENSIONS);
  const [baseAddress, setBaseAddress] = useState('1000');
  const [elementSize, setElementSize] = useState('4');
  const [order, setOrder] = useState<StorageOrder>('row');

  const [errors, setErrors] = useState<ArrayInputError[]>([]);
  const [calculation, setCalculation] = useState<ArrayCalculation | null>(null);

  // Number of rows to render: only a valid count produces rows.
  const visibleCount = useMemo(() => {
    const parsed = parseInteger(dimensionCount);
    if (parsed.kind !== 'ok' || parsed.value < 1n || parsed.value > BigInt(MAX_DIMENSIONS)) return 0;
    return Number(parsed.value);
  }, [dimensionCount]);

  // Any edit invalidates the shown result.
  const clearResult = () => {
    setCalculation(null);
    setErrors([]);
  };

  const handleDimensionChange = (dimension: number, field: 'lower' | 'upper' | 'index', value: string) => {
    setDimensions((previous) => {
      const next = [...previous];
      while (next.length <= dimension) next.push({ lower: '', upper: '', index: '' });
      next[dimension] = { ...(next[dimension] as RawDimensionInput), [field]: value };
      return next;
    });
    clearResult();
  };

  const handleSubmit = (event: FormEvent) => {
    event.preventDefault();
    if (calculationType === 'count') {
      const validated = validateElementCountInput({ dimensionCount, dimensions });
      if (!validated.ok) {
        setCalculation(null);
        setErrors(validated.errors);
        return;
      }
      setErrors([]);
      setCalculation({ type: 'count', result: calculateElementCount(validated.value) });
    } else {
      const validated = validateAddressInput({ dimensionCount, dimensions, baseAddress, elementSize, order });
      if (!validated.ok) {
        setCalculation(null);
        setErrors(validated.errors);
        return;
      }
      setErrors([]);
      setCalculation({ type: 'address', result: calculateAddress(validated.value, order) });
    }
  };

  const fieldError = (field: ArrayInputError['field']): string | undefined => {
    const error = errors.find((e) => e.field === field && e.dimension === undefined);
    return error ? arrayErrorMessage(error, t) : undefined;
  };

  const generalErrors = errors.filter((e) => e.field === 'general');

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold">{t('array.title')}</h1>
        <p className="mt-1 text-slate-600">{t('array.subtitle')}</p>
      </div>

      <form onSubmit={handleSubmit} noValidate className="space-y-6">
        <Card>
          <div className="grid gap-4 sm:grid-cols-2">
            <Select
              label={t('array.type.label')}
              value={calculationType}
              options={[
                { value: 'count', label: t('array.type.count') },
                { value: 'address', label: t('array.type.address') },
              ]}
              onChange={(value) => {
                setCalculationType(value);
                clearResult();
              }}
            />
            <Input
              label={t('array.dimensionCount')}
              hint={t('array.dimensionCountHint', { max: MAX_DIMENSIONS })}
              inputMode="numeric"
              value={dimensionCount}
              error={fieldError('dimensionCount')}
              onChange={(e) => {
                setDimensionCount(e.target.value);
                clearResult();
              }}
            />
          </div>
        </Card>

        {visibleCount > 0 ? (
          <Card>
            <DimensionInputs
              count={visibleCount}
              dimensions={dimensions}
              showIndex={calculationType === 'address'}
              errors={errors}
              onChange={handleDimensionChange}
            />
          </Card>
        ) : null}

        {calculationType === 'address' ? (
          <Card>
            <div className="grid gap-4 sm:grid-cols-3">
              <Input
                label={t('array.baseAddress')}
                hint={t('array.baseAddressHint')}
                inputMode="numeric"
                value={baseAddress}
                error={fieldError('baseAddress')}
                onChange={(e) => {
                  setBaseAddress(e.target.value);
                  clearResult();
                }}
              />
              <Input
                label={t('array.elementSize')}
                hint={t('array.elementSizeHint')}
                inputMode="numeric"
                value={elementSize}
                error={fieldError('elementSize')}
                onChange={(e) => {
                  setElementSize(e.target.value);
                  clearResult();
                }}
              />
              <div>
                <Select
                  label={t('array.order.label')}
                  value={order}
                  options={[
                    { value: 'row', label: t('array.order.row') },
                    { value: 'column', label: t('array.order.column') },
                  ]}
                  onChange={(value) => {
                    setOrder(value);
                    clearResult();
                  }}
                />
                <p className="mt-1 text-xs text-slate-500">
                  {t(order === 'row' ? 'array.order.rowDesc' : 'array.order.columnDesc')}
                </p>
              </div>
            </div>
          </Card>
        ) : null}

        {generalErrors.length > 0 ? (
          <div role="alert" className="rounded-lg border border-red-300 bg-red-50 p-3 text-sm text-red-800">
            <p className="font-semibold">{t('array.errors.title')}</p>
            <ul className="mt-1 list-inside list-disc">
              {generalErrors.map((error, index) => (
                <li key={index}>{arrayErrorMessage(error, t)}</li>
              ))}
            </ul>
          </div>
        ) : null}

        <Button type="submit" icon={<Calculator className="h-4 w-4" aria-hidden="true" />}>
          {t('common.calculate')}
        </Button>
      </form>

      {calculation ? (
        <>
          <ArrayResult calculation={calculation} />
          <CalculationSteps calculation={calculation} />
        </>
      ) : null}
    </div>
  );
}
