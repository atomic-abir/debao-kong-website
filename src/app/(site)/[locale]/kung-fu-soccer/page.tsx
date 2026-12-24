import { GalleryWall } from '@/components/Gallery';
import { Next, Page, Paragraphs } from '@/components/Page';
import { Pic } from '@/components/Pic';
import { featuredSong, songCover } from '@/lib/content';
import { open, shots, type PageProps } from '@/lib/page';
import { pageMeta } from '@/lib/seo';

export async function generateMetadata(props: PageProps) {
  const { l, c, t, x } = await open(props);
  return pageMeta(c, l, '/kung-fu-soccer', { title: t.kfs, description: x(c.docs.kungfu.text), image: c.img(c.docs.kungfu.imageId) });
}
export default async function KungFuSoccer(props: PageProps) {
  const { l, c, t, to, x } = await open(props), k = c.docs.kungfu, hero = c.img(k.imageId), side = c.img(k.rulesImageId), rules = k.rules.map((r) => x(r.text)).filter(Boolean), photos = shots(c, l, k.photos), song = featuredSong(c);
  return (
    <Page l={l} className="sub">
      <section className="kh" aria-labelledby="kh-h"><h1 className="pt" id="kh-h">{t.kfs}</h1>{hero && <figure><Pic img={hero} alt={x(hero.alt)} sizes="(max-width:640px) 190vw, 110vw" eager /></figure>}</section>
      <section className="ki"><p className="ki-zh" lang="zh-CN" aria-hidden="true">功夫足球</p><div><h2>{x(k.heading)}</h2><p className="lead">{x(k.text)}</p><Paragraphs text={x(k.body)} /></div></section>
      {rules.length > 0 && <section className="kr">{side && <figure><Pic img={side} alt={x(side.alt)} sizes="(max-width:1000px) 100vw, 46vw" /></figure>}<div><h2>{t.rules}</h2><ol>{rules.map((r, i) => <li key={i}>{r}</li>)}</ol></div></section>}
      {photos.length > 0 && <section className="gallery" aria-labelledby="kp-h"><h2 id="kp-h">{t.photos}</h2><GalleryWall shots={photos} categories={[]} /></section>}
      <Next to={to('/music')} img={song && songCover(c, song)}>{t.nmusic}</Next>
    </Page>
  );
}
