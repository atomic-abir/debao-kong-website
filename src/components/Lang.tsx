'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { createContext, useContext, useMemo } from 'react';
import { dict, href, LANG_NAME, LANG_SHORT, LANG_TAG, stripLocale, type Dict } from '@/lib/i18n';
import { LOCALES, type Locale } from '@/lib/types';

const Ctx = createContext<{ l: Locale; t: Dict } | null>(null);

export function LangProvider({ locale, children }: { locale: Locale; children: React.ReactNode }) {
  const v = useMemo(() => ({ l: locale, t: dict(locale) }), [locale]);
  return <Ctx value={v}>{children}</Ctx>;
}
export function useLang() {
  const v = useContext(Ctx);
  if (!v) throw new Error('LangProvider is missing');
  return v;
}

export function LangLinks({ full, onPick }: { full?: boolean; onPick?: () => void }) {
  const { l, t } = useLang(), path = stripLocale(usePathname());
  return (
    <div className="langs" role="group" aria-label={t.language}>
      {LOCALES.map((x) => (
        <Link key={x} href={href(x, path)} hrefLang={LANG_TAG[x]} lang={LANG_TAG[x]} aria-label={LANG_NAME[x]} aria-current={x === l ? 'true' : undefined} onClick={onPick} scroll={false}>
          {full ? LANG_NAME[x] : LANG_SHORT[x]}
        </Link>
      ))}
    </div>
  );
}
