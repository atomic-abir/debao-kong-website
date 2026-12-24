'use client';

import { useSyncExternalStore } from 'react';
import type { Track } from './content';
import { track as event } from './events';

export type Repeat = 'off' | 'all' | 'one';
type State = {
  tracks: Track[]; queue: string[]; slug: string | null; playing: boolean; time: number; length: number;
  volume: number; shuffle: boolean; repeat: Repeat; view: 'bar' | 'min' | 'full'; panel: 'lyrics' | 'queue'; failed: number;
};

/* The audio element lives outside React, so pages and languages can change without interrupting the song. */
let state: State = { tracks: [], queue: [], slug: null, playing: false, time: 0, length: 0, volume: 70, shuffle: false, repeat: 'off', view: 'bar', panel: 'lyrics', failed: 0 };
const listeners = new Set<() => void>();
const set = (p: Partial<State>) => { state = { ...state, ...p }; listeners.forEach((f) => f()); };
const subscribe = (f: () => void) => { listeners.add(f); return () => { listeners.delete(f); }; };
const initial = state;

/** Select one plain value at a time, so a component updates only when that value changes. */
export function usePlayer<T extends string | number | boolean | null | object>(select: (s: State) => T): T {
  return useSyncExternalStore(subscribe, () => select(state), () => select(initial));
}

let audio: HTMLAudioElement | null = null, wanted: number | null = null, saved = 0;
const KEY = 'dk-player';
const find = (slug: string | null) => state.tracks.find((t) => t.slug === slug);
export const currentTrack = () => find(state.slug);

function save() {
  try { localStorage.setItem(KEY, JSON.stringify({ slug: state.slug, time: Math.round(state.time), volume: state.volume, shuffle: state.shuffle, repeat: state.repeat, view: state.view === 'min' ? 'min' : 'bar' })); } catch { /* storage blocked */ }
}

function element() {
  if (audio) return audio;
  const a = audio = new Audio();
  a.preload = 'none';
  a.volume = state.volume / 100;
  a.addEventListener('loadedmetadata', () => {
    if (wanted !== null) { a.currentTime = wanted; wanted = null; }
    if (Number.isFinite(a.duration)) set({ length: a.duration });
  });
  a.addEventListener('timeupdate', () => {
    if (wanted !== null) return;
    set({ time: a.currentTime });
    if (Date.now() - saved > 4000) { saved = Date.now(); save(); }
  });
  a.addEventListener('play', () => { set({ playing: true }); window.dispatchEvent(new Event('dk:song-play')); });
  a.addEventListener('pause', () => { set({ playing: false }); save(); });
  a.addEventListener('ended', () => { if (state.repeat === 'one') { a.currentTime = 0; void a.play(); } else step(1, true); });
  a.addEventListener('error', () => { if (a.getAttribute('src')) set({ playing: false, failed: Date.now() }); });
  const ms = navigator.mediaSession;
  if (ms) {
    ms.setActionHandler('play', () => play());
    ms.setActionHandler('pause', pause);
    ms.setActionHandler('previoustrack', () => step(-1));
    ms.setActionHandler('nexttrack', () => step(1));
    try { ms.setActionHandler('seekto', (d) => { if (d.seekTime !== undefined) seek(d.seekTime); }); } catch { /* not supported */ }
  }
  return a;
}

function load(slug: string, time = 0) {
  const t = find(slug);
  if (!t) return;
  const a = element(), url = new URL(t.src, location.href).href;
  if (a.src !== url) { a.src = t.src; wanted = time || null; } else if (a.readyState) a.currentTime = time; else wanted = time;
  set({ slug, time, length: t.length });
  if (navigator.mediaSession) navigator.mediaSession.metadata = new MediaMetadata({ title: t.title, artist: 'Debao Kong', artwork: t.cover ? [{ src: t.cover.src, sizes: `${t.cover.w}x${t.cover.h}` }] : [] });
}

export function play(slug?: string, queue?: string[]) {
  const next = slug ?? state.slug;
  if (!next || !find(next)) return;
  if (queue) set({ queue: queue.filter((s) => find(s)) });
  else if (!state.queue.includes(next)) set({ queue: state.tracks.map((t) => t.slug) });
  if (next !== state.slug || !element().src) load(next, next === state.slug ? state.time : 0);
  if (state.view === 'min' && slug) set({ view: 'bar' });
  element().play().then(() => event('song_play', { song: next }), (e: unknown) => {
    if (!(e instanceof DOMException && e.name === 'AbortError')) set({ playing: false });
  });
}
export function pause() { audio?.pause(); save(); }
export function toggle(slug?: string, queue?: string[]) {
  if (state.playing && (!slug || slug === state.slug)) pause(); else play(slug, queue);
}

export function step(dir: 1 | -1, ended = false) {
  const q = state.queue.length ? state.queue : state.tracks.map((t) => t.slug), i = q.indexOf(state.slug ?? '');
  if (dir === -1 && (state.time > 3 || i <= 0)) return seek(0);
  let n = i + dir;
  if (state.shuffle && q.length > 1) { do n = Math.floor(Math.random() * q.length); while (n === i); }
  if (n >= q.length) {
    if (ended && state.repeat === 'off') { seek(0); return pause(); }
    n = 0;
  }
  const resume = state.playing || ended, slug = q[n];
  if (!slug) return;
  if (slug === state.slug) { seek(0); if (ended) play(); return; }
  load(slug);
  if (resume) play();
}

export function seek(s: number) {
  const a = element();
  set({ time: s });
  if (a.readyState) a.currentTime = s; else wanted = s;
}
export function setVolume(v: number) { set({ volume: v }); if (audio) audio.volume = v / 100; save(); }
export function toggleShuffle() { set({ shuffle: !state.shuffle }); save(); }
export function cycleRepeat() { set({ repeat: state.repeat === 'off' ? 'all' : state.repeat === 'all' ? 'one' : 'off' }); save(); }
export function setView(view: State['view'], panel?: State['panel']) { set({ view, ...(panel ? { panel } : {}) }); document.documentElement.dataset.player = view; save(); }
export const setPanel = (panel: State['panel']) => set({ panel });

let restored = false;
/** Called by the layout with the published songs. Restores the last song, paused. Nothing ever starts by itself. */
export function setTracks(tracks: Track[]) {
  set({ tracks });
  if (!restored) {
    restored = true;
    let s: Partial<State> = {};
    try { s = JSON.parse(localStorage.getItem(KEY) ?? '{}') as Partial<State>; } catch { /* storage blocked */ }
    const known = tracks.find((t) => t.slug === s.slug), t = known ?? tracks[0];
    set({
      slug: t?.slug ?? null, length: t?.length ?? 0, time: known && typeof s.time === 'number' ? s.time : 0, queue: tracks.map((x) => x.slug),
      volume: typeof s.volume === 'number' ? Math.max(0, Math.min(100, s.volume)) : 70, shuffle: s.shuffle === true, repeat: s.repeat === 'all' || s.repeat === 'one' ? s.repeat : 'off', view: s.view === 'min' ? 'min' : 'bar',
    });
    document.documentElement.dataset.player = state.view;
    window.addEventListener('pagehide', () => { if (audio && wanted === null) set({ time: audio.currentTime }); save(); });
  } else if (!find(state.slug)) set({ slug: tracks[0]?.slug ?? null });
}
