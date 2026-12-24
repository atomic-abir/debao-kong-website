'use client';

import Link from 'next/link';
import { useLang } from '@/components/Lang';
import { href } from '@/lib/i18n';

export default function NotFound() {
  const { l, t } = useLang();
  return <div className="page sub"><main id="main"><section className="prose"><h1 className="pt">{t.notFound}</h1><article><p>{t.notFoundText}</p><Link className="btn" href={href(l, '/')}>{t.goHome}</Link></article></section></main></div>;
}
