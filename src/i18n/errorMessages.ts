import type { ArrayInputError } from '../types/array';
import type { ExpressionError } from '../types/expression';
import type { TranslationParams } from './LanguageContext';
import type { TranslationKey } from './translations';

type Translate = (key: TranslationKey, params?: TranslationParams) => string;

export function arrayErrorMessage(error: ArrayInputError, t: Translate): string {
  return t(`err.array.${error.code}` as const, error.params);
}

export function expressionErrorMessage(error: ExpressionError, t: Translate): string {
  return t(`err.expr.${error.code}` as const, {
    token: error.token ?? '',
    // positions are stored zero-based; people count from 1
    position: error.position === undefined ? '' : error.position + 1,
  });
}
