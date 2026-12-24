'use client';

import { useSyncExternalStore } from 'react';
import { clock } from '@/lib/i18n';
import { toggleFavorite, useFavorite } from '@/lib/favorites';
import { play, seek, setVolume, toggle, usePlayer } from '@/lib/player';
import { Icon } from './Icon';
import { useLang } from './Lang';
import { openShare, type ShareTarget } from './Share';

const pct = (v: number) => ({ '--p': `${v}%` }) as React.CSSProperties;

export function PlayButton({ slug, queue, className = 'play', name }: { slug: string; queue?: string[]; className?: string; name: string }) {
  const { t } = useLang(), on = usePlayer((s) => s.playing && (queue ? queue.includes(s.slug ?? '') : s.slug === slug));
  return (
    <button className={className} type="button" data-a="play" aria-label={`${on ? t.pause : t.play}: ${name}`}
      onClick={() => { if (on) toggle(); else play(slug, queue); }}><Icon n={on ? 'pause' : 'play'} /></button>
  );
}

export function ListenButton({ slug }: { slug: string }) {
  const { t } = useLang(), on = usePlayer((s) => s.playing && s.slug === slug);
  return <button className="btn" type="button" data-a="listen" onClick={() => toggle(slug)}><Icon n={on ? 'pause' : 'play'} />{on ? t.pause : t.listen}</button>;
}

/** The seek bar of one song. It moves only while that song is the current one. */
export function Seek({ slug, length, bare }: { slug: string; length: number; bare?: boolean }) {
  const { t } = useLang(), mine = usePlayer((s) => s.slug === slug);
  const time = usePlayer((s) => (s.slug === slug ? s.time : 0)), len = usePlayer((s) => (s.slug === slug && s.length ? s.length : length));
  const v = len ? Math.min(100, (time / len) * 100) : 0;
  const range = <input className="seek" type="range" min={0} max={Math.max(1, Math.round(len))} step={1} value={Math.min(Math.round(time), Math.round(len))} style={pct(v)} aria-label={t.seek} aria-valuetext={`${clock(time)} / ${clock(len)}`} onChange={(e) => { const s = Number(e.target.value); if (mine) seek(s); else { play(slug); seek(s); } }} />;
  if (bare) return <><span className="t cur">{clock(time)}</span>{range}<span className="t dur">{clock(len)}</span></>;
  return <div className="deck-seek">{range}<div><span className="t cur">{clock(time)}</span><span className="t">{clock(len)}</span></div></div>;
}

export function Volume() {
  const { t } = useLang(), v = usePlayer((s) => s.volume);
  return <label className="vol"><Icon n="speaker-high" /><input className="volr" type="range" min={0} max={100} value={v} style={pct(v)} aria-label={t.volume} onChange={(e) => setVolume(Number(e.target.value))} /></label>;
}

export function Favorite({ slug, name }: { slug: string; name: string }) {
  const { t } = useLang(), on = useFavorite(slug);
  return <button className="ib tog" type="button" data-a="fav" aria-pressed={on} aria-label={`${t.favorite}: ${name}`} onClick={() => toggleFavorite(slug)}><Icon n="heart" /></button>;
}

export function ShareButton({ target, wide }: { target: ShareTarget; wide?: boolean }) {
  const { t } = useLang();
  return wide
    ? <button className="btn quiet" type="button" onClick={() => openShare(target)}><Icon n="share-network" />{t.share}</button>
    : <button className="ib" type="button" data-a="share" aria-label={`${t.share}: ${target.title}`} onClick={() => openShare(target)}><Icon n="share-network" /></button>;
}

const quiet = () => matchMedia('(prefers-reduced-motion: reduce)');
const useQuiet = () => useSyncExternalStore((f) => { const m = quiet(); m.addEventListener('change', f); return () => m.removeEventListener('change', f); }, () => quiet().matches, () => false);

export function BackToTop() {
  const { t } = useLang(), q = useQuiet();
  return <button type="button" data-a="top" onClick={() => window.scrollTo({ top: 0, behavior: q ? 'auto' : 'smooth' })}>{t.top} <Icon n="arrow-up" /></button>;
}

export function StripButtons({ target }: { target: string }) {
  const { t } = useLang(), q = useQuiet();
  const go = (d: number) => { const s = document.getElementById(target); s?.scrollBy({ left: d * s.clientWidth * 0.6, behavior: q ? 'auto' : 'smooth' }); };
  return (
    <div className="st-nav">
      <button className="ib" type="button" aria-label={t.prevFrames} onClick={() => go(-1)}><Icon n="arrow-left" /></button>
      <button className="ib" type="button" aria-label={t.nextFrames} onClick={() => go(1)}><Icon n="arrow-right" /></button>
    </div>
  );
}
