'use client';

import { useEffect, useRef, useState } from 'react';
import { renderSVG } from 'uqr';
import { track } from '@/lib/events';
import { Icon } from './Icon';
import { useLang } from './Lang';
import { Pic, type PicSource } from './Pic';

export type ShareTarget = { title: string; by: string; path: string; cover: PicSource | null };
export const openShare = (t: ShareTarget) => window.dispatchEvent(new CustomEvent('dk:share', { detail: t }));

/** The five ways to share. Used on the song page and inside the share sheet. */
export function ShareList({ target }: { target: ShareTarget }) {
  const { t } = useLang(), [note, setNote] = useState(''), [qr, setQr] = useState('');
  const url = () => new URL(target.path, location.origin).href, text = `${target.title}, ${target.by}`;
  const said = (via: string) => track('share', { via, page: target.path });
  const open = (via: string, to: string) => { said(via); window.open(to, '_blank', 'noopener,noreferrer'); };
  const copy = async () => {
    said('copy');
    try { await navigator.clipboard.writeText(url()); setNote(t.copied); } catch { setNote(`${t.copyFail} ${url()}`); }
  };
  return (
    <>
      <ul className="shr">
        <li><button type="button" onClick={copy}>{t.copy}</button></li>
        <li><button type="button" onClick={() => open('whatsapp', `https://wa.me/?text=${encodeURIComponent(`${text} ${url()}`)}`)}>WhatsApp</button></li>
        <li><button type="button" onClick={() => open('facebook', `https://www.facebook.com/sharer/sharer.php?u=${encodeURIComponent(url())}`)}>Facebook</button></li>
        <li><button type="button" aria-expanded={Boolean(qr)} onClick={() => { said('wechat'); setQr(qr ? '' : renderSVG(url(), { border: 1 })); }}>{t.wechat}</button>
          {qr && <div><p className="pend">{t.wechatHelp}</p><div className="qr" role="img" aria-label={t.wechatHelp} dangerouslySetInnerHTML={{ __html: qr }} /></div>}</li>
        <li><button type="button" onClick={() => { said('email'); location.href = `mailto:?subject=${encodeURIComponent(text)}&body=${encodeURIComponent(url())}`; }}>{t.email}</button></li>
      </ul>
      <p className="pend" role="status">{note}</p>
    </>
  );
}

export function ShareSheet() {
  const { t } = useLang(), ref = useRef<HTMLDialogElement>(null), [target, setTarget] = useState<ShareTarget | null>(null), [n, setN] = useState(0);
  useEffect(() => {
    const open = (e: Event) => { setTarget((e as CustomEvent<ShareTarget>).detail); setN((x) => x + 1); ref.current?.showModal(); };
    window.addEventListener('dk:share', open);
    return () => window.removeEventListener('dk:share', open);
  }, []);
  const close = () => ref.current?.close();
  return (
    <dialog ref={ref} className="sheet" aria-label={target ? `${t.share}: ${target.title}` : t.share} onClick={(e) => { if (e.target === e.currentTarget) close(); }}>
      {target && <>
        <div className="sh-top">
          {target.cover && <Pic img={target.cover} alt="" sizes="64px" />}
          <p><b>{target.title}</b><em>{target.by}</em></p>
          <button className="ib" type="button" aria-label={t.close} onClick={close}><Icon n="x" /></button>
        </div>
        <ShareList key={n} target={target} />
      </>}
    </dialog>
  );
}
