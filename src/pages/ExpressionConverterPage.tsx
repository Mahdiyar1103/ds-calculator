import { ArrowLeftRight, CircleAlert } from 'lucide-react';
import { useState } from 'react';
import { allowedTargets, convertExpression } from '../algorithms/expression/convert';
import { Button } from '../components/common/Button';
import { Card } from '../components/common/Card';
import { ConversionSelector } from '../components/expression/ConversionSelector';
import { ExpressionInput } from '../components/expression/ExpressionInput';
import { ExpressionResult } from '../components/expression/ExpressionResult';
import { StackVisualizer } from '../components/expression/StackVisualizer';
import { StepDetails } from '../components/expression/StepDetails';
import { StepNavigator } from '../components/expression/StepNavigator';
import { StepTable } from '../components/expression/StepTable';
import { useLanguage } from '../i18n/LanguageContext';
import { expressionErrorMessage } from '../i18n/errorMessages';
import type { ConversionOutcome, Notation } from '../types/expression';

export function ExpressionConverterPage() {
  const { t } = useLanguage();
  const [expression, setExpression] = useState('(A + B) * C');
  const [from, setFrom] = useState<Notation>('infix');
  const [to, setTo] = useState<Notation>('postfix');
  const [outcome, setOutcome] = useState<ConversionOutcome | null>(null);
  const [stepIndex, setStepIndex] = useState(0);
  const [showAll, setShowAll] = useState(false);

  const handleFromChange = (next: Notation) => {
    setFrom(next);
    // keep the target valid for the new source notation
    const targets = allowedTargets(next);
    if (!targets.includes(to)) setTo(targets[0] ?? 'infix');
    setOutcome(null);
  };

  const handleConvert = () => {
    setOutcome(convertExpression(expression, from, to));
    setStepIndex(0);
    setShowAll(false);
  };

  const data = outcome?.ok ? outcome.value : null;
  const currentStep = data ? data.steps[stepIndex] : undefined;

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold">{t('expr.title')}</h1>
        <p className="mt-1 text-slate-600">{t('expr.subtitle')}</p>
      </div>

      <Card>
        <div className="space-y-4">
          <ExpressionInput
            value={expression}
            notation={from}
            onChange={(value) => {
              setExpression(value);
              setOutcome(null);
            }}
            onSubmit={handleConvert}
          />
          <ConversionSelector
            from={from}
            to={to}
            onFromChange={handleFromChange}
            onToChange={(next) => {
              setTo(next);
              setOutcome(null);
            }}
          />
          <Button onClick={handleConvert} icon={<ArrowLeftRight className="h-4 w-4" aria-hidden="true" />}>
            {t('expr.convert')}
          </Button>
        </div>
      </Card>

      {outcome && !outcome.ok ? (
        <div role="alert" className="flex gap-3 rounded-lg border border-red-300 bg-red-50 p-4 text-sm text-red-800">
          <CircleAlert className="mt-0.5 h-5 w-5 shrink-0" aria-hidden="true" />
          <div>
            <p className="font-semibold">{t('expr.error.title')}</p>
            <p className="mt-1 leading-7">{expressionErrorMessage(outcome.error, t)}</p>
          </div>
        </div>
      ) : null}

      {data && currentStep ? (
        <>
          <ExpressionResult data={data} />

          <Card title={t('expr.steps.title')}>
            <StepNavigator
              index={stepIndex}
              total={data.steps.length}
              showAll={showAll}
              onIndexChange={setStepIndex}
              onToggleShowAll={() => setShowAll((value) => !value)}
            />

            {showAll ? (
              <div className="mt-5">
                <StepTable
                  steps={data.steps}
                  algorithm={data.algorithm}
                  selected={stepIndex}
                  onSelect={setStepIndex}
                />
              </div>
            ) : null}

            <div className="mt-5 grid gap-6 lg:grid-cols-2">
              <div>
                <StackVisualizer step={currentStep} algorithm={data.algorithm} />
              </div>
              <div>
                <h3 className="mb-3 text-sm font-semibold text-slate-800">{t('expr.details')}</h3>
                <StepDetails step={currentStep} algorithm={data.algorithm} />
              </div>
            </div>
          </Card>
        </>
      ) : null}
    </div>
  );
}
