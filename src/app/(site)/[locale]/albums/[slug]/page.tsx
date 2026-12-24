import Link from 'next/link';
import { notFound } from 'next/navigation';
import { PlayButton, ShareButton } from '@/components/Controls';
import { JsonLd } from '@/components/JsonLd';
import { Services } from '@/components/Library';
import { Page } from '@/components/Page';
import { Pic } from '@/components/Pic';
import { albumSongs, songLength } from '@/lib/content';
import { clock, formatDate } from '@/lib/i18n';
import { named, open, shareSong, type PageProps } from '@/lib/page';
import { albumLd, crumbsLd, pageMeta } from '@/lib/seo';

type Props = PageProps<{ slug: string }>;
async function find(props: Props) {
  const o = await open(props), album = o.c.albums.find((a) => a.slug === o.p.slug);
  if (!album) notFound();
  return { ...o, album };
}
export async function generateMetadata(props: Props) {
  const { l, c, x, album } = await find(props);
  return pageMeta(c, l, `/albums/${album.slug}`, { title: album.title, description: x(album.description), image: c.img(album.coverId), type: 'music.album' });
}

export default async function AlbumPage(props: Props) {
  const { l, c, t, to, x, album } = await find(props), cover = c.img(album.coverId), list = albumSongs(c, album.id), queue = list.filter((s) => c.file(s.audioId)).map((s) => s.slug);
  return (
    <Page l={l} className="sub pg-song">
      <section className="song-hero" aria-labelledby="al-t">
        <figure className="sh-art">{cover && <Pic img={cover} alt={x(cover.alt)} sizes="(max-width:1000px) 100vw, 56vw" eager />}</figure>
        <div className="sh-body">
          <h1 className="pt" id="al-t" style={{ whiteSpace: 'normal', fontSize: 'clamp(64px,10vw,190px)' }}>{album.title}</h1>
          <p className="by">{album.altTitle && <span className="zh" lang="zh-CN">{album.altTitle}</span>} Debao Kong</p>
          <p className="lead">{x(album.description)}</p>
          <div className="deck">{queue[0] && <PlayButton slug={queue[0]} queue={queue} name={album.title} />}<p>{t[album.kind]}{album.releaseDate && `, ${formatDate(album.releaseDate, l)}`}</p></div>
          <div className="rel-act"><ShareButton target={shareSong(album.title, to(`/albums/${album.slug}`), cover)} /></div>
          <Services links={named(album.links)} />
        </div>
      </section>
      <section className="setlist" aria-labelledby="tr-h"><h2 id="tr-h">{t.tracks}</h2><ol>{list.map((s, i) => <li key={s.id}>{s.audioId ? <PlayButton className="ib" slug={s.slug} queue={undefined} name={s.title} /> : <span className="t">{i + 1}</span>}<Link href={to(`/music/${s.slug}`)}>{s.title}</Link><span className="t">{songLength(c, s) ? clock(songLength(c, s)!) : ''}</span></li>)}</ol></section>
      <div style={{ paddingBottom: 'var(--sec)' }} />
      <JsonLd data={albumLd(c, album, l)} /><JsonLd data={crumbsLd(l, [[t.music, '/music'], [album.title, `/albums/${album.slug}`]])} />
    </Page>
  );
}
