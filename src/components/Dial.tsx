'use client';

import { useEffect, useRef, useState } from 'react';
import { Pic, type PicSource } from './Pic';

export type DialScene = { place: string; word: string; lang: string; focusX: number; image: PicSource | null; alt: string };

/** One place at a time from the music video, with "thank you" in its language. People stay on the right, words on the left. */
export function Dial({ scenes, label, children }: { scenes: DialScene[]; label: string; children: React.ReactNode }) {
  const [k, setK] = useState(0), [seen, setSeen] = useState<number[]>([0, 1]);
  const box = useRef<HTMLDivElement>(null), word = useRef<HTMLParagraphElement>(null), tabs = useRef<HTMLDivElement>(null);
  const cur = scenes[k]!;

  const go = (n: number, focus = false) => {
    const i = (n + scenes.length) % scenes.length;
    setK(i);
    setSeen((s) => [...new Set([...s, i, (i + 1) % scenes.length])]);
    const list = tabs.current, tab = list?.children[i] as HTMLElement | undefined;
    if (list && tab) { list.scrollLeft = tab.offsetLeft - list.clientWidth / 2 + tab.offsetWidth / 2; if (focus) tab.focus({ preventScroll: true }); }
  };

  useEffect(() => {
    const el = box.current, w = word.current;
    if (!el || !w) return;
    const fit = () => {
      const width = el.clientWidth, height = el.clientHeight, over = (height * 16) / 9 - width, wide = width > 1000;
      el.querySelectorAll<HTMLElement>('img').forEach((im) => {
        const x = Number(im.parentElement?.dataset.x ?? 50) / 100;
        im.style.objectPosition = over > 0 ? `${Math.max(0, Math.min(100, ((x * height * 16) / 9 - width * (wide ? 0.72 : 0.5)) / over * 100))}% 50%` : '';
      });
      const s = w.firstElementChild as HTMLElement | null, max = width * (wide ? 0.46 : 0.88);
      w.style.fontSize = '';
      const n = s?.offsetWidth ?? 0;
      if (n > max) w.style.fontSize = `${(parseFloat(getComputedStyle(w).fontSize) * max) / n}px`;
    };
    fit();
    const ro = new ResizeObserver(fit);
    ro.observe(el);
    let live = true;
    void document.fonts.ready.then(() => { if (live) fit(); });
    document.fonts.addEventListener('loadingdone', fit);
    return () => { live = false; ro.disconnect(); document.fonts.removeEventListener('loadingdone', fit); };
  }, [k, seen]);

  return (
    <section className="dial" aria-labelledby="st-h">
      <div className="d-imgs" ref={box}>{scenes.map((s, i) => <span key={i} data-x={s.focusX} className={i === k ? 'on' : undefined}>{seen.includes(i) && s.image && <Pic img={s.image} alt={i === k ? s.alt : ''} sizes="100vw" />}</span>)}</div>
      {children}
      <p className="d-word" aria-live="polite" ref={word}><span key={k} lang={cur.lang}>{cur.word}</span></p>
      <div className="d-tabs" role="tablist" aria-label={label} ref={tabs} onKeyDown={(e) => { if (e.key === 'ArrowRight') go(k + 1, true); if (e.key === 'ArrowLeft') go(k - 1, true); }}>
        {scenes.map((s, i) => <button key={i} type="button" role="tab" aria-selected={i === k} tabIndex={i === k ? 0 : -1} onClick={() => go(i)}>{s.place}</button>)}
      </div>
    </section>
  );
}
