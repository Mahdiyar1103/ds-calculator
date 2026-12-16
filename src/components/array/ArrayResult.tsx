import type { ReactNode } from 'react';
import { useLanguage } from '../../i18n/LanguageContext';
import { Card } from '../common/Card';
import { MathBlock } from '../common/MathBlock';
import type { AddressResult, ElementCountResult } from '../../types/array';
import {
  formatDeclaration,
  formatTarget,
  toHex,
} from '../../utils/formatting';

export type ArrayCalculation =
  | { type: 'count'; result: ElementCountResult }
  | { type: 'address'; result: AddressResult };

function Row({ label, children }: { label: string; children: ReactNode }) {
  return (
    <div className="flex flex-col gap-1 border-b border-slate-100 py-2 last:border-0 sm:flex-row sm:items-baseline sm:justify-between sm:gap-4">
      <dt className="text-sm text-slate-600">{label}</dt>
      <dd className="math text-sm font-medium text-slate-900 sm:text-right">{children}</dd>
    </div>
  );
}

export function ArrayResult({ calculation }: { calculation: ArrayCalculation }) {
  const { t } = useLanguage();

  if (calculation.type === 'count') {
    const { result } = calculation;
    return (
      <Card title={t('common.result')}>
        <dl>
          <Row label={t('array.declaration')}>{formatDeclaration(result.dimensions)}</Row>
          <Row label={t('array.sec.sizes')}>
            {result.dimensions.map((d) => `N${d.dimension} = ${d.size}`).join(',  ')}
          </Row>
        </dl>
        <div className="mt-4">
          <p className="mb-1 text-sm font-medium text-slate-700">{t('array.totalElements')}</p>
          <MathBlock emphasis>N = {result.total.toString()}</MathBlock>
        </div>
      </Card>
    );
  }

  const { result } = calculation;
  return (
    <Card title={t('common.result')}>
      <dl>
        <Row label={t('array.declaration')}>{formatDeclaration(result.dimensions)}</Row>
        <Row label={t('array.targetElement')}>{formatTarget(result.indices)}</Row>
        <Row label={t('array.baseAddress')}>BA = {result.baseAddress.toString()}</Row>
        <Row label={t('array.elementSize')}>w = {result.elementSize.toString()}</Row>
        <Row label={t('array.storageOrder')}>
          {t(result.order === 'row' ? 'array.order.row' : 'array.order.column')}
        </Row>
      </dl>

      <div className="mt-4 grid gap-3 sm:grid-cols-2">
        <div>
          <p className="mb-1 text-sm font-medium text-slate-700">{t('array.offset')}</p>
          <MathBlock>Offset = {result.offset.toString()}</MathBlock>
          <p className="mt-1 text-xs text-slate-500 math">w × Offset = {result.byteOffset.toString()} bytes</p>
        </div>
        <div>
          <p className="mb-1 text-sm font-medium text-slate-700">{t('array.address')}</p>
          <MathBlock emphasis>
            LOC = {result.address.toString()}
            {'\n'}
            {toHex(result.address)}
          </MathBlock>
        </div>
      </div>

      <p className="mt-4 rounded-lg bg-amber-50 p-3 text-sm text-amber-900">{t('array.offsetVsAddress')}</p>
    </Card>
  );
}
