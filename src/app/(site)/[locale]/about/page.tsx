import Link from 'next/link';
import { Next, Page, Paragraphs } from '@/components/Page';
import { Pic } from '@/components/Pic';
import { featuredSong, featuredVideo } from '@/lib/content';
import { open, type PageProps } from '@/lib/page';
import { pageMeta } from '@/lib/seo';

export async function generateMetadata(props: PageProps) {
  const { l, c, t, x } = await open(props);
  return pageMeta(c, l, '/about', { title: t.about, description: x(c.docs.about.intro), image: c.img(c.docs.about.heroImageId) });
}
export default async function About(props: PageProps) {
  const { l, c, t, to, x } = await open(props), a = c.docs.about, s = c.docs.site, hero = c.img(a.heroImageId), end = c.img(a.closingImageId), song = featuredSong(c), video = featuredVideo(c);
  return (
    <Page l={l} className="sub">
      <section className="ab-hero" aria-labelledby="ab-h">{hero && <figure><Pic img={hero} alt={x(hero.alt)} sizes="(max-width:640px) 200vw, 100vw" eager /></figure>}<h1 className="pt" id="ab-h">{t.meet}</h1></section>
      <section className="bio"><p className="bio-1">{x(a.intro)}</p><Paragraphs text={x(a.body)} className="bio-2" /></section>
      {a.chapters.map((h, i) => {
        const one = c.img(h.imageId), two = c.img(h.image2Id);
        return (
          <section key={i} className={`chap ${two ? 'c2' : 'c1'}`}>
            {one && <figure><Pic img={one} alt={x(one.alt)} sizes="(max-width:640px) 150vw, 60vw" /></figure>}{two && <figure><Pic img={two} alt={x(two.alt)} sizes="60vw" /></figure>}
            <div><h2>{x(h.title)}</h2><p className="lead">{x(h.text)}</p>
              {h.link === 'song' && song && <Link className="lnk" href={to(`/music/${song.slug}`)}>{l === 'bn' ? `${song.title} ${t.nsong}` : `${t.nsong} ${song.title}`}</Link>}
              {h.link === 'video' && video && <Link className="lnk" href={to(`/videos/${video.slug}`)}>{t.watch}</Link>}</div>
          </section>
        );
      })}
      {end && <section className="creed"><figure><Pic img={end} alt={x(end.alt)} sizes="(max-width:640px) 220vw, 100vw" /></figure><p>{x(s.tagline1)}<br />{x(s.tagline2)}</p></section>}
      <Next to={to('/kung-fu-soccer')} img={c.img(c.docs.kungfu.rulesImageId) ?? c.img(c.docs.kungfu.imageId)}>{t.nkfs}</Next>
    </Page>
  );
}
