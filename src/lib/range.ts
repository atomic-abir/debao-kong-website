import type { Range } from './storage-core';

/** Reads a Range header. null: no usable range, send the whole file. 'bad': the range lies outside the file. */
export function parseRange(header: string | null, size: number): Range | 'bad' | null {
  const m = header?.match(/^bytes=(\d*)-(\d*)$/);
  if (!m || (!m[1] && !m[2])) return null;
  if (!m[1]) {
    const n = Math.min(Number(m[2]), size);
    return n > 0 ? { start: size - n, end: size - 1 } : 'bad';
  }
  const start = Number(m[1]), end = m[2] ? Math.min(Number(m[2]), size - 1) : size - 1;
  return start >= size || end < start ? 'bad' : { start, end };
}
