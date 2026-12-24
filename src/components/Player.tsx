'use client';

import Link from 'next/link';
import { useEffect, useRef, useState } from 'react';
import type { Track } from '@/lib/content';
import { clock } from '@/lib/i18n';
import { cycleRepeat, play, setPanel, setTracks, setView, step, toggle, toggleShuffle, usePlayer } from '@/lib/player';
import type { Lyrics } from '@/lib/types';
import { Favorite, Seek, ShareButton, Volume } from './Controls';
import { Icon, type IconName } from './Icon';
import { useLang } from './Lang';
import { LyricsTabs } from './Lyrics';
import { Pic } from './Pic';
import { TabList, useTabIds } from './Tabs';

function Transport() {
  const { t } = useLang(), playing = usePlayer((s) => s.playing), shuffle = usePlayer((s) => s.shuffle), repeat = usePlayer((s) => s.repeat);
  const b = (n: IconName, label: string, f: () => void, extra: Record<string, unknown> = {}) => <button type="button" className="ib" aria-label={label} onClick={f} {...extra}><Icon n={n} /></button>;
  return (
    <div className="p-ctl">
      {b('shuffle', t.shuffle, toggleShuffle, { 'aria-pressed': shuffle, 'data-a': 'shuffle' })}
      {b('skip-back', t.prev, () => step(-1), { 'data-a': 'prev' })}
      {b(playing ? 'pause' : 'play', playing ? t.pause : t.play, () => toggle(), { className: 'ib pp', 'data-a': 'play' })}
      {b('skip-forward', t.next, () => step(1), { 'data-a': 'next' })}
      {b('repeat', repeat === 'off' ? t.repeatOff : repeat === 'all' ? t.repeatAll : t.repeatOne, cycleRepeat, { 'data-mode': repeat, 'data-a': 'repeat' })}
    </div>
  );
}

function PlayerLyrics({ slug }: { slug: string }) {
  const [words, setWords] = useState<{ slug: string; lyrics: Lyrics } | null>(null);
  useEffect(() => {
    const stop = new AbortController();
    fetch(`/api/lyrics/${slug}`, { signal: stop.signal }).then((r) => (r.ok ? r.json() as Promise<Lyrics> : null)).then((x) => { if (x) setWords({ slug, lyrics: x }); }, () => {});
    return () => stop.abort();
  }, [slug]);
  return words?.slug === slug ? <LyricsTabs lyrics={words.lyrics} slug={slug} where="player" /> : null;
}

function Full({ track, tracks, onClose }: { track: Track; tracks: Track[]; onClose: () => void }) {
  const { t } = useLang(), ids = useTabIds(), first = useRef<HTMLButtonElement>(null);
  const queue = usePlayer((s) => s.queue), wanted = usePlayer((s) => s.panel), panel = track.hasLyrics ? wanted : 'queue';
  const list = queue.map((s) => tracks.find((x) => x.slug === s)).filter((x) => x !== undefined);
  useEffect(() => {
    const page = document.getElementById('page');
    page?.setAttribute('inert', '');
    first.current?.focus({ preventScroll: true });
    const esc = (e: KeyboardEvent) => { if (e.key === 'Escape' && !document.querySelector('dialog[open]')) onClose(); };
    document.addEventListener('keydown', esc);
    return () => { page?.removeAttribute('inert'); document.removeEventListener('keydown', esc); };
  }, [onClose]);
  return (
    <div className="pfull" role="dialog" aria-modal="true" aria-label={t.player}>
      <div className="pf-top"><button ref={first} type="button" className="ib" aria-label={t.collapse} onClick={onClose}><Icon n="caret-down" /></button><span>{t.nowPlaying}</span><ShareButton target={{ title: track.title, by: 'Debao Kong', path: track.href, cover: track.cover }} /></div>
      <div className="pf-art">{track.cover && <Pic img={track.cover} alt={track.coverAlt} sizes="(max-width:1000px) 100vw, 52vw" />}</div>
      <div className="pf-main">
        <div className="pf-id"><div><h2><Link href={track.href} onClick={onClose}>{track.title}</Link></h2><p>{track.alt && <span className="zh" lang="zh-CN">{track.alt}</span>} Debao Kong</p></div><Favorite slug={track.slug} name={track.title} /></div>
        <div className="p-seek"><Seek slug={track.slug} length={track.length} bare /></div>
        <Transport />
        <Volume />
      </div>
      <div className="pf-more">
        <TabList className="pf-tabs" label={t.queue} ids={ids} value={panel} onChange={setPanel} tabs={track.hasLyrics ? [{ key: 'lyrics', label: t.lyrics }, { key: 'queue', label: t.queue }] : [{ key: 'queue', label: t.queue }]} />
        {panel === 'lyrics'
          ? <div className="pf-ly" role="tabpanel" id={ids.panel('lyrics')} aria-labelledby={ids.tab('lyrics')}><PlayerLyrics slug={track.slug} /></div>
          : <div className="pf-queue" role="tabpanel" id={ids.panel('queue')} aria-labelledby={ids.tab('queue')}><ol>
            {list.map((x) => <li key={x.slug} aria-current={x.slug === track.slug ? 'true' : undefined}><button type="button" onClick={() => play(x.slug, queue)}>{x.cover && <Pic img={x.cover} alt="" sizes="48px" />}<span><b>{x.title}</b><em>Debao Kong</em></span><span className="t">{clock(x.length)}</span></button></li>)}
          </ol></div>}
      </div>
    </div>
  );
}

const collapse = () => setView('bar');

export function Player({ tracks }: { tracks: Track[] }) {
  const { t } = useLang(), view = usePlayer((s) => s.view), slug = usePlayer((s) => s.slug), playing = usePlayer((s) => s.playing), failed = usePlayer((s) => s.failed);
  const progress = usePlayer((s) => (s.length ? Math.round((s.time / s.length) * 1000) / 10 : 0));
  const [seen, setSeen] = useState(0);
  const expand = useRef<HTMLButtonElement>(null), wasFull = useRef(false);
  useEffect(() => setTracks(tracks), [tracks]);
  useEffect(() => { if (view === 'full') wasFull.current = true; else if (wasFull.current) { wasFull.current = false; expand.current?.focus({ preventScroll: true }); } }, [view]);
  useEffect(() => { if (!failed) return; const id = setTimeout(() => setSeen(failed), 6000); return () => clearTimeout(id); }, [failed]);

  const track = tracks.find((x) => x.slug === slug) ?? tracks[0];
  if (!track) return null;
  return (
    <section className="player" aria-label={t.player} data-state={view} style={{ '--p': `${progress}%` } as React.CSSProperties}>
      <div className="pbar">
        <button type="button" className="p-id" aria-label={`${t.expand}: ${track.title}`} onClick={() => setView('full')}>{track.cover && <Pic img={track.cover} alt="" sizes="76px" eager />}<span><b>{track.title}</b><em>Debao Kong</em></span></button>
        <Transport />
        <div className="p-seek"><Seek slug={track.slug} length={track.length} bare /></div>
        <div className="p-side"><Volume />
          <button type="button" className="ib" data-a="queue" aria-label={t.queue} onClick={() => setView('full', 'queue')}><Icon n="queue" /></button>
          <button ref={expand} type="button" className="ib" data-a="expand" aria-label={t.expand} onClick={() => setView('full')}><Icon n="caret-up" /></button>
          <button type="button" className="ib" data-a="min" aria-label={t.minimize} onClick={() => setView('min')}><Icon n="minus" /></button></div>
      </div>
      <button type="button" className="pmin" data-a="restore" aria-label={`${t.openPlayer}: ${track.title}`} onClick={() => setView('bar')}>{track.cover && <Pic img={track.cover} alt="" sizes="52px" />}<b>{track.title}</b><span className="st"><Icon n={playing ? 'pause' : 'play'} /></span></button>
      {view === 'full' && <Full track={track} tracks={tracks} onClose={collapse} />}
      <p className={`toast${failed && failed !== seen ? ' on' : ''}`} role="status">{failed && failed !== seen ? t.audioError : ''}</p>
    </section>
  );
}
