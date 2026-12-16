import type { TranslationKey } from '../../i18n/translations';
import type { AlgorithmId, StepOperation } from '../../types/expression';

export const stepTitleKey = (operation: StepOperation) => `step.${operation}.title` as const;
export const stepExplainKey = (operation: StepOperation) => `step.${operation}.explain` as const;
export const algorithmKey = (algorithm: AlgorithmId) => `expr.algo.${algorithm}` as const;

export interface AlgorithmLayout {
  primaryLabel: TranslationKey;
  /** Present only when the algorithm uses a second stack. */
  secondaryLabel?: TranslationKey;
  outputLabel: TranslationKey;
}

/** Which stacks / output a given algorithm shows and how they are named. */
export function layoutFor(algorithm: AlgorithmId): AlgorithmLayout {
  switch (algorithm) {
    case 'infixToPostfix':
      return { primaryLabel: 'expr.stack.operators', outputLabel: 'expr.output.postfix' };
    case 'infixToPrefix':
      return {
        primaryLabel: 'expr.stack.operators',
        secondaryLabel: 'expr.stack.operands',
        outputLabel: 'expr.output.result',
      };
    case 'postfixToInfix':
    case 'prefixToInfix':
      return { primaryLabel: 'expr.stack.expressions', outputLabel: 'expr.output.result' };
  }
}
