import type { AlgorithmResult, Token } from '../../types/expression';
import { popReason } from './operators';
import { StepRecorder } from './stepRecorder';

/**
 * Infix -> Postfix using the Shunting Yard algorithm.
 * The input must already be validated (see validation.ts).
 *
 * Scan tokens from left to right:
 *  - operand      -> append to the output
 *  - operator     -> first pop every stack operator that must be applied earlier
 *                    (higher precedence, or equal precedence when the incoming
 *                    operator is left-associative), then push the incoming operator
 *  - "("          -> push
 *  - ")"          -> pop to the output until "(" is found, then discard the "("
 * At the end, pop everything that is left on the stack to the output.
 */
export function infixToPostfix(tokens: Token[]): AlgorithmResult {
  const rec = new StepRecorder();

  for (const token of tokens) {
    const current = token.value;

    switch (token.type) {
      case 'operand':
        rec.run(current, 'outputOperand', () => {
          rec.emit(current);
          return { token: current };
        });
        break;

      case 'operator': {
        for (;;) {
          const top = rec.peek('primary');
          const reason = top === undefined ? null : popReason(top, current);
          if (reason === null) break;
          rec.run(current, reason === 'higher' ? 'popHigherPrecedence' : 'popEqualPrecedence', () => {
            const op = rec.pop('primary');
            rec.emit(op);
            return { token: current, op };
          });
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
          rec.run(current, 'popUntilParen', () => {
            const op = rec.pop('primary');
            rec.emit(op);
            return { token: current, op };
          });
        }
        rec.run(current, 'discardParen', () => {
          rec.pop('primary'); // the matching "(" - never written to the output
          return { token: current };
        });
        break;
    }
  }

  while (!rec.isEmpty('primary')) {
    rec.run('', 'popRemaining', () => {
      const op = rec.pop('primary');
      rec.emit(op);
      return { op };
    });
  }

  const result = rec.getOutput().join(' ');
  rec.run('', 'finish', () => ({ result }));

  return { result, steps: rec.steps };
}
