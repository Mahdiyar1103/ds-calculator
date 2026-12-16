import { useLanguage } from '../../i18n/LanguageContext';
import type { ConversionData } from '../../types/expression';
import { Card } from '../common/Card';
import { MathBlock } from '../common/MathBlock';
import { algorithmKey } from './labels';

export function ExpressionResult({ data }: { data: ConversionData }) {
  const { t } = useLanguage();
  return (
    <Card title={t('expr.result')}>
      <MathBlock emphasis>{data.result}</MathBlock>
      <p className="mt-3 text-sm text-slate-600">
        <span className="font-medium">{t('expr.algorithm')}: </span>
        {t(algorithmKey(data.algorithm))}
      </p>
      <div className="mt-3 flex flex-wrap items-center gap-2">
        <span className="text-sm font-medium text-slate-600">{t('expr.tokens')}:</span>
        {data.tokens.map((token, index) => (
          <span
            key={index}
            dir="ltr"
            className={`math rounded-md px-2 py-0.5 text-xs ${
              token.type === 'operand'
                ? 'bg-sky-100 text-sky-900'
                : token.type === 'operator'
                  ? 'bg-amber-100 text-amber-900'
                  : 'bg-slate-200 text-slate-800'
            }`}
          >
            {token.value}
          </span>
        ))}
      </div>
    </Card>
  );
}
