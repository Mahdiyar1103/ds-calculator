export interface OperatorInfo {
  precedence: number;
  rightAssociative: boolean;
}

/** Supported binary operators. A higher precedence number binds tighter. */
export const OPERATORS: Readonly<Record<string, OperatorInfo>> = {
  '^': { precedence: 3, rightAssociative: true },
  '*': { precedence: 2, rightAssociative: false },
  '/': { precedence: 2, rightAssociative: false },
  '%': { precedence: 2, rightAssociative: false },
  '+': { precedence: 1, rightAssociative: false },
  '-': { precedence: 1, rightAssociative: false },
};

export function isOperatorSymbol(symbol: string): boolean {
  return Object.prototype.hasOwnProperty.call(OPERATORS, symbol);
}

/**
 * Decides whether the operator on top of the stack must be output/reduced
 * before the incoming operator is pushed.
 *
 *  - 'higher': the stack operator binds tighter, so it goes first.
 *  - 'equal' : same precedence and the incoming operator is left-associative,
 *              so the earlier (stack) operator goes first.
 *  - null    : leave it on the stack and push the incoming operator.
 *
 * For a right-associative operator such as ^ with equal precedence we do NOT pop,
 * which makes A ^ B ^ C group as A ^ (B ^ C).
 */
export function popReason(stackOp: string, incomingOp: string): 'higher' | 'equal' | null {
  const top = OPERATORS[stackOp];
  const incoming = OPERATORS[incomingOp];
  if (!top || !incoming) return null; // e.g. "(" is never popped by an operator
  if (top.precedence > incoming.precedence) return 'higher';
  if (top.precedence === incoming.precedence && !incoming.rightAssociative) return 'equal';
  return null;
}
