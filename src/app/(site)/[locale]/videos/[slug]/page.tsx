import { notFound } from 'next/navigation';
import { ShareButton, StripButtons } from '@/components/Controls';
import { Film, FilmButton } from '@/components/Film';
import { Brand } from '@/components/Icon';
import { JsonLd } from '@/components/JsonLd';
import { Credits, Next, Page } from '@/components/Page';
import { Pic } from '@/components/Pic';
import { songCover } from '@/lib/content';
import { clock, formatDate } from '@/lib/i18n';
import { filmSource, localFilm, open, shareSong, type PageProps } from '@/lib/page';
import { crumbsLd, pageMeta, videoLd } from '@/lib/seo';

type Props = PageProps<{ slug: string }>;
async function find(props: Props) {
  const o = await open(props), video = o.c.videos.find((v) => v.slug === o.p.slug);
  if (!video) notFound();
  return { ...o, video };
}
export async function generateMetadata(props: Props) {
  const { l, c, t, x, video } = await find(props);
  return pageMeta(c, l, `/videos/${video.slug}`, { title: `${video.title}, ${{ music: t.omv, behind: t.behind, live: t.live, interview: t.interview }[video.kind]}`, description: x(video.description), image: c.img(video.posterId), type: 'video.other' });
}
const WIDTHS = [2, 4, 3, 3, 3, 4, 3, 3, 2, 4, 4];

export default async function VideoPage(props: Props) {
  const { l, c, t, to, x, video: v } = await find(props), poster = c.img(v.posterId), song = c.songs.find((s) => s.videoId === v.id), scenes = [...v.scenes].sort((a, b) => a.at - b.at);
  const kind = { music: t.omv, behind: t.behind, live: t.live, interview: t.interview }[v.kind];
  return (
    <Page l={l} className="sub">
      <section className="theatre" aria-labelledby="vp-h">
        <Film film={filmSource(c, v, l)} local={localFilm(v, l)} eager />
        <div className="th-b"><div><h1 className="pt" id="vp-h">{v.title} {v.altTitle && <span className="zh" lang="zh-CN">{v.altTitle}</span>}</h1><p>{kind}, Debao Kong</p></div>
          <div><p className="lead">{x(v.description)}</p><div className="rel-act"><ShareButton wide target={shareSong(v.title, to(`/videos/${v.slug}`), poster)} />{v.youtubeId && <a className="lnk yt" href={`https://www.youtube.com/watch?v=${v.youtubeId}`} target="_blank" rel="noopener noreferrer"><Brand n="youtube" /> {t.ytw}</a>}</div></div></div>
      </section>
      {scenes.length > 0 && <section className="story" aria-labelledby="pl-h">
        <div className="st-row"><h2 id="pl-h">{t.places}</h2><StripButtons target="strip" /></div>
        <ol className="strip" id="strip" tabIndex={0} aria-label={t.places}>{scenes.map((s, i) => { const img = c.img(s.imageId); return (
          <li key={i} className={`w${WIDTHS[i % WIDTHS.length]}`}><FilmButton at={s.at} className="" label={`${t.playFrom} ${x(s.place)}`}><figure>{img && <Pic img={img} alt={x(img.alt)} sizes="(max-width:640px) 100vw, 60vw" />}<span className="t">{clock(s.at)}</span></figure></FilmButton><p><b lang={s.lang}>{s.word}</b>{x(s.place)}</p></li>
        ); })}</ol>
      </section>}
      {v.credits.length > 0 && <section className="song-info vcred"><div><h2>{t.credits}</h2><Credits list={v.credits} l={l} extra={v.releaseDate ? [[t.releaseDate, formatDate(v.releaseDate, l)]] : []} /></div></section>}
      {song && <Next to={to(`/music/${song.slug}`)} img={songCover(c, song)}>{l === 'bn' ? `${song.title} ${t.nsong}` : `${t.nsong} ${song.title}`}</Next>}
      <JsonLd data={videoLd(c, v, l)} /><JsonLd data={crumbsLd(l, [[t.videos, '/videos'], [v.title, `/videos/${v.slug}`]])} />
    </Page>
  );
}
