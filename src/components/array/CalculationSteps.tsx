import type { ReactNode } from 'react';
import { useLanguage } from '../../i18n/LanguageContext';
import { Card } from '../common/Card';
import { MathBlock } from '../common/MathBlock';
import type { ArrayCalculation } from './ArrayResult';
import {
  formatAddressSubstitution,
  formatAddressSum,
  formatCountProduct,
  formatCountSubstitution,
  formatMultiplierNumeric,
  formatMultiplierSymbolic,
  formatOffsetSubstitution,
  formatOffsetSum,
  formatSizeExpression,
  wrapNegative,
} from '../../utils/formatting';
import type { AddressResult, OffsetTerm } from '../../types/array';

/** A variable with a subscript, e.g. <V name="i" sub="j" /> renders i_j. */
function V({ name, sub }: { name: string; sub: string }) {
  return (
    <>
      {name}
      <sub>{sub}</sub>
    </>
  );
}

function SectionTitle({ children }: { children: ReactNode }) {
  return <h3 className="mb-2 mt-5 text-sm font-semibold text-slate-800 first:mt-0">{children}</h3>;
}

function CountGeneralFormula() {
  return (
    <MathBlock>
      N = Π (<V name="U" sub="i" /> − <V name="L" sub="i" /> + 1)
    </MathBlock>
  );
}

function AddressGeneralFormula({ order }: { order: 'row' | 'column' }) {
  const { t } = useLanguage();
  return (
    <div className="space-y-2">
      <MathBlock>
        LOC(A[<V name="i" sub="1" />, <V name="i" sub="2" />, …, <V name="i" sub="n" />]) = BA + w × Offset
      </MathBlock>
      {order === 'row' ? (
        <MathBlock>
          Offset = Σ<sub>j=1..n</sub> (<V name="i" sub="j" /> − <V name="L" sub="j" />) × Π<sub>m=j+1..n</sub>{' '}
          <V name="N" sub="m" />
          {'\n'}= (<V name="i" sub="1" /> − <V name="L" sub="1" />)×<V name="N" sub="2" />×<V name="N" sub="3" />×…×
          <V name="N" sub="n" /> + (<V name="i" sub="2" /> − <V name="L" sub="2" />)×<V name="N" sub="3" />×…×
          <V name="N" sub="n" /> + … + (<V name="i" sub="n" /> − <V name="L" sub="n" />)
        </MathBlock>
      ) : (
        <MathBlock>
          Offset = Σ<sub>j=1..n</sub> (<V name="i" sub="j" /> − <V name="L" sub="j" />) × Π<sub>m=1..j-1</sub>{' '}
          <V name="N" sub="m" />
          {'\n'}= (<V name="i" sub="1" /> − <V name="L" sub="1" />) + (<V name="i" sub="2" /> − <V name="L" sub="2" />)×
          <V name="N" sub="1" /> + (<V name="i" sub="3" /> − <V name="L" sub="3" />)×<V name="N" sub="1" />×
          <V name="N" sub="2" /> + … + (<V name="i" sub="n" /> − <V name="L" sub="n" />)×<V name="N" sub="1" />×…×
          <V name="N" sub="n-1" />
        </MathBlock>
      )}
      <p className="text-xs text-slate-500">
        {t('array.formula.where.N')} {t('array.formula.where.vars')} {t('array.formula.emptyProductNote')}
      </p>
    </div>
  );
}

/** "(i2 − L2) × N3 × N4 = (2 − 1) × (5 × 4) = 1 × 20 = 20" */
function formatTermLine(term: OffsetTerm): string {
  const j = term.dimension;
  const symbolic = `(i${j} - L${j}) × ${formatMultiplierSymbolic(term)}`;
  const numeric = `(${wrapNegative(term.index)} - ${wrapNegative(term.lower)}) × ${formatMultiplierNumeric(term)}`;
  const reduced = `${wrapNegative(term.difference)} × ${term.multiplier}`;
  return `${symbolic}\n= ${numeric}\n= ${reduced} = ${term.value}`;
}

function AddressSteps({ result }: { result: AddressResult }) {
  const { t } = useLanguage();
  return (
    <>
      <SectionTitle>{t('array.sec.formula')}</SectionTitle>
      <AddressGeneralFormula order={result.order} />

      <SectionTitle>{t('array.sec.dimensionCalcs')}</SectionTitle>
      <MathBlock>
        {result.dimensions
          .map(
            (d, i) =>
              `N${i + 1} = ${formatSizeExpression(d)} = ${result.sizes[i]}`,
          )
          .join('\n')}
      </MathBlock>

      <SectionTitle>{t('array.sec.terms')}</SectionTitle>
      <div className="space-y-2">
        {result.terms.map((term) => (
          <div key={term.dimension}>
            <p className="mb-1 text-xs text-slate-500">
              {t('array.term', { n: term.dimension })}
              {term.multiplierDimensions.length === 0 ? ` — ${t('array.emptyProduct')}` : ''}
            </p>
            <MathBlock>{formatTermLine(term)}</MathBlock>
          </div>
        ))}
      </div>

      <SectionTitle>{t('array.sec.substituted')}</SectionTitle>
      <MathBlock>
        {formatOffsetSubstitution(result)}
        {'\n'}
        {formatOffsetSum(result)}
        {'\n\n'}
        {formatAddressSubstitution(result)}
        {'\n'}
        {formatAddressSum(result)}
      </MathBlock>
    </>
  );
}

export function CalculationSteps({ calculation }: { calculation: ArrayCalculation }) {
  const { t } = useLanguage();

  if (calculation.type === 'count') {
    const { result } = calculation;
    return (
      <Card title={t('array.sec.steps')}>
        <SectionTitle>{t('array.sec.formula')}</SectionTitle>
        <CountGeneralFormula />

        <SectionTitle>{t('array.sec.substituted')}</SectionTitle>
        <MathBlock>{formatCountSubstitution(result.dimensions)}</MathBlock>

        <SectionTitle>{t('array.sec.dimensionCalcs')}</SectionTitle>
        <MathBlock>
          {result.dimensions
            .map((d) => `N${d.dimension} = ${formatSizeExpression(d)} = ${d.size}`)
            .join('\n')}
        </MathBlock>

        <SectionTitle>{t('array.totalElements')}</SectionTitle>
        <MathBlock emphasis>{formatCountProduct(result.dimensions, result.total)}</MathBlock>
      </Card>
    );
  }

  return (
    <Card title={t('array.sec.steps')}>
      <AddressSteps result={calculation.result} />
    </Card>
  );
}
