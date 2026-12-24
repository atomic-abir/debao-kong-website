import type { Metadata } from 'next';
import type { Album, Content, Img, Song, Video } from './content';
import { albumSongs, songCover, songLength } from './content';
import { href, LANG_TAG, pick } from './i18n';
import { LOCALES, type Locale } from './types';

export const siteUrl = () => (process.env.SITE_URL || (process.env.VERCEL_PROJECT_PRODUCTION_URL ? `https://${process.env.VERCEL_PROJECT_PRODUCTION_URL}` : 'http://localhost:3000')).replace(/\/$/, '');
export const abs = (path: string) => siteUrl() + (path === '/' ? '' : path);

/** Social networks want about 1200 px; the image service makes that size from any picture. */
const shareImage = (i: Img, l: Locale) => ({ url: abs(`/_next/image?url=${encodeURIComponent(i.src)}&w=1200&q=75`), width: 1200, height: Math.round((1200 * i.h) / i.w), alt: pick(i.alt, l) });

export function pageMeta(c: Content, l: Locale, path: string, o: { title?: string; description?: string; image?: Img | null; type?: 'website' | 'music.song' | 'music.album' | 'video.other' }): Metadata {
  const title = o.title ? `${o.title}, Debao Kong` : 'Debao Kong', description = o.description || pick(c.docs.site.description, l);
  const picture = o.image ?? c.img(c.docs.site.ogImageId), images = picture ? [shareImage(picture, l)] : [{ url: abs('/share.jpg'), width: 1200, height: 630, alt: 'Debao Kong, XIE XIE' }];
  return {
    metadataBase: new URL(siteUrl()), title: { absolute: title }, description,
    alternates: { canonical: abs(href(l, path)), languages: { ...Object.fromEntries(LOCALES.map((x) => [LANG_TAG[x], abs(href(x, path))])), 'x-default': abs(path) } },
    openGraph: { type: o.type ?? 'website', siteName: 'Debao Kong', title, description, url: abs(href(l, path)), locale: { en: 'en_US', bn: 'bn_BD', zh: 'zh_CN' }[l], images },
    twitter: { card: 'summary_large_image', title, description, images: images.map((x) => x.url) },
  };
}

const iso = (s: number) => `PT${Math.floor(s / 60)}M${Math.round(s % 60)}S`;
const ARTIST_ID = () => `${siteUrl()}/#artist`;
const artist = () => ({ '@type': 'MusicGroup' as const, '@id': `${siteUrl()}/#music`, name: 'Debao Kong', member: { '@id': ARTIST_ID() } });
const clean = <T extends object>(o: T) => Object.fromEntries(Object.entries(o).filter(([, v]) => v !== null && v !== undefined && v !== ''));

export const personLd = (c: Content, l: Locale) => clean({
  '@context': 'https://schema.org', '@type': 'Person', '@id': ARTIST_ID(), name: 'Debao Kong', url: siteUrl(), jobTitle: ['Singer', 'Music artist'],
  description: pick(c.docs.about.intro, l), image: c.img(c.docs.home.aboutImageId) ? abs(c.img(c.docs.home.aboutImageId)!.src) : null, sameAs: c.docs.site.socials.map((s) => s.url),
});
export const siteLd = (l: Locale) => ({ '@context': 'https://schema.org', '@type': 'WebSite', name: 'Debao Kong', url: abs(href(l, '/')), inLanguage: LANG_TAG[l], about: { '@id': ARTIST_ID() } });

export function songLd(c: Content, s: Song, l: Locale) {
  const len = songLength(c, s), cover = songCover(c, s), album = c.albums.find((a) => a.id === s.albumId), v = c.videos.find((x) => x.id === s.videoId);
  return clean({
    '@context': 'https://schema.org', '@type': 'MusicRecording', name: s.title, alternateName: s.altTitle, url: abs(href(l, `/music/${s.slug}`)), description: pick(s.description, l), byArtist: artist(),
    duration: len ? iso(len) : null, image: cover ? abs(cover.src) : null, datePublished: s.releaseDate, inAlbum: album ? { '@type': 'MusicAlbum', name: album.title, url: abs(href(l, `/albums/${album.slug}`)) } : null,
    sameAs: s.links.length ? s.links.map((x) => x.url) : null, subjectOf: v ? { '@type': 'VideoObject', '@id': `${abs(`/videos/${v.slug}`)}#video`, name: v.title } : null,
  });
}
export function albumLd(c: Content, a: Album, l: Locale) {
  const list = albumSongs(c, a.id), cover = c.img(a.coverId);
  return clean({
    '@context': 'https://schema.org', '@type': 'MusicAlbum', name: a.title, alternateName: a.altTitle, url: abs(href(l, `/albums/${a.slug}`)), description: pick(a.description, l), byArtist: artist(), datePublished: a.releaseDate,
    albumReleaseType: a.kind === 'ep' ? 'https://schema.org/EPRelease' : 'https://schema.org/AlbumRelease', image: cover ? abs(cover.src) : null, numTracks: list.length,
    track: list.map((s, i) => clean({ '@type': 'MusicRecording', position: i + 1, name: s.title, url: abs(href(l, `/music/${s.slug}`)), duration: songLength(c, s) ? iso(songLength(c, s)!) : null })),
  });
}
export function videoLd(c: Content, v: Video, l: Locale) {
  const poster = c.img(v.posterId), file = c.file(v.fileId);
  return clean({
    '@context': 'https://schema.org', '@type': 'VideoObject', '@id': `${abs(`/videos/${v.slug}`)}#video`, name: v.title, description: pick(v.description, l) || v.title, thumbnailUrl: poster ? [abs(poster.src)] : null,
    uploadDate: v.releaseDate, duration: v.duration ? iso(v.duration) : null, embedUrl: v.youtubeId ? `https://www.youtube.com/embed/${v.youtubeId}` : null, contentUrl: file ? abs(file.src) : null, creator: { '@id': ARTIST_ID() },
  });
}
export const crumbsLd = (l: Locale, list: [string, string][]) => ({ '@context': 'https://schema.org', '@type': 'BreadcrumbList', itemListElement: list.map(([name, path], i) => ({ '@type': 'ListItem', position: i + 1, name, item: abs(href(l, path)) })) });
