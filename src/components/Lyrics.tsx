'use client';

import { useEffect, useMemo, useRef, useState } from 'react';
import { currentLine, parseLyrics, withTimes } from '@/lib/lyrics';
import { usePlayer } from '@/lib/player';
import type { Lyrics as Words } from '@/lib/types';
import { useLang } from './Lang';
import { TabList, useTabIds, type Tab } from './Tabs';

type Kind = 'original' | 'en' | 'bn' | 'zh' | 'romanized';

export function LyricsTabs({ lyrics, slug, where, children }: { lyrics: Words; slug: string; where: 'page' | 'player'; children?: React.ReactNode }) {
  const { t } = useLang(), ids = useTabIds();
  const tabs = useMemo(() => ([
    { key: 'original', label: t.original }, { key: 'en', label: 'English' }, { key: 'bn', label: 'বাংলা', lang: 'bn' }, { key: 'zh', label: '简体中文', lang: 'zh-CN' }, { key: 'romanized', label: t.romanized },
  ] as Tab<Kind>[]).filter((x) => lyrics[x.key].trim()), [lyrics, t]);
  const [chosen, setChosen] = useState<Kind | null>(null);
  const kind = tabs.find((x) => x.key === chosen)?.key ?? tabs[0]?.key ?? 'original';
  const lines = useMemo(() => withTimes(parseLyrics(lyrics[kind]), parseLyrics(lyrics.original)), [lyrics, kind]);
  const timed = lines.some((x) => x.at !== null);
  const now = usePlayer((s) => (timed && s.slug === slug ? currentLine(lines, s.time) : -1));
  const list = useRef<HTMLOListElement>(null);
  const lang = kind === 'original' ? lyrics.originalLang : kind === 'zh' ? 'zh-CN' : kind === 'romanized' ? `${lyrics.originalLang.split('-')[0]}-Latn` : kind;

  useEffect(() => {
    const o = list.current, li = o?.children[now] as HTMLElement | undefined;
    if (where === 'player' && o && li) o.scrollTop = li.offsetTop - o.offsetTop - o.clientHeight / 3;
  }, [now, where]);

  const list_ = <TabList className="ly-tabs" tabs={tabs} value={kind} onChange={setChosen} label={t.lyricsLang} ids={ids} />;
  const panel = (
    <ol ref={list} role="tabpanel" id={ids.panel(kind)} aria-labelledby={ids.tab(kind)} lang={lang} tabIndex={0} data-plain={timed ? undefined : ''}>
      {lines.map((x, i) => <li key={i} className={i === now ? 'now' : undefined} data-gap={x.gap ? '' : undefined}>{x.text}</li>)}
    </ol>
  );
  return where === 'page' ? <><div className="ly-side">{children}{list_}</div><div className="ly-body">{panel}</div></> : <>{list_}{panel}</>;
}
