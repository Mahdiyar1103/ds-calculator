import { describe, expect, it } from 'vitest';
import type { ExpressionErrorCode, Notation } from '../../types/expression';
import { convertExpression } from './convert';
import { Stack } from './stack';
import { tokenize } from './tokenizer';

/** Convenience: returns the converted string, or the error code when it fails. */
function run(input: string, from: Notation, to: Notation): string {
  const outcome = convertExpression(input, from, to);
  return outcome.ok ? outcome.value.result : `ERROR:${outcome.error.code}`;
}
const postfix = (s: string) => run(s, 'infix', 'postfix');
const prefix = (s: string) => run(s, 'infix', 'prefix');
const errorOf = (s: string, from: Notation, to: Notation): ExpressionErrorCode | null => {
  const outcome = convertExpression(s, from, to);
  return outcome.ok ? null : outcome.error.code;
};

describe('Stack', () => {
  it('is last-in first-out', () => {
    const stack = new Stack<number>();
    stack.push(1);
    stack.push(2);
    expect(stack.peek()).toBe(2);
    expect(stack.pop()).toBe(2);
    expect(stack.pop()).toBe(1);
    expect(stack.isEmpty()).toBe(true);
  });

  it('throws on underflow', () => {
    expect(() => new Stack<number>().pop()).toThrow();
  });
});

describe('tokenizer', () => {
  const values = (s: string) => {
    const r = tokenize(s);
    return r.ok ? r.value.map((t) => t.value) : null;
  };

  it('keeps multi-character names, multi-digit numbers and decimals whole', () => {
    expect(values('12 + value * 3.14')).toEqual(['12', '+', 'value', '*', '3.14']);
  });

  it('does not require whitespace', () => {
    expect(values('(A+B)*C')).toEqual(['(', 'A', '+', 'B', ')', '*', 'C']);
  });

  it('rejects unsupported characters', () => {
    expect(errorOf('A & B', 'infix', 'postfix')).toBe('UNSUPPORTED_CHARACTER');
    expect(errorOf('A = B', 'infix', 'postfix')).toBe('UNSUPPORTED_CHARACTER');
  });

  it('rejects malformed numbers instead of guessing', () => {
    expect(errorOf('1.2.3 + A', 'infix', 'postfix')).toBe('INVALID_OPERAND');
    expect(errorOf('12abc + 1', 'infix', 'postfix')).toBe('INVALID_OPERAND');
    expect(errorOf('3. + 1', 'infix', 'postfix')).toBe('INVALID_OPERAND');
  });
});

describe('infix -> postfix', () => {
  it('required cases', () => {
    expect(postfix('A + B * C')).toBe('A B C * +');
    expect(postfix('(A + B) * C')).toBe('A B + C *');
    expect(postfix('A ^ B ^ C')).toBe('A B C ^ ^');
    expect(postfix('A - B - C')).toBe('A B - C -');
  });

  it('simple expression', () => {
    expect(postfix('A + B')).toBe('A B +');
  });

  it('left associativity of / and %', () => {
    expect(postfix('A / B * C')).toBe('A B / C *');
    expect(postfix('A % B / C')).toBe('A B % C /');
  });

  it('precedence of ^ over * over +', () => {
    expect(postfix('A + B * C ^ D')).toBe('A B C D ^ * +');
    expect(postfix('A ^ B * C')).toBe('A B ^ C *');
  });

  it('nested parentheses', () => {
    expect(postfix('((A + B) * (C - D)) / E')).toBe('A B + C D - * E /');
    expect(postfix('(((A)))')).toBe('A');
    expect(postfix('A * (B + (C - D) / E)')).toBe('A B C D - E / + *');
  });

  it('multi-character operands and numbers', () => {
    expect(postfix('12 + value * 3')).toBe('12 value 3 * +');
    expect(postfix('x1 + 2.5')).toBe('x1 2.5 +');
  });

  it('a single operand', () => {
    expect(postfix('A')).toBe('A');
  });

  it('records a finish step and consistent step numbers', () => {
    const outcome = convertExpression('A + B * C', 'infix', 'postfix');
    if (!outcome.ok) throw new Error('expected success');
    const { steps } = outcome.value;
    expect(steps.map((s) => s.stepNumber)).toEqual(steps.map((_, i) => i + 1));
    expect(steps[steps.length - 1]?.operation).toBe('finish');
    // every step starts where the previous one ended
    for (let i = 1; i < steps.length; i += 1) {
      expect(steps[i]?.stackBefore).toEqual(steps[i - 1]?.stackAfter);
      expect(steps[i]?.outputBefore).toEqual(steps[i - 1]?.outputAfter);
    }
  });
});

describe('infix -> prefix', () => {
  it('required cases', () => {
    expect(prefix('A + B * C')).toBe('+ A * B C');
    expect(prefix('(A + B) * C')).toBe('* + A B C');
    expect(prefix('A ^ B ^ C')).toBe('^ A ^ B C');
    expect(prefix('A - B - C')).toBe('- - A B C');
  });

  it('simple expression', () => {
    expect(prefix('A + B')).toBe('+ A B');
  });

  it('nested parentheses', () => {
    expect(prefix('((A + B) * (C - D)) / E')).toBe('/ * + A B - C D E');
    expect(prefix('A * (B + (C - D) / E)')).toBe('* A + B / - C D E');
  });

  it('multiple exponentiation operators mixed with others', () => {
    expect(prefix('A ^ B ^ C ^ D')).toBe('^ A ^ B ^ C D');
    expect(prefix('(A ^ B) ^ C')).toBe('^ ^ A B C');
    expect(prefix('A * B ^ C ^ D + E')).toBe('+ * A ^ B ^ C D E');
  });

  it('left associativity of / and %', () => {
    expect(prefix('A / B / C')).toBe('/ / A B C');
    expect(prefix('A % B * C')).toBe('* % A B C');
  });

  it('multi-character operands', () => {
    expect(prefix('12 + value * 3')).toBe('+ 12 * value 3');
  });

  it('a single operand', () => {
    expect(prefix('value')).toBe('value');
  });

  it('exposes both stacks in its steps', () => {
    const outcome = convertExpression('A + B * C', 'infix', 'prefix');
    if (!outcome.ok) throw new Error('expected success');
    const { steps } = outcome.value;
    expect(steps.some((s) => s.stackAfter.length > 0)).toBe(true);
    expect(steps.some((s) => s.secondaryAfter.length > 0)).toBe(true);
    for (let i = 1; i < steps.length; i += 1) {
      expect(steps[i]?.secondaryBefore).toEqual(steps[i - 1]?.secondaryAfter);
    }
  });
});

describe('postfix -> infix', () => {
  it('converts and keeps the structure', () => {
    expect(run('A B C * +', 'postfix', 'infix')).toBe('A + (B * C)');
    expect(run('A B + C *', 'postfix', 'infix')).toBe('(A + B) * C');
    expect(run('A B C ^ ^', 'postfix', 'infix')).toBe('A ^ (B ^ C)');
    expect(run('A B - C -', 'postfix', 'infix')).toBe('(A - B) - C');
  });

  it('pops the right operand first (non-commutative operator)', () => {
    expect(run('A B -', 'postfix', 'infix')).toBe('A - B');
    expect(run('A B /', 'postfix', 'infix')).toBe('A / B');
  });

  it('multi-character operands and a single operand', () => {
    expect(run('12 value 3 * +', 'postfix', 'infix')).toBe('12 + (value * 3)');
    expect(run('X', 'postfix', 'infix')).toBe('X');
  });
});

describe('prefix -> infix', () => {
  it('converts and keeps the structure', () => {
    expect(run('+ A * B C', 'prefix', 'infix')).toBe('A + (B * C)');
    expect(run('* + A B C', 'prefix', 'infix')).toBe('(A + B) * C');
    expect(run('^ A ^ B C', 'prefix', 'infix')).toBe('A ^ (B ^ C)');
    expect(run('- - A B C', 'prefix', 'infix')).toBe('(A - B) - C');
  });

  it('pops the left operand first (non-commutative operator)', () => {
    expect(run('- A B', 'prefix', 'infix')).toBe('A - B');
    expect(run('/ A B', 'prefix', 'infix')).toBe('A / B');
  });

  it('multi-character operands and a single operand', () => {
    expect(run('+ 12 * value 3', 'prefix', 'infix')).toBe('12 + (value * 3)');
    expect(run('X', 'prefix', 'infix')).toBe('X');
  });
});

describe('round trips keep the expression tree', () => {
  const samples = [
    'A + B * C',
    '(A + B) * C',
    'A ^ B ^ C',
    '(A ^ B) ^ C',
    'A - B - C',
    'A - (B - C)',
    'A / (B * C)',
    '((A + B) * (C - D)) / E % F',
    'A * B ^ C ^ D + E - 12.5 / value',
  ];

  for (const sample of samples) {
    it(`infix -> postfix -> infix -> postfix: ${sample}`, () => {
      const p1 = postfix(sample);
      const back = run(p1, 'postfix', 'infix');
      expect(postfix(back)).toBe(p1);
    });

    it(`infix -> prefix -> infix -> prefix: ${sample}`, () => {
      const p1 = prefix(sample);
      const back = run(p1, 'prefix', 'infix');
      expect(prefix(back)).toBe(p1);
    });
  }

  it('prefix and postfix describe the same tree (reversed operand order check)', () => {
    // For a tree, postfix of (a op b) = post(a) post(b) op ; prefix = op pre(a) pre(b).
    // Converting both back to infix must give the same fully parenthesized string.
    for (const sample of samples) {
      const fromPostfix = run(postfix(sample), 'postfix', 'infix');
      const fromPrefix = run(prefix(sample), 'prefix', 'infix');
      expect(fromPrefix).toBe(fromPostfix);
    }
  });
});

describe('invalid expressions never crash', () => {
  it('empty or whitespace-only', () => {
    for (const from of ['infix', 'prefix', 'postfix'] as const) {
      const to = from === 'infix' ? 'postfix' : 'infix';
      expect(errorOf('', from, to)).toBe('EMPTY_EXPRESSION');
      expect(errorOf('   ', from, to)).toBe('EMPTY_EXPRESSION');
    }
  });

  it('unary operators are rejected with a dedicated error', () => {
    expect(errorOf('-A + B', 'infix', 'postfix')).toBe('UNARY_OPERATOR');
    expect(errorOf('+A', 'infix', 'prefix')).toBe('UNARY_OPERATOR');
    expect(errorOf('A * -B', 'infix', 'postfix')).toBe('UNARY_OPERATOR');
    expect(errorOf('(-A)', 'infix', 'postfix')).toBe('UNARY_OPERATOR');
  });

  it('operators in invalid positions', () => {
    expect(errorOf('* A', 'infix', 'postfix')).toBe('INVALID_OPERATOR_POSITION');
    expect(errorOf('A + * B', 'infix', 'postfix')).toBe('CONSECUTIVE_OPERATORS');
    expect(errorOf('(* A)', 'infix', 'postfix')).toBe('INVALID_OPERATOR_POSITION');
  });

  it('missing operands', () => {
    expect(errorOf('A +', 'infix', 'postfix')).toBe('MISSING_OPERAND');
    expect(errorOf('(A +)', 'infix', 'postfix')).toBe('MISSING_OPERAND');
  });

  it('missing operators', () => {
    expect(errorOf('A B', 'infix', 'postfix')).toBe('MISSING_OPERATOR');
    expect(errorOf('A (B)', 'infix', 'postfix')).toBe('MISSING_OPERATOR');
    expect(errorOf('(A) B', 'infix', 'postfix')).toBe('MISSING_OPERATOR');
    expect(errorOf('(A)(B)', 'infix', 'postfix')).toBe('MISSING_OPERATOR');
  });

  it('unbalanced and empty parentheses', () => {
    expect(errorOf('(A + B', 'infix', 'postfix')).toBe('UNBALANCED_PARENTHESES');
    expect(errorOf('A + B)', 'infix', 'postfix')).toBe('UNBALANCED_PARENTHESES');
    expect(errorOf(')A(', 'infix', 'postfix')).toBe('UNBALANCED_PARENTHESES');
    expect(errorOf('()', 'infix', 'postfix')).toBe('EMPTY_PARENTHESES');
    expect(errorOf('A + ()', 'infix', 'postfix')).toBe('EMPTY_PARENTHESES');
  });

  it('invalid postfix structures', () => {
    expect(errorOf('A +', 'postfix', 'infix')).toBe('MISSING_OPERAND');
    expect(errorOf('+ A B', 'postfix', 'infix')).toBe('MISSING_OPERAND');
    expect(errorOf('A B C +', 'postfix', 'infix')).toBe('MISSING_OPERATOR');
    expect(errorOf('A B', 'postfix', 'infix')).toBe('MISSING_OPERATOR');
    expect(errorOf('A B + )', 'postfix', 'infix')).toBe('PARENTHESES_NOT_ALLOWED');
  });

  it('invalid prefix structures', () => {
    expect(errorOf('+ A', 'prefix', 'infix')).toBe('MISSING_OPERAND');
    expect(errorOf('A B +', 'prefix', 'infix')).toBe('MISSING_OPERAND');
    expect(errorOf('+ A B C', 'prefix', 'infix')).toBe('MISSING_OPERATOR');
    expect(errorOf('A B', 'prefix', 'infix')).toBe('MISSING_OPERATOR');
    expect(errorOf('+ ( A B )', 'prefix', 'infix')).toBe('PARENTHESES_NOT_ALLOWED');
  });

  it('unsupported conversions are reported, not attempted', () => {
    expect(errorOf('A B +', 'postfix', 'prefix')).toBe('UNSUPPORTED_CONVERSION');
    expect(errorOf('A + B', 'infix', 'infix')).toBe('UNSUPPORTED_CONVERSION');
  });

  it('survives a collection of garbage input', () => {
    const garbage = ['((((', '))))', '+', '^^^', '1..2', '$$', 'A B C D E', '( )', '1 2 3 + +', '١٢٣'];
    for (const g of garbage) {
      for (const [from, to] of [
        ['infix', 'postfix'],
        ['infix', 'prefix'],
        ['postfix', 'infix'],
        ['prefix', 'infix'],
      ] as const) {
        expect(() => convertExpression(g, from, to)).not.toThrow();
      }
    }
  });
});
