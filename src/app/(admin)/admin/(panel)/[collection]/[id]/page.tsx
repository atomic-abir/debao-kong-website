import Link from 'next/link';
import { notFound } from 'next/navigation';
import { Editor } from '@/components/admin/Editor';
import { filesOf, rowOf, rowsOf } from '@/lib/admin/data';
import { blank, COLLECTIONS, eachMedia, fieldsOf, isCollection, type Collection, type Row } from '@/lib/admin/defs';
import { requireUser } from '@/lib/auth';

export const metadata = { title: 'Edit' };
export default async function Edit({ params }: { params: Promise<{ collection: string; id: string }> }) {
  await requireUser();
  const { collection: c, id } = await params;
  if (!isCollection(c) || !/^(new|[1-9]\d{0,8})$/.test(id)) notFound();
  const def = COLLECTIONS[c], fields = fieldsOf(def), row = id === 'new' ? null : await rowOf(c, Number(id));
  if (id !== 'new' && !row) notFound();
  const initial = Object.fromEntries(Object.entries(blank(fields)).map(([k, v]) => [k, row?.[k] ?? v])) as Row, want = new Set<number>();
  eachMedia(fields, initial, (n) => want.add(n));
  const to = fields.flatMap((f) => (f.type === 'rel' ? [f.to] : [])), [files, ...lists] = await Promise.all([filesOf(), ...to.map(rowsOf)]);
  const rels = Object.fromEntries(to.map((k, i) => [k, lists[i]!.map((r) => ({ id: r.id, title: String(r.title) }))])) as Partial<Record<Collection, { id: number; title: string }[]>>;
  const path = { songs: '/music/', albums: '/albums/', videos: '/videos/', gallery: null }[c];
  return (
    <>
      <p className="a-back"><Link href={`/admin/${c}`}>{def.title}</Link></p>
      <h1>{row ? String(row.title ?? 'Photo') : `New ${def.one}`}</h1>
      <Editor key={id} sections={def.sections} initial={initial} files={files.filter((f) => want.has(f.id))} rels={rels} target={{ type: 'item', collection: c, id: row?.id ?? null, one: def.one }} view={row?.published ? (path ? path + String(row.slug) : '/gallery') : null} />
    </>
  );
}
