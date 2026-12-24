'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { useEffect, useRef, useState } from 'react';
import { href, NAV, stripLocale } from '@/lib/i18n';
import { Icon } from './Icon';
import { LangLinks, useLang } from './Lang';


export function Header() {
  const { l, t } = useLang(), path = stripLocale(usePathname());
  const [open, setOpen] = useState(false), opener = useRef<HTMLButtonElement>(null), closer = useRef<HTMLButtonElement>(null);
  const active = (p: string) => (p === '/' ? path === '/' : path === p || path.startsWith(`${p}/`) || (p === '/music' && path.startsWith('/albums')));
  const close = () => { setOpen(false); opener.current?.focus(); };

  useEffect(() => {
    const root = document.documentElement, page = document.getElementById('page');
    root.classList.toggle('menu-open', open);
    page?.toggleAttribute('inert', open);
    if (!open) return;
    closer.current?.focus();
    const esc = (e: KeyboardEvent) => { if (e.key === 'Escape') { setOpen(false); opener.current?.focus(); } };
    document.addEventListener('keydown', esc);
    return () => { document.removeEventListener('keydown', esc); root.classList.remove('menu-open'); page?.removeAttribute('inert'); };
  }, [open]);

  const links = (pick?: () => void) => NAV.map(([p, k]) => <Link key={p} href={href(l, p)} aria-current={active(p) ? 'page' : undefined} onClick={pick}>{t[k]}</Link>);
  return (
    <>
      <header className="head">
        <Link className="mark" href={href(l, '/')} translate="no">Debao Kong</Link>
        <nav className="nav" aria-label={t.mainNav}>{links()}</nav>
        <LangLinks />
        <button ref={opener} className="ib menu-btn" type="button" aria-label={t.menu} aria-expanded={open} aria-controls="menu" onClick={() => setOpen(true)}><Icon n="list" /></button>
      </header>
      <div className="menu" id="menu" role="dialog" aria-modal="true" aria-label={t.menu}>
        <button ref={closer} className="ib" type="button" aria-label={t.closeMenu} onClick={close}><Icon n="x" /></button>
        <nav aria-label={t.mainNav}>{links(() => setOpen(false))}</nav>
        <LangLinks full onPick={() => setOpen(false)} />
      </div>
    </>
  );
}
