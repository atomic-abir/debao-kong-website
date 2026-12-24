import { count, desc, eq, ne } from 'drizzle-orm';
import Link from 'next/link';
import { MessageButtons } from '@/components/admin/Parts';
import { requireUser } from '@/lib/auth';
import { db } from '@/lib/db';
import { messages } from '@/lib/db/schema';

export const metadata = { title: 'Messages' };
const PER = 30, TOPIC: Record<string, string> = { music: 'Music collaboration', business: 'Business', media: 'Media', booking: 'Booking', other: 'Something else' }, TONGUE: Record<string, string> = { en: 'English', bn: 'Bangla', zh: 'Chinese' };

export default async function Messages({ searchParams }: { searchParams: Promise<{ show?: string; page?: string }> }) {
  await requireUser();
  const { show, page } = await searchParams, archive = show === 'archived', at = Math.min(1e5, Math.max(1, Number.parseInt(page ?? '', 10) || 1)), where = archive ? eq(messages.status, 'archived') : ne(messages.status, 'archived');
  const [rows, [all]] = await Promise.all([db().select().from(messages).where(where).orderBy(desc(messages.id)).limit(PER).offset((at - 1) * PER), db().select({ n: count() }).from(messages).where(where)]);
  const link = (p: number) => `/admin/messages?${archive ? 'show=archived&' : ''}page=${p}`, total = all?.n ?? 0;
  return (
    <>
      <div className="a-top"><h1>Messages</h1><p className="a-row"><Link className="a-btn plain" aria-current={archive ? undefined : 'page'} href="/admin/messages">Inbox</Link><Link className="a-btn plain" aria-current={archive ? 'page' : undefined} href="/admin/messages?show=archived">Archive</Link></p></div>
      {rows.length === 0 && <p className="a-note">{archive ? 'The archive is empty.' : 'No messages yet. Messages from the contact form appear here.'}</p>}
      {rows.map((m) => (
        <article key={m.id} className={`a-msg ${m.status}`}>
          <header><h2>{m.name}</h2><p className="a-note">{TOPIC[m.topic] ?? m.topic}{m.country && `, ${m.country}`}, written in {TONGUE[m.locale] ?? m.locale}, <time dateTime={m.createdAt.toISOString()}>{m.createdAt.toLocaleString('en-GB', { dateStyle: 'medium', timeStyle: 'short', timeZone: 'UTC' })} UTC</time></p></header>
          <p className="a-body">{m.body}</p>
          <div className="a-row"><a className="a-btn" href={`mailto:${encodeURIComponent(m.email)}?subject=${encodeURIComponent('Your message to Debao Kong')}`}>Reply to {m.email}</a><MessageButtons id={m.id} status={m.status} /></div>
        </article>
      ))}
      {total > PER && <p className="a-row">{at > 1 && <Link className="a-btn plain" href={link(at - 1)}>Newer</Link>}{at * PER < total && <Link className="a-btn plain" href={link(at + 1)}>Older</Link>}</p>}
    </>
  );
}
