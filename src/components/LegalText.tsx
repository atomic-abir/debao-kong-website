import { formatDate } from '@/lib/i18n';
import type { Locale } from '@/lib/types';

/** Plain text with "## " headings. No HTML is accepted from the editor. */
export function LegalText({ title, text, updated, updatedLabel, l }: { title: string; text: string; updated: string | null; updatedLabel: string; l: Locale }) {
  return (
    <section className="prose"><h1 className="pt">{title}</h1>{updated && <p className="pend">{updatedLabel}: {formatDate(updated, l)}</p>}
      <article>{text.split(/\n+/).filter((p) => p.trim()).map((p, i) => (p.startsWith('## ') ? <h2 key={i}>{p.slice(3)}</h2> : <p key={i}>{p}</p>))}</article>
    </section>
  );
}
