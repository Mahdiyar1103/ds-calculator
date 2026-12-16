import { useLanguage } from '../../i18n/LanguageContext';
import { Trans } from '../../i18n/Trans';
import type { AlgorithmId, ConversionStep } from '../../types/expression';
import { layoutFor, stepExplainKey, stepTitleKey } from './labels';

function ListRow({ label, items }: { label: string; items: string[] }) {
  const { t } = useLanguage();
  return (
    <div className="flex flex-col gap-1 sm:flex-row sm:items-center sm:gap-3">
      <dt className="w-40 shrink-0 text-sm text-slate-600">{label}</dt>
      <dd dir="ltr" className="flex flex-wrap items-center gap-1">
        {items.length === 0 ? (
          <span className="text-xs italic text-slate-400">{t('expr.stack.empty')}</span>
        ) : (
          items.map((item, index) => (
            <span key={index} className="math rounded bg-slate-100 px-2 py-0.5 text-xs text-slate-800">
              {item}
            </span>
          ))
        )}
      </dd>
    </div>
  );
}

export function StepDetails({ step, algorithm }: { step: ConversionStep; algorithm: AlgorithmId }) {
  const { t } = useLanguage();
  const layout = layoutFor(algorithm);

  return (
    <div className="space-y-4">
      <dl className="grid gap-3 sm:grid-cols-2">
        <div>
          <dt className="text-xs text-slate-500">{t('expr.currentToken')}</dt>
          <dd dir="ltr" className="math mt-1 inline-block rounded-md bg-indigo-100 px-3 py-1 text-base font-semibold text-indigo-900">
            {step.currentToken === '' ? t('expr.endOfInput') : step.currentToken}
          </dd>
        </div>
        <div>
          <dt className="text-xs text-slate-500">{t('expr.operation')}</dt>
          <dd className="mt-1 text-sm font-semibold text-slate-900">{t(stepTitleKey(step.operation))}</dd>
        </div>
      </dl>

      <div className="rounded-lg border border-indigo-200 bg-indigo-50 p-3 text-sm leading-7 text-indigo-950">
        <span className="font-semibold">{t('expr.explanation')}: </span>
        <Trans k={stepExplainKey(step.operation)} params={step.params} />
      </div>

      <div>
        <h4 className="mb-2 text-sm font-semibold text-slate-700">{t('expr.actions')}</h4>
        {step.actions.length === 0 ? (
          <p className="text-sm text-slate-500">{t('expr.noActions')}</p>
        ) : (
          <ul className="flex flex-wrap gap-2" dir="ltr">
            {step.actions.map((action, index) => (
              <li
                key={index}
                className={`flex items-center gap-2 rounded-md border px-2 py-1 text-xs ${
                  action.type === 'push'
                    ? 'border-emerald-300 bg-emerald-50 text-emerald-900'
                    : 'border-red-300 bg-red-50 text-red-900'
                }`}
              >
                <span className="font-bold uppercase">{action.type === 'push' ? '+ Push' : '− Pop'}</span>
                <span className="math">{action.value}</span>
                {layout.secondaryLabel ? (
                  <span className="text-[10px] opacity-70">
                    ({t(action.stack === 'primary' ? layout.primaryLabel : layout.secondaryLabel)})
                  </span>
                ) : null}
              </li>
            ))}
          </ul>
        )}
      </div>

      <div>
        <p className="mb-2 text-xs text-slate-500">{t('expr.bottomToTop')}</p>
        <dl className="space-y-2">
          <ListRow label={t('expr.stackBefore')} items={step.stackBefore} />
          <ListRow label={t('expr.stackAfter')} items={step.stackAfter} />
          {layout.secondaryLabel ? (
            <>
              <ListRow label={t('expr.operandsBefore')} items={step.secondaryBefore} />
              <ListRow label={t('expr.operandsAfter')} items={step.secondaryAfter} />
            </>
          ) : null}
          <ListRow label={t('expr.outputBefore')} items={step.outputBefore} />
          <ListRow label={t('expr.outputAfter')} items={step.outputAfter} />
        </dl>
      </div>
    </div>
  );
}
