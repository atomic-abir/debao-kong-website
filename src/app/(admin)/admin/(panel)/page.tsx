import Link from 'next/link';
import { missing, newMessages, rowsOf } from '@/lib/admin/data';
import { COLLECTIONS, type Collection } from '@/lib/admin/defs';
import { requireUser } from '@/lib/auth';

export default async function Overview() {
  await requireUser();
  const keys = Object.keys(COLLECTIONS) as Collection[], [n, todo, ...rows] = await Promise.all([newMessages(), missing(), ...keys.map(rowsOf)]);
  return (
    <>
      <h1>Overview</h1>
      <p className="a-lead">{n ? <Link href="/admin/messages">{n} new {n === 1 ? 'message' : 'messages'}</Link> : 'No new messages.'}</p>
      <div className="a-over">
        <section><h2>On the website</h2><dl>{keys.map((k, i) => { const r = rows[i]!, live = r.filter((x) => x.published).length; return <div key={k}><dt><Link href={`/admin/${k}`}>{COLLECTIONS[k].title}</Link></dt><dd>{live}{live !== r.length && <small> and {r.length - live} hidden</small>}</dd></div>; })}</dl></section>
        <section><h2>Still missing</h2>{todo.length ? <><p className="a-note">Visitors see nothing in these places until you fill them in.</p><ul>{todo.map((x) => <li key={x.text}><Link href={x.href}>{x.text}</Link></li>)}</ul></> : <p className="a-note">Everything is filled in.</p>}</section>
      </div>
    </>
  );
}
