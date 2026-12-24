import Image from 'next/image';
import Link from 'next/link';
import { notFound } from 'next/navigation';
import { AddPhotos, MoveButtons } from '@/components/admin/Parts';
import { filesOf, rowsOf } from '@/lib/admin/data';
import { COLLECTIONS, fieldsOf, isCollection, type Row } from '@/lib/admin/defs';
import { requireUser } from '@/lib/auth';

type Props = { params: Promise<{ collection: string }> };
export async function generateMetadata({ params }: Props) { const c = (await params).collection; return { title: isCollection(c) ? COLLECTIONS[c].title : 'Not found' }; }

export default async function List({ params }: Props) {
  await requireUser();
  const { collection: c } = await params;
  if (!isCollection(c)) notFound();
  const def = COLLECTIONS[c], [rows, files] = await Promise.all([rowsOf(c), filesOf('image')]), group = fieldsOf(def).find((f) => f.name === 'category');
  const groups = group?.type === 'select' ? group.options : [];
  return (
    <>
      <div className="a-top"><div><h1>{def.title}</h1>{def.intro && <p className="a-note">{def.intro}</p>}</div>{c === 'gallery' ? <AddPhotos groups={groups} /> : <Link className="a-btn main" href={`/admin/${c}/new`}>New {def.one}</Link>}</div>
      {rows.length === 0 ? <p className="a-note">Nothing here yet.</p> : <ul className="a-rows">{rows.map((r, i) => {
        const pic = files.find((f) => f.id === (r.coverId ?? r.posterId ?? r.imageId)), caption = (r.caption as Row | undefined)?.en, name = String(r.title ?? (caption || pic?.name || 'Photo'));
        return <li key={r.id}>{pic ? <Image src={`/media/${pic.key}`} alt="" width={pic.width!} height={pic.height!} sizes="120px" /> : <span className="a-kind">No picture</span>}
          <Link href={`/admin/${c}/${r.id}`}>{name}</Link><span className="a-note">{c === 'gallery' ? groups.find(([k]) => k === r.category)?.[1] : String(r.releaseDate ?? '')}</span><span className={r.published ? 'a-on' : 'a-off'}>{r.published ? 'On the website' : 'Hidden'}</span>
          <MoveButtons collection={c} id={r.id} name={name} first={i === 0} last={i === rows.length - 1} /></li>;
      })}</ul>}
    </>
  );
}
