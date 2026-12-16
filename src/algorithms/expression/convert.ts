import type {
  AlgorithmId,
  AlgorithmResult,
  ConversionOutcome,
  Notation,
  Token,
} from '../../types/expression';
import { infixToPostfix } from './infixToPostfix';
import { infixToPrefix } from './infixToPrefix';
import { postfixToInfix } from './postfixToInfix';
import { prefixToInfix } from './prefixToInfix';
import { tokenize } from './tokenizer';
import { validateTokens } from './validation';

interface Conversion {
  id: AlgorithmId;
  run: (tokens: Token[]) => AlgorithmResult;
}

const CONVERSIONS: Record<string, Conversion> = {
  'infix>postfix': { id: 'infixToPostfix', run: infixToPostfix },
  'infix>prefix': { id: 'infixToPrefix', run: infixToPrefix },
  'postfix>infix': { id: 'postfixToInfix', run: postfixToInfix },
  'prefix>infix': { id: 'prefixToInfix', run: prefixToInfix },
};

/** The target notations that can be selected for a given source notation. */
export function allowedTargets(from: Notation): Notation[] {
  return (['infix', 'prefix', 'postfix'] as const).filter(
    (to) => CONVERSIONS[`${from}>${to}`] !== undefined,
  );
}

/**
 * Full pipeline: tokenize -> validate for the source notation -> run the algorithm.
 * Never throws; every problem is reported through the returned error.
 */
export function convertExpression(input: string, from: Notation, to: Notation): ConversionOutcome {
  const conversion = CONVERSIONS[`${from}>${to}`];
  if (!conversion) {
    return { ok: false, error: { code: 'UNSUPPORTED_CONVERSION' } };
  }

  const tokenized = tokenize(input);
  if (!tokenized.ok) return tokenized;

  const problem = validateTokens(tokenized.value, from);
  if (problem) return { ok: false, error: problem };

  const { result, steps } = conversion.run(tokenized.value);
  return { ok: true, value: { algorithm: conversion.id, tokens: tokenized.value, result, steps } };
}
