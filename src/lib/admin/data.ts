import 'server-only';
import { asc, count, desc, eq } from 'drizzle-orm';
import { db } from '../db';
import * as t from '../db/schema';
import { COLLECTIONS, DOCS, eachMedia, fieldsOf, type Collection, type DocKey, type Row } from './defs';

export const TABLES = { songs: t.songs, albums: t.albums, videos: t.videos, gallery: t.gallery } as const;
type AnyRow = Row & { id: number; position: number; published: boolean };

/* The four tables share id, position and published; the definitions decide the rest. */
export async function rowsOf(c: Collection): Promise<AnyRow[]> {
  const table = TABLES[c] as typeof t.songs;
  return await db().select().from(table).orderBy(asc(table.position), desc(table.id)) as unknown as AnyRow[];
}
export async function rowOf(c: Collection, id: number): Promise<AnyRow | null> {
  const table = TABLES[c] as typeof t.songs, [row] = await db().select().from(table).where(eq(table.id, id));
  return (row as unknown as AnyRow) ?? null;
}
export async function docOf(key: DocKey): Promise<Row> {
  const [row] = await db().select().from(t.docs).where(eq(t.docs.key, key));
  return (row?.data as Row) ?? {};
}

export type FileInfo = { id: number; key: string; kind: 'image' | 'audio' | 'video'; name: string; size: number; width: number | null; height: number | null; duration: number | null };
const FILE = { id: t.media.id, key: t.media.key, kind: t.media.kind, name: t.media.name, size: t.media.size, width: t.media.width, height: t.media.height, duration: t.media.duration };
export const filesOf = (kind?: FileInfo['kind']): Promise<FileInfo[]> => db().select(FILE).from(t.media).where(kind ? eq(t.media.kind, kind) : undefined).orderBy(desc(t.media.id));

/** Where each file is used, in words, so nothing on the site loses its picture by accident. */
export async function usage(): Promise<Map<number, string[]>> {
  const out = new Map<number, string[]>(), add = (id: number, where: string) => { const l = out.get(id) ?? []; if (!l.includes(where)) l.push(where); out.set(id, l); };
  const names = Object.keys(COLLECTIONS) as Collection[], all = await Promise.all(names.map(rowsOf)), docs = await db().select().from(t.docs);
  names.forEach((c, i) => all[i]!.forEach((r) => eachMedia(fieldsOf(COLLECTIONS[c]), r, (id) => add(id, c === 'gallery' ? 'Gallery' : `${COLLECTIONS[c].title}: ${String(r.title)}`))));
  for (const d of docs) if (Object.hasOwn(DOCS, d.key)) eachMedia(fieldsOf(DOCS[d.key as DocKey]), d.data as Row, (id) => add(id, DOCS[d.key as DocKey].title));
  return out;
}

export const newMessages = async () => (await db().select({ n: count() }).from(t.messages).where(eq(t.messages.status, 'new')))[0]?.n ?? 0;

export type Todo = { text: string; href: string };
/** What the site still waits for. Computed from the content, so an item disappears once it is filled in. */
export async function missing(): Promise<Todo[]> {
  const [songs, videos, home, kungfu, site, files] = await Promise.all([db().select().from(t.songs), db().select().from(t.videos), docOf('home'), docOf('kungfu'), docOf('site'), filesOf('image')]);
  const list: Todo[] = [], add = (yes: boolean, text: string, href: string) => { if (yes) list.push({ text, href }); };
  for (const s of songs) {
    const at = `/admin/songs/${s.id}`, cover = files.find((f) => f.id === s.coverId);
    add(!s.audioId, `${s.title}: song file`, at); add(!s.lyrics.original.trim(), `${s.title}: approved lyrics and translations`, at);
    add(s.credits.length < 2, `${s.title}: credits (composer, lyricist, producer)`, at); add(!s.releaseDate, `${s.title}: release date`, at);
    add(!cover && !s.albumId, `${s.title}: cover`, at); add(Boolean(cover && Math.min(cover.width ?? 0, cover.height ?? 0) < 2000), `${s.title}: official square cover, 3000 × 3000 px`, at);
  }
  for (const v of videos) add(!v.releaseDate, `${v.title} video: publish date (search engines ask for it)`, `/admin/videos/${v.id}`);
  const hero = files.find((f) => f.id === home.heroImageId);
  add(!hero || (hero.height ?? 0) < 1800, 'Home page: larger original of the main portrait, 3000 px or more', '/admin/pages/home');
  add(!(kungfu.rules as unknown[] | undefined)?.length, 'Kung Fu Soccer: official rules', '/admin/pages/kungfu');
  add(!(kungfu.photos as unknown[] | undefined)?.length, 'Kung Fu Soccer: photographs', '/admin/pages/kungfu');
  add(!site.emailGeneral, 'Contact: public email addresses', '/admin/pages/site');
  return list;
}
