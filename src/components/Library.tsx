'use client';

import Link from 'next/link';
import { useState } from 'react';
import { clock } from '@/lib/i18n';
import { Favorite, PlayButton, ShareButton } from './Controls';
import { Brand, Icon } from './Icon';
import { useLang } from './Lang';
import { Pic, type PicSource } from './Pic';

export type LibraryItem = {
  id: string; kind: 'single' | 'ep' | 'album' | 'collection'; title: string; alt: string; text: string; cover: PicSource | null; coverAlt: string;
  href: string; videoHref: string | null; length: number | null; count: string | null; songs: string[]; links: { platform: string; name: string; url: string }[];
};

export function Library({ items, page }: { items: LibraryItem[]; page?: boolean }) {
  const { t } = useLang(), [view, setView] = useState<'list' | 'grid'>('list'), [kind, setKind] = useState<'all' | LibraryItem['kind']>('all');
  const shown = items.filter((x) => kind === 'all' || x.kind === kind), many = items.length > 1;
  const filters = ([['all', t.all], ['single', t.singles], ['ep', t.eps], ['album', t.albums], ['collection', t.collections]] as const).filter(([k]) => k !== 'collection' || items.some((x) => x.kind === k));
  const Head = page ? 'h1' : 'h2', Name = page ? 'h2' : 'h3';
  const kinds = { single: t.single, ep: t.ep, album: t.album, collection: t.collection };
  return (
    <section className={`library${page ? ' stage' : ''}${many ? ' scaled' : ''}${shown.length ? '' : ' none'}`} data-v={view} aria-labelledby="mus-h">
      <div className="lib-top"><Head id="mus-h" className={page ? 'pt' : undefined}>{t.music}</Head><p>{t.discover}</p></div>
      <div className="lib-bar">
        <div role="group" aria-label={t.filterType}>{filters.map(([k, n]) => <button key={k} type="button" aria-pressed={k === kind} onClick={() => setKind(k)}>{n}</button>)}</div>
        <div role="group" aria-label={t.view}>
          <button type="button" className="ib" aria-pressed={view === 'list'} aria-label={t.listView} onClick={() => setView('list')}><Icon n="rows" /></button>
          <button type="button" className="ib" aria-pressed={view === 'grid'} aria-label={t.gridView} onClick={() => setView('grid')}><Icon n="squares-four" /></button>
        </div>
      </div>
      <ul className="tracks">
        {shown.map((x) => (
          <li key={x.id} className="track" data-kind={x.kind}>
            <div className="tr-art">{x.cover && <Pic img={x.cover} alt={x.coverAlt} sizes={page && !many ? '(max-width:640px) 100vw, 44vw' : view === 'grid' ? '(max-width:1000px) 50vw, 50vw' : '(max-width:1000px) 112px, 230px'} eager={page && !many} />}</div>
            <div className="tr-n"><Name><Link className="tr-t" href={x.href}>{x.title}</Link>{x.alt && <> <span className="zh" lang="zh-CN">{x.alt}</span></>}</Name><p>Debao Kong</p></div>
            <p className="tr-k">{kinds[x.kind]}</p><p className="tr-d t">{x.count ?? (x.length ? clock(x.length) : '')}</p>
            {page && x.text && <p className="tr-x">{x.text}</p>}
            <div className="tr-a">
              {x.kind === 'single' && <Favorite slug={x.songs[0] ?? x.id} name={x.title} />}
              <ShareButton target={{ title: x.title, by: 'Debao Kong', path: x.href, cover: x.cover }} />
              {x.songs[0] && <PlayButton className="ib tp" slug={x.songs[0]} queue={x.kind === 'single' ? undefined : x.songs} name={x.title} />}
            </div>
            {page && <div className="tr-l"><Link className="lnk" href={x.href}>{x.kind === 'single' ? t.details : t.albumDetails}</Link>{x.videoHref && <Link className="lnk" href={x.videoHref}>{t.watch}</Link>}</div>}
            {page && x.links.length > 0 && <div className="tr-s"><Services links={x.links} watch={t.ytw} /></div>}
          </li>
        ))}
      </ul>
      <p className="empty">{t.emptyKind}</p>
    </section>
  );
}

export function Services({ links, watch }: { links: LibraryItem['links']; watch?: string }) {
  if (!links.length) return null;
  return <ul className="serv">{links.map((x) => <li key={x.url}><a href={x.url} target="_blank" rel="noopener noreferrer"><Brand n={x.platform} /><span>{x.platform === 'youtube' && watch ? watch : x.name}</span></a></li>)}</ul>;
}
