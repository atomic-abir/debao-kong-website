'use client';

import { useLang } from '@/components/Lang';

export default function Failed({ reset }: { error: Error; reset: () => void }) {
  const { t } = useLang();
  return <div className="page sub"><main id="main"><section className="prose"><h1 className="pt">{t.error}</h1><article><button className="btn" type="button" onClick={reset}>{t.retry}</button></article></section></main></div>;
}
