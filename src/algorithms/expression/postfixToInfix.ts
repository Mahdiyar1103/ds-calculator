import type { AlgorithmResult, Token } from '../../types/expression';
import { StepRecorder } from './stepRecorder';

/**
 * Postfix -> Infix, scanning left to right with one stack of sub-expressions.
 *  - operand  -> push
 *  - operator -> pop the RIGHT operand first, then the LEFT operand,
 *                push the parenthesized "(left op right)"
 * Every sub-expression is parenthesized, so the structure is preserved exactly;
 * only the outermost pair is dropped from the final answer.
 */
export function postfixToInfix(tokens: Token[]): AlgorithmResult {
  const rec = new StepRecorder();

  for (const token of tokens) {
    const current = token.value;
    if (token.type === 'operand') {
      rec.run(current, 'pushOperand', () => {
        rec.push('primary', current);
        return { token: current };
      });
    } else {
      rec.run(current, 'buildFromPostfix', () => {
        const right = rec.pop('primary'); // right operand is on top
        const left = rec.pop('primary');
        const result = `(${left} ${current} ${right})`;
        rec.push('primary', result);
        return { token: current, left, right, result };
      });
    }
  }

  let result = '';
  rec.run('', 'finishInfix', () => {
    const top = rec.pop('primary');
    result = stripOuterParentheses(top);
    rec.setOutput([result]);
    return { result };
  });

  return { result, steps: rec.steps };
}

/** Operands never contain parentheses, so a leading "(" is always the outer pair. */
export function stripOuterParentheses(expression: string): string {
  return expression.startsWith('(') ? expression.slice(1, -1) : expression;
}
