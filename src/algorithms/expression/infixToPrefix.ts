import type { AlgorithmResult, StepOperation, Token } from '../../types/expression';
import { popReason } from './operators';
import { StepRecorder } from './stepRecorder';

/**
 * Infix -> Prefix using two stacks (token-aware; no character reversal).
 *
 *  - operator stack ("primary")  : operators and "("
 *  - operand stack  ("secondary"): finished prefix sub-expressions
 *
 * The scan is the same as Shunting Yard, but instead of writing an operator to the
 * output it is REDUCED: pop the operator, pop the right and then the left operand,
 * and push the prefix expression "op left right" back on the operand stack.
 * Because the precedence / associativity rules are identical to Infix -> Postfix,
 * A ^ B ^ C correctly becomes ^ A ^ B C and A - B - C becomes - - A B C.
 */
export function infixToPrefix(tokens: Token[]): AlgorithmResult {
  const rec = new StepRecorder();

  const reduceTop = (current: string, operation: StepOperation): void => {
    rec.run(current, operation, () => {
      const op = rec.pop('primary');
      const right = rec.pop('secondary');
      const left = rec.pop('secondary');
      const result = `${op} ${left} ${right}`;
      rec.push('secondary', result);
      return { token: current, op, left, right, result };
    });
  };

  for (const token of tokens) {
    const current = token.value;

    switch (token.type) {
      case 'operand':
        rec.run(current, 'pushOperand', () => {
          rec.push('secondary', current);
          return { token: current };
        });
        break;

      case 'operator': {
        for (;;) {
          const top = rec.peek('primary');
          const reason = top === undefined ? null : popReason(top, current);
          if (reason === null) break;
          reduceTop(current, reason === 'higher' ? 'reduceHigherPrecedence' : 'reduceEqualPrecedence');
        }
        rec.run(current, 'pushOperator', () => {
          rec.push('primary', current);
          return { token: current };
        });
        break;
      }

      case 'leftParen':
        rec.run(current, 'pushLeftParen', () => {
          rec.push('primary', current);
          return { token: current };
        });
        break;

      case 'rightParen':
        while (rec.peek('primary') !== '(') {
          reduceTop(current, 'reduceUntilParen');
        }
        rec.run(current, 'discardParen', () => {
          rec.pop('primary');
          return { token: current };
        });
        break;
    }
  }

  while (!rec.isEmpty('primary')) {
    reduceTop('', 'reduceRemaining');
  }

  // Exactly one finished expression remains on the operand stack: the answer.
  let result = '';
  rec.run('', 'finish', () => {
    result = rec.pop('secondary');
    rec.setOutput(result.split(' '));
    return { result };
  });

  return { result, steps: rec.steps };
}
