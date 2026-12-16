import type { AlgorithmResult, Token } from '../../types/expression';
import { stripOuterParentheses } from './postfixToInfix';
import { StepRecorder } from './stepRecorder';

/**
 * Prefix -> Infix, scanning RIGHT to LEFT with one stack of sub-expressions.
 *  - operand  -> push
 *  - operator -> pop the LEFT operand first, then the RIGHT operand,
 *                push the parenthesized "(left op right)"
 * (Scanning from the right means the left operand is the most recent push.)
 */
export function prefixToInfix(tokens: Token[]): AlgorithmResult {
  const rec = new StepRecorder();

  for (let i = tokens.length - 1; i >= 0; i -= 1) {
    const token = tokens[i] as Token;
    const current = token.value;
    if (token.type === 'operand') {
      rec.run(current, 'pushOperand', () => {
        rec.push('primary', current);
        return { token: current };
      });
    } else {
      rec.run(current, 'buildFromPrefix', () => {
        const left = rec.pop('primary'); // left operand is on top
        const right = rec.pop('primary');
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
