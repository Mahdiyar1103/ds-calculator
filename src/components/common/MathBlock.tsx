import type { ReactNode } from 'react';

/** A block of mathematics. Always left-to-right, even inside the Persian interface. */
export function MathBlock({ children, emphasis = false }: { children: ReactNode; emphasis?: boolean }) {
  return (
    <div
      dir="ltr"
      className={`math overflow-x-auto whitespace-pre-wrap break-words rounded-lg px-3 py-2 text-sm leading-7 ${
        emphasis ? 'bg-indigo-50 text-indigo-900 ring-1 ring-indigo-200' : 'bg-slate-100 text-slate-800'
      }`}
    >
      {children}
    </div>
  );
}

/** Inline mathematics (a single value or expression inside a sentence). */
export function MathInline({ children }: { children: ReactNode }) {
  return (
    <bdi dir="ltr" className="math rounded bg-slate-100 px-1 text-[0.92em]">
      {children}
    </bdi>
  );
}
