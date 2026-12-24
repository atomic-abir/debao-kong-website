'use server';

import { randomUUID } from 'node:crypto';
import { and, eq, inArray, min, max } from 'drizzle-orm';
import { updateTag } from 'next/cache';
import { redirect } from 'next/navigation';
import sharp from 'sharp';
import { z } from 'zod';
import { endOtherSessions, endSession, requireUser, startSession } from '../auth';
import { CONTENT_TAG } from '../content';
import { db } from '../db';
import * as t from '../db/schema';
import { sniff, typeForExt, typeForMime } from '../file-types';
import { checkPassword, hashPassword, MIN_PASSWORD } from '../password';
import { allow, clearLimit, clientIp } from '../rate-limit';
import { deleteFile, fileSize, isKey, putFile, readAll, readHead, signedUpload, usesCloud } from '../storage';
import { filesOf, rowsOf, TABLES, usage, type FileInfo } from './data';
import { COLLECTIONS, DOCS, eachMedia, fieldsOf, isCollection, isDocKey, type Row } from './defs';
import { check, slugify } from './validate';

export type Result = { ok: true; id?: number; data?: Row } | { ok: false; message: string; errors?: Record<string, string> };
const bad = (message: string, errors?: Record<string, string>): Result => ({ ok: false, message, ...(errors ? { errors } : {}) });
const FIX = 'Not saved yet. Please look at the marked fields.';
const Id = z.number().int().positive();

/* ---------- sign in ---------- */
export type LoginState = { message: string; email: string };
let decoy: Promise<string> | null = null;
export async function signIn(_: LoginState, data: FormData): Promise<LoginState> {
  const email = String(data.get('email') ?? '').trim().toLowerCase().slice(0, 200), password = String(data.get('password') ?? '').slice(0, 500), ip = await clientIp();
  const [a, b] = [await allow('login-ip', ip, 30, 15), await allow('login', `${ip}|${email}`, 8, 15)];
  if (!a || !b) return { message: 'Too many tries. Please wait 15 minutes.', email };
  const [u] = await db().select().from(t.users).where(eq(t.users.email, email));
  // An unknown address takes as long as a wrong password, so the answer does not tell which addresses exist.
  const ok = await checkPassword(password, u?.passwordHash ?? await (decoy ??= hashPassword(randomUUID())));
  if (!u || !ok) return { message: 'The email or password is not right.', email };
  await clearLimit('login', `${ip}|${email}`);
  await startSession(u.id);
  redirect('/admin');
}
export async function signOut() { await endSession(); redirect('/admin/login'); }

export async function changePassword(_: { message: string; ok: boolean }, data: FormData) {
  const u = await requireUser(), now = String(data.get('current') ?? '').slice(0, 500), next = String(data.get('next') ?? ''), again = String(data.get('again') ?? '');
  if (!(await allow('password', String(u.id), 8, 15))) return { ok: false, message: 'Too many tries. Please wait 15 minutes.' };
  const [row] = await db().select().from(t.users).where(eq(t.users.id, u.id));
  if (!row || !(await checkPassword(now, row.passwordHash))) return { ok: false, message: 'The current password is not right.' };
  if (next.length < MIN_PASSWORD || next.length > 200) return { ok: false, message: `Use at least ${MIN_PASSWORD} characters.` };
  if (next !== again) return { ok: false, message: 'The two new passwords are not the same.' };
  await db().update(t.users).set({ passwordHash: await hashPassword(next) }).where(eq(t.users.id, u.id));
  await endOtherSessions(u);
  return { ok: true, message: 'Password changed. Other devices are signed out.' };
}

/* ---------- content ---------- */
async function checkFiles(fields: Parameters<typeof eachMedia>[0], data: Row): Promise<Record<string, string>> {
  const want: { id: number; kind: string; path: string }[] = [], errors: Record<string, string> = {};
  eachMedia(fields, data, (id, f, path) => want.push({ id, kind: f.kind, path }));
  if (!want.length) return errors;
  const found = await db().select({ id: t.media.id, kind: t.media.kind, duration: t.media.duration }).from(t.media).where(inArray(t.media.id, [...new Set(want.map((w) => w.id))]));
  for (const w of want) if (found.find((f) => f.id === w.id)?.kind !== w.kind) errors[w.path] = 'This file is no longer there. Choose another one.';
  return errors;
}
const pgCode = (e: unknown): string | undefined => { const x = e as { code?: string; cause?: unknown } | undefined; return x?.code ?? (x?.cause ? pgCode(x.cause) : undefined); };

export async function saveItem(collection: string, id: number | null, value: unknown): Promise<Result> {
  await requireUser();
  if (!isCollection(collection) || (id !== null && !Id.safeParse(id).success)) return bad('This page is out of date. Please reload it.');
  const fields = fieldsOf(COLLECTIONS[collection]), r = check(fields, value);
  if (!r.ok) return bad(FIX, r.errors);
  const data = r.data, errors = await checkFiles(fields, data);
  if ('slug' in data && !data.slug) { data.slug = slugify(String(data.title)); if (!data.slug) errors.slug = 'Please write an address in English letters.'; }
  if (collection === 'videos') {
    if (data.published && !data.youtubeId && !data.fileId) errors.youtubeId = 'Add a YouTube address or a video file before showing it.';
    if (!data.duration && data.fileId) { const [f] = await db().select({ d: t.media.duration }).from(t.media).where(eq(t.media.id, data.fileId as number)); data.duration = f?.d ? Math.floor(f.d) : null; }
  }
  if (Object.keys(errors).length) return bad(FIX, errors);

  const table = TABLES[collection] as typeof t.songs, row = data as unknown as typeof t.songs.$inferInsert;
  try {
    let saved = id;
    if (id === null) {
      const [edge] = await db().select({ lo: min(table.position), hi: max(table.position) }).from(table);
      // New releases come first, new photos last.
      const position = collection === 'gallery' ? (edge?.hi ?? 0) + 1 : (edge?.lo ?? 1) - 1;
      saved = (await db().insert(table).values({ ...row, position }).returning({ id: table.id }))[0]!.id;
    } else {
      const done = await db().update(table).set({ ...row, updatedAt: new Date() }).where(eq(table.id, id)).returning({ id: table.id });
      if (!done.length) return bad('This was deleted in the meantime.');
    }
    updateTag(CONTENT_TAG);
    return { ok: true, id: saved!, data };
  } catch (e) {
    if (pgCode(e) === '23505') return bad(FIX, { slug: 'Another page already uses this address.' });
    if (pgCode(e) === '23503') return bad('Something chosen here was deleted in the meantime. Please reload the page.');
    throw e;
  }
}

export async function saveDoc(key: string, value: unknown): Promise<Result> {
  await requireUser();
  if (!isDocKey(key)) return bad('This page is out of date. Please reload it.');
  const fields = fieldsOf(DOCS[key]), r = check(fields, value);
  if (!r.ok) return bad(FIX, r.errors);
  const errors = await checkFiles(fields, r.data);
  if (Object.keys(errors).length) return bad(FIX, errors);
  await db().insert(t.docs).values({ key, data: r.data }).onConflictDoUpdate({ target: t.docs.key, set: { data: r.data, updatedAt: new Date() } });
  updateTag(CONTENT_TAG);
  return { ok: true, data: r.data };
}

export async function deleteItem(collection: string, id: number): Promise<Result> {
  await requireUser();
  if (!isCollection(collection) || !Id.safeParse(id).success) return bad('This page is out of date. Please reload it.');
  const table = TABLES[collection] as typeof t.songs;
  await db().delete(table).where(eq(table.id, id));
  updateTag(CONTENT_TAG);
  return { ok: true };
}

export async function moveItem(collection: string, id: number, dir: -1 | 1): Promise<Result> {
  await requireUser();
  if (!isCollection(collection)) return bad('This page is out of date. Please reload it.');
  const rows = await rowsOf(collection), i = rows.findIndex((r) => r.id === id), j = i + (dir === 1 ? 1 : -1);
  if (i < 0 || j < 0 || j >= rows.length) return { ok: true };
  [rows[i], rows[j]] = [rows[j]!, rows[i]!];
  const table = TABLES[collection] as typeof t.songs;
  await db().transaction(async (tx) => { for (const [position, r] of rows.entries()) if (r.position !== position) await tx.update(table).set({ position }).where(eq(table.id, r.id)); });
  updateTag(CONTENT_TAG);
  return { ok: true };
}

export async function addPhotos(ids: number[], category: string): Promise<Result> {
  await requireUser();
  const r = z.object({ ids: z.array(Id).min(1).max(100), category: z.enum(['portrait', 'studio', 'place', 'card', 'backstage', 'football']) }).safeParse({ ids, category });
  if (!r.success) return bad('Choose at least one photo.');
  const found = await db().select({ id: t.media.id }).from(t.media).where(and(inArray(t.media.id, r.data.ids), eq(t.media.kind, 'image')));
  const [edge] = await db().select({ hi: max(t.gallery.position) }).from(t.gallery);
  const rows = r.data.ids.filter((id) => found.some((f) => f.id === id)).map((imageId, i) => ({ imageId, category: r.data.category, caption: { en: '', bn: '', zh: '' }, published: true, position: (edge?.hi ?? 0) + 1 + i }));
  if (rows.length) await db().insert(t.gallery).values(rows);
  updateTag(CONTENT_TAG);
  return { ok: true };
}

/* ---------- files ---------- */
export type Target = { ok: true; key: string; url: string; mime: string } | { ok: false; message: string };
const TYPES = 'Use JPG, PNG or WebP for pictures, MP3 or M4A for songs, MP4 or WebM for videos.';

export async function startUpload(mime: string, size: number): Promise<Target> {
  await requireUser();
  const type = typeForMime(String(mime));
  if (!type) return { ok: false, message: `This kind of file cannot be used. ${TYPES}` };
  if (!(size > 0) || size > type.limit) return { ok: false, message: `This file is too large. The limit is ${Math.round(type.limit / 1048576)} MB.` };
  const key = `${randomUUID()}.${type.ext}`;
  return { ok: true, key, mime: type.mime, url: usesCloud() ? await signedUpload(key, type.mime, type.limit) : `/api/admin/upload?key=${key}` };
}

export async function finishUpload(key: string, name: string, duration: number | null): Promise<{ ok: true; file: FileInfo } | { ok: false; message: string }> {
  await requireUser();
  if (!isKey(String(key))) return { ok: false, message: 'The upload did not finish. Please try again.' };
  if ((await db().select({ id: t.media.id }).from(t.media).where(eq(t.media.key, key))).length) return { ok: false, message: 'This file was already added.' };
  const [size, head] = [await fileSize(key), await readHead(key, 32)], expected = typeForExt(key.split('.').pop()!), type = head && sniff(head);
  if (!size || !type || type.kind !== expected?.kind || size > type.limit) { await deleteFile(key); return { ok: false, message: `The file is damaged or is not what its name says. ${TYPES}` }; }

  let row: typeof t.media.$inferInsert = { key, kind: type.kind, name: String(name).slice(0, 200) || 'File', mime: type.mime, size, duration: typeof duration === 'number' && duration > 0 && duration < 1e5 ? duration : null, alt: { en: '', bn: '', zh: '' }, focalX: 50, focalY: 35, focalSet: true };
  if (type.kind === 'image') {
    try {
      // Turned upright, freed of hidden data such as the place a photo was taken, and kept to a size the site can use.
      const img = sharp(await readAll(key) ?? Buffer.alloc(0), { limitInputPixels: 120e6 }).rotate().resize({ width: 3200, height: 3200, fit: 'inside', withoutEnlargement: true });
      const alpha = !(await sharp(await img.clone().png({ compressionLevel: 1 }).toBuffer()).stats()).isOpaque;
      const { data, info } = await (alpha ? img.webp({ quality: 90 }) : img.jpeg({ quality: 88, mozjpeg: true })).toBuffer({ resolveWithObject: true });
      const clean = `${randomUUID()}.${alpha ? 'webp' : 'jpg'}`, mime = alpha ? 'image/webp' : 'image/jpeg';
      await putFile(clean, data, mime);
      await deleteFile(key);
      row = { ...row, key: clean, mime, size: data.length, width: info.width, height: info.height, duration: null };
    } catch (e) { console.error('Picture could not be read', e); await deleteFile(key); return { ok: false, message: 'This picture could not be read. Please save it again as JPG or PNG.' }; }
  } else if (type.ext !== expected!.ext) { await deleteFile(key); return { ok: false, message: `The file is not what its name says. ${TYPES}` }; }
  try {
    const [m] = await db().insert(t.media).values(row).returning();
    updateTag(CONTENT_TAG);
    return { ok: true, file: m as FileInfo };
  } catch (e) { if (pgCode(e) === '23505') return { ok: false, message: 'This file was already added.' }; throw e; }
}

export async function listFiles(kind: FileInfo['kind']): Promise<FileInfo[]> { await requireUser(); return filesOf(kind); }

const FileEdit = z.object({ name: z.string().trim().min(1).max(200), alt: z.object({ en: z.string().trim().max(300), bn: z.string().trim().max(300), zh: z.string().trim().max(300) }), focal: z.object({ x: z.number().int().min(0).max(100), y: z.number().int().min(0).max(100) }).nullable() });
export async function saveFile(id: number, value: unknown): Promise<Result> {
  await requireUser();
  const r = FileEdit.safeParse(value);
  if (!r.success || !Id.safeParse(id).success) return bad('Please give the file a name.');
  const { name, alt, focal } = r.data;
  await db().update(t.media).set({ name, alt, ...(focal ? { focalX: focal.x, focalY: focal.y, focalSet: true } : {}) }).where(eq(t.media.id, id));
  updateTag(CONTENT_TAG);
  return { ok: true };
}
export async function removeFile(id: number): Promise<Result> {
  await requireUser();
  const used = (await usage()).get(id);
  if (used) return bad(`This file is in use: ${used.join(', ')}. Choose another file there first.`);
  try {
    const [m] = await db().delete(t.media).where(eq(t.media.id, id)).returning({ key: t.media.key });
    if (m) await deleteFile(m.key);
  } catch (e) { if (pgCode(e) === '23503') return bad('This file is in use.'); throw e; }
  updateTag(CONTENT_TAG);
  return { ok: true };
}

/* ---------- messages ---------- */
export async function setMessage(id: number, status: 'new' | 'read' | 'archived' | 'delete'): Promise<Result> {
  await requireUser();
  const r = z.enum(['new', 'read', 'archived', 'delete']).safeParse(status);
  if (!r.success || !Id.safeParse(id).success) return bad('This page is out of date. Please reload it.');
  if (r.data === 'delete') await db().delete(t.messages).where(eq(t.messages.id, id));
  else await db().update(t.messages).set({ status: r.data }).where(eq(t.messages.id, id));
  return { ok: true };
}
