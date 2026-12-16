import type { ConversionStep, StackName, StepAction, StepOperation } from '../../types/expression';
import { Stack } from './stack';

/**
 * Owns the real stacks and output list used by an algorithm and records a snapshot
 * of them before and after every step. Algorithms perform their work only through
 * this class, so the recorded steps are the actual execution - not an animation.
 */
export class StepRecorder {
  private readonly stacks: Record<StackName, Stack<string>> = {
    primary: new Stack<string>(),
    secondary: new Stack<string>(),
  };
  private output: string[] = [];
  private actions: StepAction[] = [];
  readonly steps: ConversionStep[] = [];

  peek(name: StackName): string | undefined {
    return this.stacks[name].peek();
  }

  isEmpty(name: StackName): boolean {
    return this.stacks[name].isEmpty();
  }

  push(name: StackName, value: string): void {
    this.stacks[name].push(value);
    this.actions.push({ type: 'push', stack: name, value });
  }

  pop(name: StackName): string {
    const value = this.stacks[name].pop();
    this.actions.push({ type: 'pop', stack: name, value });
    return value;
  }

  emit(value: string): void {
    this.output.push(value);
  }

  setOutput(values: string[]): void {
    this.output = [...values];
  }

  getOutput(): string[] {
    return [...this.output];
  }

  /**
   * Executes `body` as ONE step. `body` mutates the stacks/output through this
   * recorder and returns the parameters used in the explanation text.
   */
  run(token: string, operation: StepOperation, body: () => Record<string, string>): void {
    const stackBefore = this.stacks.primary.toArray();
    const secondaryBefore = this.stacks.secondary.toArray();
    const outputBefore = [...this.output];
    this.actions = [];

    const params = body();

    this.steps.push({
      stepNumber: this.steps.length + 1,
      currentToken: token,
      stackBefore,
      stackAfter: this.stacks.primary.toArray(),
      secondaryBefore,
      secondaryAfter: this.stacks.secondary.toArray(),
      outputBefore,
      outputAfter: [...this.output],
      actions: this.actions,
      operation,
      params,
    });
  }
}
