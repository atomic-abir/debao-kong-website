import type { MetadataRoute } from 'next';
import { getContent } from '@/lib/content';
import { href, LANG_TAG } from '@/lib/i18n';
import { abs } from '@/lib/seo';
import { LOCALES } from '@/lib/types';

export const dynamic = 'force-dynamic';
export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const c = await getContent();
  const paths = ['/', '/music', '/videos', '/about', '/gallery', '/kung-fu-soccer', '/contact', '/privacy', '/terms', ...c.songs.map((s) => `/music/${s.slug}`), ...c.albums.map((a) => `/albums/${a.slug}`), ...c.videos.map((v) => `/videos/${v.slug}`)];
  return paths.flatMap((p) => LOCALES.map((l) => ({ url: abs(href(l, p)), alternates: { languages: Object.fromEntries(LOCALES.map((x) => [LANG_TAG[x], abs(href(x, p))])) } })));
}
