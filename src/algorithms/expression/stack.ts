/** A minimal generic stack (LIFO). The top of the stack is the END of the array. */
export class Stack<T> {
  private readonly items: T[] = [];

  push(item: T): void {
    this.items.push(item);
  }

  /** Removes and returns the top item. Throws on an empty stack (stack underflow). */
  pop(): T {
    if (this.items.length === 0) {
      throw new Error('Stack underflow');
    }
    return this.items.pop() as T;
  }

  peek(): T | undefined {
    return this.items[this.items.length - 1];
  }

  isEmpty(): boolean {
    return this.items.length === 0;
  }

  get size(): number {
    return this.items.length;
  }

  /** Copy of the contents, ordered from bottom to top. */
  toArray(): T[] {
    return [...this.items];
  }
}
