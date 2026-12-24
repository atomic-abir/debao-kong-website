import { GalleryWall } from '@/components/Gallery';
import { Page } from '@/components/Page';
import { CATEGORIES } from '@/lib/i18n';
import { open, shots, type PageProps } from '@/lib/page';
import { pageMeta } from '@/lib/seo';

export async function generateMetadata(props: PageProps) {
  const { l, c, t } = await open(props);
  return pageMeta(c, l, '/gallery', { title: t.gallery, image: c.img(c.gallery[0]?.imageId) });
}
export default async function Gallery(props: PageProps) {
  const { l, c, t } = await open(props), list = shots(c, l, c.gallery);
  return (
    <Page l={l} className="sub">
      <section className="gal" aria-labelledby="ga-h"><div className="lib-top"><h1 className="pt" id="ga-h">{t.gallery}</h1></div>
        <GalleryWall shots={list} categories={CATEGORIES.filter((k) => list.some((s) => s.category === k)).map((key) => ({ key, label: t[key] }))} /></section>
    </Page>
  );
}
