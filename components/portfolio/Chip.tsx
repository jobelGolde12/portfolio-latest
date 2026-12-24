import type { ReactNode } from 'react';

/** Small teal tag used for technologies. Render inside a <ul>. */
export function Chip({ children }: { children: ReactNode }) {
  return (
    <li className="rounded-full bg-accent-soft px-3 py-1 font-mono text-[11px] font-medium leading-5 text-accent-signal">
      {children}
    </li>
  );
}
