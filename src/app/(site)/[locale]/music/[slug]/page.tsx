import Link from 'next/link';
import { notFound } from 'next/navigation';
import { Favorite, PlayButton, Seek, ShareButton, Volume } from '@/components/Controls';
import { Icon } from '@/components/Icon';
import { JsonLd } from '@/components/JsonLd';
import { Services } from '@/components/Library';
import { LyricsTabs } from '@/components/Lyrics';
import { Credits, Page } from '@/components/Page';
import { Pic } from '@/components/Pic';
import { ShareList } from '@/components/Share';
import { getLyrics, songCover, songLength } from '@/lib/content';
import { formatDate } from '@/lib/i18n';
import { named, open, shareSong, type PageProps } from '@/lib/page';
import { crumbsLd, pageMeta, songLd } from '@/lib/seo';

type Props = PageProps<{ slug: string }>;
async function find(props: Props) {
  const o = await open(props), song = o.c.songs.find((s) => s.slug === o.p.slug);
  if (!song) notFound();
  return { ...o, song };
}
export async function generateMetadata(props: Props) {
  const { l, c, x, song } = await find(props);
  return pageMeta(c, l, `/music/${song.slug}`, { title: `${song.title}${song.altTitle ? ` ${song.altTitle}` : ''}`, description: x(song.description), image: songCover(c, song), type: 'music.song' });
}

export default async function SongPage(props: Props) {
  const { l, c, t, to, x, song } = await find(props), cover = songCover(c, song), lyrics = song.hasLyrics ? await getLyrics(song.slug) : null;
  const video = c.videos.find((v) => v.id === song.videoId), still = video && c.img(video.posterId), album = c.albums.find((a) => a.id === song.albumId), target = shareSong(song.title, to(`/music/${song.slug}`), cover);
  const others = c.songs.filter((s) => s.id !== song.id).sort((a, b) => Number(b.albumId === song.albumId) - Number(a.albumId === song.albumId)).slice(0, 4);
  return (
    <Page l={l} className="sub pg-song">
      <section className="song-hero" aria-labelledby="so-t">
        <figure className="sh-art">{cover && <Pic img={cover} alt={x(cover.alt)} sizes="(max-width:1000px) 100vw, 56vw" eager />}</figure>
        <div className="sh-body">
          <h1 className="pt" id="so-t">{song.title}</h1>
          <p className="by">{song.altTitle && <span className="zh" lang="zh-CN">{song.altTitle}</span>} Debao Kong</p>
          <p className="lead">{x(song.description)}</p>
          {song.audioId && <div className="deck"><PlayButton slug={song.slug} name={song.title} /><Seek slug={song.slug} length={songLength(c, song) ?? 0} /><Volume /></div>}
          <div className="rel-act"><Favorite slug={song.slug} name={song.title} /><ShareButton target={target} />{lyrics && <a className="lnk" href="#lyrics">{t.lyrics}</a>}{video && <Link className="lnk" href={to(`/videos/${video.slug}`)}>{t.watch}</Link>}{album && <Link className="lnk" href={to(`/albums/${album.slug}`)}>{t.fromAlbum} {album.title}</Link>}</div>
          <Services links={named(song.links)} watch={t.ytw} />
        </div>
      </section>
      {lyrics && <section className="lyrics" id="lyrics" aria-labelledby="ly-h"><LyricsTabs lyrics={lyrics} slug={song.slug} where="page"><h2 id="ly-h">{t.lyrics}</h2></LyricsTabs></section>}
      {video && still && <section className="song-film" aria-labelledby="sf-h">
        <Link href={to(`/videos/${video.slug}`)} className="sf-v" aria-label={`${t.watch}: ${video.title}`}><Pic img={still} alt={x(still.alt)} sizes="90vw" /><span className="vplay"><Icon n="play" /></span></Link>
        <div><h2 id="sf-h">{t.omv}</h2><Link className="lnk" href={to(`/videos/${video.slug}`)}>{t.watchnow}</Link></div>
      </section>}
      <section className="song-info">
        <div><h2>{t.credits}</h2><Credits list={song.credits} l={l} extra={song.releaseDate ? [[t.releaseDate, formatDate(song.releaseDate, l)]] : []} /></div>
        <div><h2>{t.share}</h2><ShareList target={target} /></div>
      </section>
      {others.length > 0 && <section className="related" aria-labelledby="re-h"><h2 id="re-h">{t.related}</h2><ul>{others.map((s) => { const i = songCover(c, s); return <li key={s.id}><Link href={to(`/music/${s.slug}`)}>{i && <Pic img={i} alt="" sizes="(max-width:1000px) 50vw, 25vw" />}<b>{s.title}</b><em>Debao Kong</em></Link></li>; })}</ul></section>}
      <JsonLd data={songLd(c, song, l)} /><JsonLd data={crumbsLd(l, [[t.music, '/music'], [song.title, `/music/${song.slug}`]])} />
    </Page>
  );
}
