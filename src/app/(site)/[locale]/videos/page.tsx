import Link from 'next/link';
import { Icon } from '@/components/Icon';
import { Next, Page } from '@/components/Page';
import { Pic } from '@/components/Pic';
import { featuredSong, featuredVideo, songCover } from '@/lib/content';
import { open, type PageProps } from '@/lib/page';
import { pageMeta } from '@/lib/seo';

export async function generateMetadata(props: PageProps) {
  const { l, c, t, x } = await open(props), v = featuredVideo(c);
  return pageMeta(c, l, '/videos', { title: t.videos, description: x(v?.description), image: c.img(v?.posterId) });
}
export default async function Videos(props: PageProps) {
  const { l, c, t, to, x } = await open(props), v = featuredVideo(c), wide = c.img(v?.coverId) ?? c.img(v?.posterId), rest = c.videos.filter((o) => o.id !== v?.id), song = featuredSong(c);
  const kinds = { music: t.omv, behind: t.behind, live: t.live, interview: t.interview };
  return (
    <Page l={l} className="sub">
      {v ? <section className="cinema" aria-labelledby="vi-h">
        {wide && <figure><Pic img={wide} alt={x(wide.alt)} sizes="(max-width:640px) 200vw, 100vw" eager /></figure>}
        <h1 className="pt" id="vi-h">{t.videos}</h1>
        <div className="ci-b"><div><h2>{v.title} {v.altTitle && <span className="zh" lang="zh-CN">{v.altTitle}</span>}</h2><p>{kinds[v.kind]}</p></div><Link className="btn" href={to(`/videos/${v.slug}`)}><Icon n="play" />{t.watchnow}</Link></div>
      </section> : <div className="prose"><h1 className="pt">{t.videos}</h1></div>}
      {rest.length > 0 && <section className="vgrid" aria-labelledby="mv-h"><h2 id="mv-h">{t.morev}</h2><ul>{rest.map((o) => { const i = c.img(o.posterId); return <li key={o.id}><Link href={to(`/videos/${o.slug}`)}>{i && <Pic img={i} alt="" sizes="(max-width:640px) 100vw, 50vw" />}<b>{o.title}</b><em>{kinds[o.kind]}</em></Link></li>; })}</ul></section>}
      {song && <Next to={to(`/music/${song.slug}`)} img={songCover(c, song)}>{l === 'bn' ? `${song.title} ${t.nsong}` : `${t.nsong} ${song.title}`}</Next>}
    </Page>
  );
}
