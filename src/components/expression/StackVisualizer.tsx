import { useLanguage } from '../../i18n/LanguageContext';
import type { AlgorithmId, ConversionStep, StackName } from '../../types/expression';
import { layoutFor } from './labels';

interface StackColumnProps {
  label: string;
  items: string[];
  pushed: string[];
  popped: string[];
}

/** One stack drawn as an open-topped container; the top item is shown first. */
function StackColumn({ label, items, pushed, popped }: StackColumnProps) {
  const { t } = useLanguage();
  const topFirst = [...items].reverse();
  return (
    <div className="min-w-[11rem] flex-1">
      <h4 className="mb-2 text-sm font-semibold text-slate-700">{label}</h4>

      {/* Values popped during this step */}
      <div className="mb-1 flex min-h-[1.75rem] flex-wrap gap-1" dir="ltr">
        {popped.map((value, index) => (
          <span
            key={index}
            className="math rounded-md border border-dashed border-red-400 bg-red-50 px-2 py-0.5 text-xs text-red-700 line-through"
            title={t('expr.pop')}
          >
            {value}
          </span>
        ))}
      </div>

      <div
        dir="ltr"
        className="flex min-h-[8rem] flex-col justify-end gap-1 rounded-b-lg border-x-2 border-b-2 border-slate-400 bg-slate-50 p-2"
      >
        {topFirst.length === 0 ? (
          <span className="m-auto text-xs italic text-slate-400">{t('expr.stack.empty')}</span>
        ) : (
          <div className="flex flex-col gap-1">
            {topFirst.map((item, index) => {
              const isNew = index < pushed.length;
              return (
                <div key={`${index}-${item}`} className="flex items-center gap-2">
                  <span
                    className={`math flex-1 break-all rounded-md border px-2 py-1 text-center text-sm transition-colors ${
                      isNew
                        ? 'border-emerald-400 bg-emerald-100 text-emerald-900'
                        : 'border-slate-300 bg-white text-slate-800'
                    }`}
                  >
                    {item}
                  </span>
                  {index === 0 ? (
                    <span className="w-10 shrink-0 text-[10px] font-bold text-indigo-600">
                      ◀ {t('expr.stack.top')}
                    </span>
                  ) : (
                    <span className="w-10 shrink-0" />
                  )}
                </div>
              );
            })}
          </div>
        )}
      </div>
    </div>
  );
}

function valuesOf(step: ConversionStep, stack: StackName, type: 'push' | 'pop'): string[] {
  return step.actions.filter((a) => a.stack === stack && a.type === type).map((a) => a.value);
}

/**
 * Draws the recorded state AFTER the selected step. Pushed values are highlighted
 * green and popped values appear (struck through, red) above the stack.
 */
export function StackVisualizer({ step, algorithm }: { step: ConversionStep; algorithm: AlgorithmId }) {
  const { t } = useLanguage();
  const layout = layoutFor(algorithm);

  return (
    <div>
      <div className="flex flex-wrap gap-4">
        <StackColumn
          label={t(layout.primaryLabel)}
          items={step.stackAfter}
          pushed={valuesOf(step, 'primary', 'push')}
          popped={valuesOf(step, 'primary', 'pop')}
        />
        {layout.secondaryLabel ? (
          <StackColumn
            label={t(layout.secondaryLabel)}
            items={step.secondaryAfter}
            pushed={valuesOf(step, 'secondary', 'push')}
            popped={valuesOf(step, 'secondary', 'pop')}
          />
        ) : null}
      </div>

      <div className="mt-4">
        <h4 className="mb-2 text-sm font-semibold text-slate-700">{t(layout.outputLabel)}</h4>
        <div dir="ltr" className="flex min-h-[2.5rem] flex-wrap items-center gap-1 rounded-lg bg-slate-100 p-2">
          {step.outputAfter.length === 0 ? (
            <span className="text-xs italic text-slate-400">{t('expr.output.empty')}</span>
          ) : (
            step.outputAfter.map((value, index) => (
              <span
                key={index}
                className={`math rounded-md px-2 py-0.5 text-sm ${
                  index >= step.outputBefore.length
                    ? 'bg-emerald-100 text-emerald-900 ring-1 ring-emerald-400'
                    : 'bg-white text-slate-800'
                }`}
              >
                {value}
              </span>
            ))
          )}
        </div>
      </div>
    </div>
  );
}
