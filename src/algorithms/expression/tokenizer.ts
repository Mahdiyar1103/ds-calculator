import type { Result, Token } from '../../types/expression';
import { isOperatorSymbol } from './operators';

const isDigit = (ch: string): boolean => ch >= '0' && ch <= '9';
const isLetter = (ch: string): boolean => /[A-Za-z_]/.test(ch);
const isWordChar = (ch: string): boolean => isLetter(ch) || isDigit(ch);

/**
 * Splits an expression string into complete tokens:
 *  - operands: identifiers (A, value, x1, my_var), integers (12) and decimals (3.14)
 *  - operators: ^ * / % + -
 *  - parentheses
 * Whitespace separates tokens and is otherwise ignored.
 * Nothing is silently fixed: bad input produces an error.
 */
export function tokenize(input: string): Result<Token[]> {
  const tokens: Token[] = [];
  let i = 0;

  while (i < input.length) {
    const ch = input.charAt(i);

    if (/\s/.test(ch)) {
      i += 1;
      continue;
    }

    if (ch === '(' || ch === ')') {
      tokens.push({ type: ch === '(' ? 'leftParen' : 'rightParen', value: ch, position: i });
      i += 1;
      continue;
    }

    if (isOperatorSymbol(ch)) {
      tokens.push({ type: 'operator', value: ch, position: i });
      i += 1;
      continue;
    }

    if (isDigit(ch)) {
      const start = i;
      while (i < input.length && isDigit(input.charAt(i))) i += 1;
      if (input.charAt(i) === '.') {
        i += 1;
        if (!isDigit(input.charAt(i))) {
          return invalidOperand(input, start);
        }
        while (i < input.length && isDigit(input.charAt(i))) i += 1;
      }
      // "12abc", "1.2.3" and similar are rejected instead of being guessed at.
      const next = input.charAt(i);
      if (next !== '' && (isLetter(next) || next === '.')) {
        return invalidOperand(input, start);
      }
      tokens.push({ type: 'operand', value: input.slice(start, i), position: start });
      continue;
    }

    if (isLetter(ch)) {
      const start = i;
      while (i < input.length && isWordChar(input.charAt(i))) i += 1;
      tokens.push({ type: 'operand', value: input.slice(start, i), position: start });
      continue;
    }

    return { ok: false, error: { code: 'UNSUPPORTED_CHARACTER', position: i, token: ch } };
  }

  if (tokens.length === 0) {
    return { ok: false, error: { code: 'EMPTY_EXPRESSION' } };
  }
  return { ok: true, value: tokens };
}

function invalidOperand(input: string, start: number): Result<Token[]> {
  const lexeme = /^[A-Za-z0-9_.]+/.exec(input.slice(start))?.[0] ?? input.charAt(start);
  return { ok: false, error: { code: 'INVALID_OPERAND', position: start, token: lexeme } };
}
