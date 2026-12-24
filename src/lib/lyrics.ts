export type Line = { at: number | null; text: string; gap: boolean };
const STAMP = /^\s*\[(\d{1,3}):(\d{1,2}(?:\.\d{1,3})?)\]\s*/;

/** One line per row, an empty row starts a new verse. "[0:12.5] words" ties a line to a moment in the song. */
export function parseLyrics(text: string): Line[] {
  const out: Line[] = [];
  let gap = false;
  for (const raw of text.replace(/\r/g, '').split('\n')) {
    const m = raw.match(STAMP), words = raw.replace(STAMP, '').trim();
    if (!words) { gap = out.length > 0; continue; }
    out.push({ at: m ? Number(m[1]) * 60 + Number(m[2]) : null, text: words, gap });
    gap = false;
  }
  return out;
}

/** Translations without times follow the original line by line when both have the same number of lines. */
export function withTimes(lines: Line[], original: Line[]): Line[] {
  if (lines.some((l) => l.at !== null) || lines.length !== original.length) return lines;
  return lines.map((l, i) => ({ ...l, at: original[i]!.at }));
}

export function currentLine(lines: Line[], time: number): number {
  let n = -1;
  lines.forEach((l, i) => { if (l.at !== null && l.at <= time + 0.15) n = i; });
  return n;
}
