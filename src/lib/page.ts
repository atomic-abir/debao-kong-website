import 'server-only';
import { notFound } from 'next/navigation';
import { albumSongs, getContent, songCover, songLength, type Content, type Video } from './content';
import type { Shot } from '@/components/Gallery';
import type { LibraryItem } from '@/components/Library';
import type { FilmSource } from '@/components/Film';
import type { ShareTarget } from '@/components/Share';
import { dict, href, isLocale, pick, PLATFORMS } from './i18n';
import type { Loc, Locale, PlatformLink } from './types';

export type PageProps<P = object> = { params: Promise<{ locale: string } & P> };

/** Language, words and content for one page. */
export async function open<P>(props: PageProps<P>) {
  const p = await props.params;
  if (!isLocale(p.locale)) notFound();
  const l: Locale = p.locale, c = await getContent();
  return { l, c, t: dict(l), p, to: (path: string) => href(l, path), x: (v: Loc | undefined) => pick(v, l) };
}

export const named = (links: PlatformLink[]) => links.map((x) => ({ ...x, name: PLATFORMS[x.platform] ?? x.platform }));

export function libraryItems(c: Content, l: Locale): LibraryItem[] {
  const t = dict(l), videoOf = (id: number | null) => { const v = c.videos.find((x) => x.id === id); return v ? href(l, `/videos/${v.slug}`) : null; };
  const albums = c.albums.map((a): LibraryItem & { order: number } => {
    const list = albumSongs(c, a.id), cover = c.img(a.coverId), n = list.length;
    return { order: a.position, id: `album-${a.id}`, kind: a.kind, title: a.title, alt: a.altTitle, text: pick(a.description, l), cover, coverAlt: pick(cover?.alt, l), href: href(l, `/albums/${a.slug}`), videoHref: null, length: null,
      count: l === 'en' ? `${n} ${n === 1 ? 'song' : t.songsCount}` : `${n}${l === 'zh' ? ' ' : ''}${t.songsCount}`, songs: list.filter((s) => c.file(s.audioId)).map((s) => s.slug), links: named(a.links) };
  });
  const singles = c.songs.filter((s) => !c.albums.some((a) => a.id === s.albumId)).map((s): LibraryItem & { order: number } => {
    const cover = songCover(c, s);
    return { order: s.position, id: `song-${s.id}`, kind: 'single', title: s.title, alt: s.altTitle, text: pick(s.description, l), cover, coverAlt: pick(cover?.alt, l), href: href(l, `/music/${s.slug}`), videoHref: videoOf(s.videoId), length: songLength(c, s), count: null, songs: c.file(s.audioId) ? [s.slug] : [], links: named(s.links) };
  });
  return [...singles, ...albums].sort((a, b) => a.order - b.order).map((x): LibraryItem => x);
}

export function filmSource(c: Content, v: Video, l: Locale): FilmSource {
  const poster = c.img(v.posterId), f = c.file(v.fileId);
  return { slug: v.slug, title: v.title, youtubeId: v.youtubeId, file: f && { src: f.src, mime: f.mime }, poster, posterAlt: pick(poster?.alt, l), length: v.duration };
}
/** YouTube is blocked in mainland China, so Chinese pages use the site's own file when there is one. */
export const localFilm = (v: Video, l: Locale) => Boolean(v.fileId) && (!v.youtubeId || l === 'zh');

export const shots = (c: Content, l: Locale, list: { imageId: number | null; caption: Loc; category?: string }[]): Shot[] =>
  list.flatMap((g, i) => { const img = c.img(g.imageId); return img ? [{ id: i, img, alt: pick(img.alt, l), caption: pick(g.caption, l), category: g.category ?? '' }] : []; });

export const shareSong = (title: string, path: string, cover: ShareTarget['cover']): ShareTarget => ({ title, by: 'Debao Kong', path, cover });
