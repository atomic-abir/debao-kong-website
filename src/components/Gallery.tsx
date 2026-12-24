'use client';

import { useRef, useState } from 'react';
import { Icon } from './Icon';
import { useLang } from './Lang';
import { Pic, type PicSource } from './Pic';

export type Shot = { id: number; img: PicSource; alt: string; caption: string; category: string };

function useLightbox(shots: Shot[]) {
  const { t } = useLang(), ref = useRef<HTMLDialogElement>(null), [k, setK] = useState<number | null>(null);
  const cur = k === null ? null : shots[k] ?? null, go = (d: number) => setK((n) => ((n ?? 0) + d + shots.length) % shots.length);
  const view = (
    <dialog ref={ref} className="lightbox" aria-label={cur?.caption || t.photos} onClose={() => setK(null)}
      onClick={(e) => { if (e.target === e.currentTarget) ref.current?.close(); }} onKeyDown={(e) => { if (e.key === 'ArrowRight') go(1); if (e.key === 'ArrowLeft') go(-1); }}>
      {cur && <>
        <Pic key={cur.id} img={cur.img} alt={cur.alt} sizes="100vw" className="lb-img" eager />
        <p>{cur.caption}</p>
        <div className="lb-c">
          {shots.length > 1 && <><button type="button" className="ib" aria-label={t.prevImage} onClick={() => go(-1)}><Icon n="arrow-left" /></button><button type="button" className="ib" aria-label={t.nextImage} onClick={() => go(1)}><Icon n="arrow-right" /></button></>}
          <button type="button" className="ib" aria-label={t.close} onClick={() => ref.current?.close()}><Icon n="x" /></button>
        </div>
      </>}
    </dialog>
  );
  return { view, open: (i: number) => { setK(i); ref.current?.showModal(); } };
}

/** The composed grid on the home page: up to five pictures. */
export function HomeGrid({ shots }: { shots: Shot[] }) {
  const { t } = useLang(), box = useLightbox(shots);
  return (
    <>
      <div className="g-grid">{shots.map((s, i) => <button key={s.id} className={`g${i + 1}`} type="button" aria-label={`${t.openImage}: ${s.alt || s.caption}`} onClick={() => box.open(i)}><Pic img={s.img} alt="" focal sizes={i === 0 ? '(max-width:640px) 100vw, 66vw' : '(max-width:640px) 100vw, 40vw'} /></button>)}</div>
      {box.view}
    </>
  );
}

/** The gallery wall. "All" is a composed wall in blocks of twelve; a filtered set becomes justified rows. */
export function GalleryWall({ shots, categories }: { shots: Shot[]; categories: { key: string; label: string }[] }) {
  const { t } = useLang(), [cat, setCat] = useState('all');
  const shown = cat === 'all' ? shots : shots.filter((s) => s.category === cat), box = useLightbox(shown);
  return (
    <>
      <div className="gal-f" role="group" aria-label={t.filterPhotos}>{[{ key: 'all', label: t.all }, ...categories].map((c) => <button key={c.key} type="button" aria-pressed={c.key === cat} onClick={() => setCat(c.key)}>{c.label}</button>)}</div>
      <div className={`g-wall${cat === 'all' ? '' : ' flt'}`}>
        {shown.map((s, i) => <button key={s.id} className={cat === 'all' ? `p${(i % 12) + 1}` : undefined} type="button" aria-label={`${t.openImage}: ${s.alt || s.caption}`} style={{ '--r': s.img.w / s.img.h } as React.CSSProperties} onClick={() => box.open(i)}>
          <Pic img={s.img} alt="" focal eager={i < 2} sizes={i % 12 === 4 ? '100vw' : '(max-width:640px) 100vw, 60vw'} /></button>)}
      </div>
      {box.view}
    </>
  );
}
