import 'server-only';
import { and, asc, desc, eq } from 'drizzle-orm';
import { createHash } from 'node:crypto';
import { unstable_cache } from 'next/cache';
import { cache } from 'react';
import { db } from './db';
import * as t from './db/schema';
import { href, pick } from './i18n';
import type { Docs, Loc, Locale } from './types';

export const CONTENT_TAG = 'content';

export type Img = { src: string; w: number; h: number; alt: Loc; x: number; y: number; set: boolean };
export type MediaRow = typeof t.media.$inferSelect;
export type Song = Omit<typeof t.songs.$inferSelect, 'lyrics' | 'createdAt' | 'updatedAt'> & { hasLyrics: boolean };
export type Album = Omit<typeof t.albums.$inferSelect, 'createdAt' | 'updatedAt'>;
export type Video = Omit<typeof t.videos.$inferSelect, 'createdAt' | 'updatedAt'>;
export type GalleryItem = Omit<typeof t.gallery.$inferSelect, 'createdAt' | 'updatedAt'>;

const EMPTY: Loc = { en: '', bn: '', zh: '' };
const DEFAULT_DOCS: Docs = {
  home: { heroImageId: null, songId: null, videoId: null, storyTitle1: EMPTY, storyTitle2: EMPTY, storyText: EMPTY, aboutImageId: null, aboutText: EMPTY, aboutNote: EMPTY, kfsImageId: null, gallery: [] },
  about: { heroImageId: null, intro: EMPTY, body: EMPTY, chapters: [], closingImageId: null },
  kungfu: { imageId: null, heading: EMPTY, text: EMPTY, body: EMPTY, rulesImageId: null, rules: [], photos: [] },
  site: { tagline1: EMPTY, tagline2: EMPTY, description: EMPTY, ogImageId: null, socials: [], emailGeneral: '', emailBooking: '', emailPress: '', plausibleDomain: '', gaId: '' },
  legal: { privacy: EMPTY, terms: EMPTY, updated: null },
};

const plain = <T extends { createdAt: Date; updatedAt: Date }>(row: T): Omit<T, 'createdAt' | 'updatedAt'> => {
  const { createdAt, updatedAt, ...rest } = row;
  void createdAt; void updatedAt;
  return rest;
};

async function load() {
  const d = db();
  const [media, albums, songs, videos, gallery, docs] = await Promise.all([
    d.select().from(t.media),
    d.select().from(t.albums).where(eq(t.albums.published, true)).orderBy(asc(t.albums.position), desc(t.albums.id)),
    d.select().from(t.songs).where(eq(t.songs.published, true)).orderBy(asc(t.songs.position), desc(t.songs.id)),
    d.select().from(t.videos).where(eq(t.videos.published, true)).orderBy(asc(t.videos.position), desc(t.videos.id)),
    d.select().from(t.gallery).where(eq(t.gallery.published, true)).orderBy(asc(t.gallery.position), desc(t.gallery.id)),
    d.select().from(t.docs),
  ]);
  const saved = Object.fromEntries(docs.map((x) => [x.key, x.data])) as Partial<Docs>;
  return {
    media: media.map(({ id, key, kind, mime, width, height, duration, alt, focalX, focalY, focalSet }) => ({ id, key, kind, mime, width, height, duration, alt, focalX, focalY, focalSet })),
    albums: albums.map(plain) as Album[],
    songs: songs.map(({ lyrics, ...s }) => ({ ...plain(s), hasLyrics: Boolean(lyrics.original.trim() || lyrics.en.trim() || lyrics.bn.trim() || lyrics.zh.trim() || lyrics.romanized.trim()) })) as Song[],
    videos: videos.map(plain) as Video[],
    gallery: gallery.map(plain) as GalleryItem[],
    docs: Object.fromEntries(Object.entries(DEFAULT_DOCS).map(([k, v]) => [k, { ...v, ...(saved[k as keyof Docs] ?? {}) }])) as unknown as Docs,
  };
}

/* The cache lives on disk between starts, so each database gets its own. */
const STORE = createHash('sha256').update(process.env.DATABASE_URL || process.env.LOCAL_DB_DIR || 'local').digest('hex').slice(0, 16);
const cached = unstable_cache(load, ['content-v1', STORE], { tags: [CONTENT_TAG], revalidate: 3600 });

export const getContent = cache(async () => {
  const c = await cached();
  const files = new Map(c.media.map((m) => [m.id, m]));
  const img = (id: number | null | undefined): Img | null => {
    const m = id ? files.get(id) : undefined;
    return m && m.kind === 'image' && m.width && m.height ? { src: `/media/${m.key}`, w: m.width, h: m.height, alt: m.alt, x: m.focalX, y: m.focalY, set: m.focalSet } : null;
  };
  const file = (id: number | null | undefined) => {
    const m = id ? files.get(id) : undefined;
    return m ? { src: `/media/${m.key}`, mime: m.mime, duration: m.duration } : null;
  };
  return { ...c, img, file };
});
export type Content = Awaited<ReturnType<typeof getContent>>;

export const getLyrics = cache(async (slug: string) => unstable_cache(async () => {
  const [row] = await db().select({ lyrics: t.songs.lyrics }).from(t.songs).where(and(eq(t.songs.slug, slug), eq(t.songs.published, true)));
  return row?.lyrics ?? null;
}, ['lyrics-v1', STORE, slug], { tags: [CONTENT_TAG], revalidate: 3600 })());

export const songCover = (c: Content, s: Song) => c.img(s.coverId) ?? c.img(c.albums.find((a) => a.id === s.albumId)?.coverId);
export const songLength = (c: Content, s: Song) => c.file(s.audioId)?.duration ?? null;
export const featuredSong = (c: Content) => c.songs.find((s) => s.id === c.docs.home.songId) ?? c.songs[0] ?? null;
export const featuredVideo = (c: Content) => c.videos.find((v) => v.id === c.docs.home.videoId) ?? c.videos[0] ?? null;
export const albumSongs = (c: Content, id: number) => c.songs.filter((s) => s.albumId === id).sort((a, b) => (a.trackNo ?? 999) - (b.trackNo ?? 999));

/** What the player needs to know about a song. */
export type Track = { slug: string; title: string; alt: string; src: string; length: number; cover: Img | null; coverAlt: string; href: string; hasLyrics: boolean };
export function trackOf(c: Content, s: Song, l: Locale): Track | null {
  const a = c.file(s.audioId);
  if (!a) return null;
  const cover = songCover(c, s);
  return { slug: s.slug, title: s.title, alt: s.altTitle, src: a.src, length: a.duration ?? 0, cover, coverAlt: pick(cover?.alt, l), href: href(l, `/music/${s.slug}`), hasLyrics: s.hasLyrics };
}
