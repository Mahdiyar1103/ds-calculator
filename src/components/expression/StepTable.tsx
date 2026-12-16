import { useLanguage } from '../../i18n/LanguageContext';
import { Trans } from '../../i18n/Trans';
import type { AlgorithmId, ConversionStep } from '../../types/expression';
import { layoutFor, stepExplainKey, stepTitleKey } from './labels';

interface StepTableProps {
  steps: ConversionStep[];
  algorithm: AlgorithmId;
  selected: number;
  onSelect: (index: number) => void;
}

const cell = 'px-3 py-2 align-top';

function Chips({ items }: { items: string[] }) {
  return (
    <span dir="ltr" className="math">
      {items.length === 0 ? '—' : items.join('  ')}
    </span>
  );
}

/** The "Show all steps" view: every recorded step in one table. */
export function StepTable({ steps, algorithm, selected, onSelect }: StepTableProps) {
  const { t } = useLanguage();
  const layout = layoutFor(algorithm);

  return (
    <div className="overflow-x-auto rounded-lg border border-slate-200">
      <table className="w-full min-w-[44rem] border-collapse text-start text-sm">
        <thead className="bg-slate-100 text-xs text-slate-600">
          <tr>
            <th className={`${cell} text-start`}>{t('expr.table.step')}</th>
            <th className={`${cell} text-start`}>{t('expr.table.token')}</th>
            <th className={`${cell} text-start`}>{t('expr.table.operation')}</th>
            <th className={`${cell} text-start`}>{t(layout.primaryLabel)}</th>
            {layout.secondaryLabel ? <th className={`${cell} text-start`}>{t(layout.secondaryLabel)}</th> : null}
            <th className={`${cell} text-start`}>{t(layout.outputLabel)}</th>
          </tr>
        </thead>
        <tbody>
          {steps.map((step, index) => (
            <tr
              key={step.stepNumber}
              onClick={() => onSelect(index)}
              className={`cursor-pointer border-t border-slate-200 hover:bg-slate-50 ${
                index === selected ? 'bg-indigo-50' : ''
              }`}
            >
              <td className={`${cell} font-medium`}>{step.stepNumber}</td>
              <td className={cell}>
                <span dir="ltr" className="math">
                  {step.currentToken === '' ? '—' : step.currentToken}
                </span>
              </td>
              <td className={cell}>
                <div className="font-medium">{t(stepTitleKey(step.operation))}</div>
                <div className="mt-1 text-xs leading-6 text-slate-500">
                  <Trans k={stepExplainKey(step.operation)} params={step.params} />
                </div>
              </td>
              <td className={cell}>
                <Chips items={step.stackAfter} />
              </td>
              {layout.secondaryLabel ? (
                <td className={cell}>
                  <Chips items={step.secondaryAfter} />
                </td>
              ) : null}
              <td className={cell}>
                <Chips items={step.outputAfter} />
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
