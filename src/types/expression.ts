/** The three supported expression notations. */
export type Notation = 'infix' | 'prefix' | 'postfix';

/** The four conversion algorithms that are implemented. */
export type AlgorithmId =
  | 'infixToPostfix'
  | 'infixToPrefix'
  | 'postfixToInfix'
  | 'prefixToInfix';

export type TokenType = 'operand' | 'operator' | 'leftParen' | 'rightParen';

export interface Token {
  type: TokenType;
  /** The exact text of the token, e.g. "A", "12.5", "value", "+" or "(". */
  value: string;
  /** Zero-based character position in the original input string. */
  position: number;
}

export type ExpressionErrorCode =
  | 'EMPTY_EXPRESSION'
  | 'UNSUPPORTED_CHARACTER'
  | 'INVALID_OPERAND'
  | 'UNARY_OPERATOR'
  | 'CONSECUTIVE_OPERATORS'
  | 'INVALID_OPERATOR_POSITION'
  | 'MISSING_OPERAND'
  | 'MISSING_OPERATOR'
  | 'UNBALANCED_PARENTHESES'
  | 'EMPTY_PARENTHESES'
  | 'PARENTHESES_NOT_ALLOWED'
  | 'UNSUPPORTED_CONVERSION';

export interface ExpressionError {
  code: ExpressionErrorCode;
  /** Zero-based character position of the problem, when known. */
  position?: number;
  /** The offending token or character, when known. */
  token?: string;
}

export type Result<T> = { ok: true; value: T } | { ok: false; error: ExpressionError };

/**
 * Every kind of atomic step an algorithm can record.
 * The UI maps each one to a translated title and explanation.
 */
export type StepOperation =
  // Infix -> Postfix (Shunting Yard)
  | 'outputOperand'
  | 'pushOperator'
  | 'popHigherPrecedence'
  | 'popEqualPrecedence'
  | 'pushLeftParen'
  | 'popUntilParen'
  | 'discardParen'
  | 'popRemaining'
  // Infix -> Prefix (operator stack + operand stack)
  | 'pushOperand'
  | 'reduceHigherPrecedence'
  | 'reduceEqualPrecedence'
  | 'reduceUntilParen'
  | 'reduceRemaining'
  // Postfix -> Infix / Prefix -> Infix
  | 'buildFromPostfix'
  | 'buildFromPrefix'
  // Last step of every algorithm
  | 'finish'
  | 'finishInfix';

/** Which of the (up to two) stacks an action touched. */
export type StackName = 'primary' | 'secondary';

export interface StepAction {
  type: 'push' | 'pop';
  stack: StackName;
  value: string;
}

/** One recorded, atomic step of an algorithm run. Stacks are listed bottom -> top. */
export interface ConversionStep {
  stepNumber: number;
  /** The token being processed ("" when the input is exhausted). */
  currentToken: string;
  stackBefore: string[];
  stackAfter: string[];
  /** Operand stack, used only by Infix -> Prefix. */
  secondaryBefore: string[];
  secondaryAfter: string[];
  outputBefore: string[];
  outputAfter: string[];
  /** Every push / pop performed during this step, in order. */
  actions: StepAction[];
  operation: StepOperation;
  /** Values substituted into the translated explanation text. */
  params: Record<string, string>;
}

export interface AlgorithmResult {
  result: string;
  steps: ConversionStep[];
}

export interface ConversionData extends AlgorithmResult {
  algorithm: AlgorithmId;
  tokens: Token[];
}

export type ConversionOutcome = Result<ConversionData>;
