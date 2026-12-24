'use client';

import { useId } from 'react';

export type Tab<K extends string> = { key: K; label: string; lang?: string };

/** An accessible tab list. Arrow keys move between tabs. Panels take their ids from `ids`. */
export function useTabIds() {
  const base = useId();
  return { tab: (k: string) => `${base}-t-${k}`, panel: (k: string) => `${base}-p-${k}` };
}
export function TabList<K extends string>({ tabs, value, onChange, label, className, ids }: { tabs: Tab<K>[]; value: K; onChange: (k: K) => void; label: string; className: string; ids: ReturnType<typeof useTabIds> }) {
  const key = (e: React.KeyboardEvent<HTMLDivElement>) => {
    const d = ({ ArrowRight: 1, ArrowDown: 1, ArrowLeft: -1, ArrowUp: -1 } as Record<string, number>)[e.key];
    if (!d) return;
    e.preventDefault();
    const n = tabs[(tabs.findIndex((x) => x.key === value) + d + tabs.length) % tabs.length]!;
    onChange(n.key);
    document.getElementById(ids.tab(n.key))?.focus({ preventScroll: true });
  };
  return (
    <div className={className} role="tablist" aria-label={label} onKeyDown={key}>
      {tabs.map((x) => <button key={x.key} type="button" role="tab" id={ids.tab(x.key)} aria-controls={ids.panel(x.key)} aria-selected={x.key === value} tabIndex={x.key === value ? 0 : -1} lang={x.lang} onClick={() => onChange(x.key)}>{x.label}</button>)}
    </div>
  );
}
