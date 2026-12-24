'use client';

import { useCallback, useEffect, useRef, useState } from 'react';
import { track } from '@/lib/events';
import { clock } from '@/lib/i18n';
import { pause as pauseSong } from '@/lib/player';
import { Icon } from './Icon';
import { useLang } from './Lang';
import { Pic, type PicSource } from './Pic';

type YtPlayer = { playVideo(): void; pauseVideo(): void; seekTo(s: number, ahead: boolean): void; destroy(): void };
type YtApi = { Player: new (el: HTMLElement, o: object) => YtPlayer };
type YtWindow = Window & { YT?: YtApi; onYouTubeIframeAPIReady?: () => void };

let api: Promise<YtApi> | null = null;
/** YouTube is contacted only after someone presses play. */
function youtube() {
  return api ??= new Promise<YtApi>((ok, no) => {
    const w = window as YtWindow, s = document.createElement('script'), slow = setTimeout(() => fail(), 9000);
    const fail = () => { clearTimeout(slow); api = null; no(new Error('YouTube is out of reach')); };
    w.onYouTubeIframeAPIReady = () => { clearTimeout(slow); if (w.YT) ok(w.YT); else fail(); };
    s.src = 'https://www.youtube.com/iframe_api';
    s.onerror = fail;
    document.head.append(s);
  });
}

/** Plays a film on this page, from any button: optionally from a given second. */
export const playFilm = (at?: number) => window.dispatchEvent(new CustomEvent('dk:film', { detail: at }));

export type FilmSource = { slug: string; title: string; youtubeId: string; file: { src: string; mime: string } | null; poster: PicSource | null; posterAlt: string; length: number | null };

export function Film({ film, local, eager }: { film: FilmSource; local: boolean; eager?: boolean }) {
  const { t } = useLang();
  const [own, setOwn] = useState(local && Boolean(film.file)), [begun, setBegun] = useState(false), [rolling, setRolling] = useState(false);
  const [time, setTime] = useState(0), [length, setLength] = useState(film.length ?? 0), [muted, setMuted] = useState(false), [broken, setBroken] = useState(false);
  const box = useRef<HTMLDivElement>(null), video = useRef<HTMLVideoElement>(null), mount = useRef<HTMLDivElement>(null), yt = useRef<YtPlayer | null>(null);

  const playFile = useCallback((at?: number) => {
    const v = video.current;
    if (!v) return;
    if (at !== undefined) {
      if (v.readyState) v.currentTime = at; else { v.addEventListener('loadedmetadata', () => { v.currentTime = at; }, { once: true }); v.load(); }
    }
    pauseSong();
    v.play().catch(() => setRolling(false));
  }, []);

  const start = useCallback(async (at?: number) => {
    setBegun(true); setBroken(false);
    if (own) return playFile(at);
    if (yt.current) { if (at !== undefined) yt.current.seekTo(at, true); yt.current.playVideo(); return; }
    pauseSong();
    try {
      const { Player } = await youtube(), el = document.createElement('div');
      mount.current?.replaceChildren(el);
      yt.current = new Player(el, {
        host: 'https://www.youtube-nocookie.com', videoId: film.youtubeId, width: '100%', height: '100%',
        playerVars: { autoplay: 1, playsinline: 1, rel: 0, start: Math.floor(at ?? 0), origin: location.origin },
        events: {
          onReady: (e: { target: YtPlayer }) => e.target.playVideo(),
          onStateChange: (e: { data: number }) => { const on = e.data === 1; setRolling(on); if (on) pauseSong(); },
          onError: () => setBroken(true),
        },
      });
    } catch {
      if (film.file) { setOwn(true); requestAnimationFrame(() => playFile(at)); } else setBroken(true);
    }
  }, [film, own, playFile]);

  useEffect(() => {
    const go = (e: Event) => {
      const at = (e as CustomEvent<number | undefined>).detail;
      track('video_play', { video: film.slug });
      void start(at);
      const top = (box.current?.getBoundingClientRect().top ?? 0) + scrollY - 80;
      if (at !== undefined) window.scrollTo({ top: Math.max(0, top), behavior: matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth' });
    };
    const song = () => { video.current?.pause(); yt.current?.pauseVideo(); };
    window.addEventListener('dk:film', go);
    window.addEventListener('dk:song-play', song);
    return () => { window.removeEventListener('dk:film', go); window.removeEventListener('dk:song-play', song); };
  }, [start, film.slug]);
  useEffect(() => () => { yt.current?.destroy(); yt.current = null; }, []);

  const flip = () => { const v = video.current; if (own && v && begun) { if (v.paused) playFile(); else v.pause(); } else playFilm(); };
  const full = () => {
    if (document.fullscreenElement) void document.exitFullscreen();
    else if (box.current?.requestFullscreen) box.current.requestFullscreen().catch(() => {});
    else (video.current as unknown as { webkitEnterFullscreen?: () => void } | null)?.webkitEnterFullscreen?.();
  };
  const p = length ? Math.min(100, (time / length) * 100) : 0;
  return (
    <div ref={box} className={`video${begun ? ' begun' : ''}${rolling ? ' rolling' : ''}`} data-film={own ? 'file' : 'youtube'}>
      {own && film.file
        ? <video ref={video} preload="none" playsInline width={1280} height={720} aria-label={`${film.title}, ${t.omv}`} muted={muted} onClick={flip}
          onPlay={() => { setRolling(true); pauseSong(); }} onPause={() => setRolling(false)} onEnded={() => setRolling(false)} onTimeUpdate={(e) => setTime(e.currentTarget.currentTime)} onSeeked={(e) => setTime(e.currentTarget.currentTime)}
          onLoadedMetadata={(e) => { if (Number.isFinite(e.currentTarget.duration)) setLength(e.currentTarget.duration); }} onError={() => setBroken(true)}><source src={film.file.src} type={film.file.mime} onError={() => setBroken(true)} /></video>
        : <div className="yt" ref={mount} />}
      {film.poster && <Pic img={film.poster} alt={film.posterAlt} sizes="100vw" className="poster" eager={eager} />}
      <button className="vplay" type="button" aria-label={`${t.playVideo}: ${film.title}`} onClick={() => playFilm()} tabIndex={begun ? -1 : 0}><Icon n="play" /></button>
      {own && <div className="vctl">
        <button className="ib" type="button" aria-label={rolling ? t.pauseVideo : t.playVideo} onClick={flip}><Icon n={rolling ? 'pause' : 'play'} /></button>
        <span className="t f-cur">{clock(time)}</span>
        <input className="f-seek" type="range" min={0} max={Math.max(1, Math.round(length))} value={Math.round(time)} aria-label={t.seekVideo} aria-valuetext={`${clock(time)} / ${clock(length)}`} style={{ '--p': `${p}%` } as React.CSSProperties} onChange={(e) => { const s = Number(e.target.value); setTime(s); if (video.current) video.current.currentTime = s; }} />
        <span className="t">{clock(length)}</span>
        <button className={`ib${muted ? ' off' : ''}`} type="button" aria-label={t.mute} aria-pressed={muted} onClick={() => setMuted(!muted)}><Icon n="speaker-high" /></button>
        <button className="ib" type="button" aria-label={t.full} onClick={full}><Icon n="corners-out" /></button>
      </div>}
      {broken && <p className="film-note" role="alert">{t.error} {film.youtubeId && <a className="lnk" href={`https://www.youtube.com/watch?v=${film.youtubeId}`} target="_blank" rel="noopener noreferrer">{t.ytw}</a>}</p>}
    </div>
  );
}

export function FilmButton({ at, className = 'btn', label, children }: { at?: number; className?: string; label?: string; children: React.ReactNode }) {
  return <button className={className} type="button" aria-label={label} onClick={() => playFilm(at)}>{children}</button>;
}
