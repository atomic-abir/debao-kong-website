import { notFound } from 'next/navigation';
import { Editor } from '@/components/admin/Editor';
import { docOf, filesOf, rowsOf } from '@/lib/admin/data';
import { blank, DOCS, eachMedia, fieldsOf, isDocKey, type Row } from '@/lib/admin/defs';
import { requireUser } from '@/lib/auth';

export const metadata = { title: 'Edit page' };
export default async function EditDoc({ params }: { params: Promise<{ key: string }> }) {
  await requireUser();
  const { key } = await params;
  if (!isDocKey(key)) notFound();
  const def = DOCS[key], fields = fieldsOf(def), [doc, files, songs, videos] = await Promise.all([docOf(key), filesOf(), rowsOf('songs'), rowsOf('videos')]);
  const initial = Object.fromEntries(Object.entries(blank(fields)).map(([k, v]) => [k, doc[k] ?? v])) as Row, want = new Set<number>(), short = (l: typeof songs) => l.map((r) => ({ id: r.id, title: String(r.title) }));
  eachMedia(fields, initial, (n) => want.add(n));
  return <><h1>{def.title}</h1><Editor key={key} sections={def.sections} initial={initial} files={files.filter((f) => want.has(f.id))} rels={{ songs: short(songs), videos: short(videos) }} target={{ type: 'doc', key }} view={{ home: '/', about: '/about', kungfu: '/kung-fu-soccer', site: '/', legal: '/privacy' }[key]} /></>;
}
