'use client';

import { useSyncExternalStore } from 'react';

const KEY = 'dk-favorites', NONE: string[] = [];
let list: string[] | null = null;
const listeners = new Set<() => void>();
const read = () => {
  if (list) return list;
  try { const v: unknown = JSON.parse(localStorage.getItem(KEY) ?? '[]'); list = Array.isArray(v) ? v.filter((x) => typeof x === 'string') : []; } catch { list = []; }
  return list;
};
const subscribe = (f: () => void) => { listeners.add(f); return () => { listeners.delete(f); }; };

export const useFavorite = (slug: string) => useSyncExternalStore(subscribe, read, () => NONE).includes(slug);
export function toggleFavorite(slug: string) {
  const v = read();
  list = v.includes(slug) ? v.filter((x) => x !== slug) : [...v, slug];
  try { localStorage.setItem(KEY, JSON.stringify(list)); } catch { /* kept for this visit only */ }
  listeners.forEach((f) => f());
}
