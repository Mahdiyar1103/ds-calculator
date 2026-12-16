import type { ExpressionError, Notation, Token } from '../../types/expression';

const isSignOperator = (token: Token): boolean =>
  token.type === 'operator' && (token.value === '+' || token.value === '-');

/**
 * Checks the structure of a token list for the given notation.
 * Returns the first problem found, or null when the expression is well formed.
 */
export function validateTokens(tokens: Token[], notation: Notation): ExpressionError | null {
  if (tokens.length === 0) return { code: 'EMPTY_EXPRESSION' };
  switch (notation) {
    case 'infix':
      return validateInfix(tokens);
    case 'postfix':
      return validatePostfix(tokens);
    case 'prefix':
      return validatePrefix(tokens);
  }
}

/**
 * Infix grammar check with a tiny state machine:
 * at every position we either EXPECT AN OPERAND (start, after "(" or after an operator)
 * or EXPECT AN OPERATOR (after an operand or ")").
 */
function validateInfix(tokens: Token[]): ExpressionError | null {
  let expectOperand = true;
  let depth = 0;
  let previous: Token | undefined;

  for (const token of tokens) {
    const at = { position: token.position, token: token.value };
    switch (token.type) {
      case 'operand':
        if (!expectOperand) return { code: 'MISSING_OPERATOR', ...at };
        expectOperand = false;
        break;
      case 'leftParen':
        if (!expectOperand) return { code: 'MISSING_OPERATOR', ...at };
        depth += 1;
        break;
      case 'rightParen':
        if (depth === 0) return { code: 'UNBALANCED_PARENTHESES', ...at };
        if (previous?.type === 'leftParen') return { code: 'EMPTY_PARENTHESES', ...at };
        if (expectOperand) return { code: 'MISSING_OPERAND', ...at };
        depth -= 1;
        break;
      case 'operator':
        if (expectOperand) {
          if (isSignOperator(token)) return { code: 'UNARY_OPERATOR', ...at };
          if (previous?.type === 'operator') return { code: 'CONSECUTIVE_OPERATORS', ...at };
          return { code: 'INVALID_OPERATOR_POSITION', ...at };
        }
        expectOperand = true;
        break;
    }
    previous = token;
  }

  if (depth > 0) return { code: 'UNBALANCED_PARENTHESES' };
  if (expectOperand) {
    const last = tokens[tokens.length - 1];
    return { code: 'MISSING_OPERAND', position: last?.position, token: last?.value };
  }
  return null;
}

/** Postfix: scanning left to right, every operator needs two operands already available. */
function validatePostfix(tokens: Token[]): ExpressionError | null {
  const parenthesis = tokens.find((t) => t.type === 'leftParen' || t.type === 'rightParen');
  if (parenthesis) {
    return { code: 'PARENTHESES_NOT_ALLOWED', position: parenthesis.position, token: parenthesis.value };
  }
  let available = 0; // simulated stack size
  for (const token of tokens) {
    if (token.type === 'operand') {
      available += 1;
    } else {
      if (available < 2) {
        return { code: 'MISSING_OPERAND', position: token.position, token: token.value };
      }
      available -= 1; // two popped, one pushed
    }
  }
  if (available !== 1) {
    const last = tokens[tokens.length - 1];
    return { code: 'MISSING_OPERATOR', position: last?.position, token: last?.value };
  }
  return null;
}

/** Prefix: the same check, scanning right to left. */
function validatePrefix(tokens: Token[]): ExpressionError | null {
  const parenthesis = tokens.find((t) => t.type === 'leftParen' || t.type === 'rightParen');
  if (parenthesis) {
    return { code: 'PARENTHESES_NOT_ALLOWED', position: parenthesis.position, token: parenthesis.value };
  }
  let available = 0;
  for (let i = tokens.length - 1; i >= 0; i -= 1) {
    const token = tokens[i] as Token;
    if (token.type === 'operand') {
      available += 1;
    } else {
      if (available < 2) {
        return { code: 'MISSING_OPERAND', position: token.position, token: token.value };
      }
      available -= 1;
    }
  }
  if (available !== 1) {
    const first = tokens[0];
    return { code: 'MISSING_OPERATOR', position: first?.position, token: first?.value };
  }
  return null;
}
