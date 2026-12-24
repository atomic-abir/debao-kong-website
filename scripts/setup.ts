/* Prepares the database: tables, the supplied content on first run, and the first administrator. Safe to run again. */
import { eq, sql } from 'drizzle-orm';
import { migrate as migrateLite } from 'drizzle-orm/pglite/migrator';
import { migrate as migratePg } from 'drizzle-orm/postgres-js/migrator';
import { randomBytes, randomUUID } from 'node:crypto';
import { existsSync } from 'node:fs';
import { readFile, rm } from 'node:fs/promises';
import path from 'node:path';
import sharp from 'sharp';
import { closeDb, db } from '../src/lib/db';
import * as t from '../src/lib/db/schema';
import { typeForExt } from '../src/lib/file-types';
import { hashPassword, MIN_PASSWORD } from '../src/lib/password';
import { putFile, usesS3 } from '../src/lib/storage-core';
import { ARTIST, documents, FILES, FORMAT, galleryItems, label, scenes, SONG_TEXT, VIDEO_TEXT, YOUTUBE_VIDEO } from './seed-data';

if (existsSync('.env')) process.loadEnvFile('.env');
const DURATIONS: Record<string, number> = { 'xie-xie.mp3': 74.1, 'xie-xie-preview.mp4': 88.84 };

async function migrations() {
  const d = db(), folder = { migrationsFolder: './drizzle' };
  if (process.env.DATABASE_URL) await migratePg(d as unknown as Parameters<typeof migratePg>[0], folder);
  else await migrateLite(d as unknown as Parameters<typeof migrateLite>[0], folder);
}

async function content() {
  const [{ n } = { n: 0 }] = await db().select({ n: sql<number>`count(*)::int` }).from(t.docs);
  if (n > 0) return console.log('Content is already there, left as it is.');

  const ids = new Map<string, number>();
  const rows = await Promise.all(Object.entries(FILES).map(async ([name, f]) => {
    const data = await readFile(path.join('seed/media', name)), ext = path.extname(name).slice(1), type = typeForExt(ext)!;
    const key = `${randomUUID()}.${ext}`, size = type.kind === 'image' ? await sharp(data).metadata() : null;
    await putFile(key, data, type.mime);
    return { name, row: { key, kind: type.kind, name: label(name), mime: type.mime, size: data.length, width: size?.width ?? null, height: size?.height ?? null, duration: DURATIONS[name] ?? null, alt: f.alt, focalX: f.focal?.[0] ?? 50, focalY: f.focal?.[1] ?? 50, focalSet: false } };
  }));

  await db().transaction(async (tx) => {
    for (const { name, row } of rows) {
      const [m] = await tx.insert(t.media).values(row).returning({ id: t.media.id });
      ids.set(name, m!.id);
    }
    const id = (name: string) => { const v = ids.get(name); if (!v) throw new Error(`Missing seed file ${name}`); return v; };
    const [video] = await tx.insert(t.videos).values({
      slug: 'xie-xie', kind: 'music', title: 'XIE XIE', altTitle: '谢谢', description: VIDEO_TEXT, posterId: id('v_bangladesh.jpg'), coverId: id('cinema.jpg'),
      youtubeId: 'mF0qvRLgDRk', fileId: id('xie-xie-preview.mp4'), duration: 88, credits: [ARTIST, FORMAT], scenes: scenes(id), published: true,
    }).returning({ id: t.videos.id });
    const [song] = await tx.insert(t.songs).values({
      slug: 'xie-xie', title: 'XIE XIE', altTitle: '谢谢', description: SONG_TEXT, coverId: id('cover.jpg'), audioId: id('xie-xie.mp3'), videoId: video!.id, credits: [ARTIST],
      links: [{ platform: 'youtube', url: YOUTUBE_VIDEO }], lyrics: { originalLang: 'zh-CN', original: '', romanized: '', en: '', bn: '', zh: '' }, published: true,
    }).returning({ id: t.songs.id });
    await tx.insert(t.gallery).values(galleryItems(id));
    const d = documents(id, song!.id, video!.id);
    d.legal.updated = new Date().toISOString().slice(0, 10);
    await tx.insert(t.docs).values(Object.entries(d).map(([key, data]) => ({ key, data })));
  });
  await rm('.next/cache/fetch-cache', { recursive: true, force: true }); // pages remembered from an earlier database
  console.log(`Added the supplied content and ${rows.length} files (${usesS3() ? 'cloud storage' : 'local folder'}).`);
}

async function administrator() {
  const [{ n } = { n: 0 }] = await db().select({ n: sql<number>`count(*)::int` }).from(t.users);
  const email = process.env.ADMIN_EMAIL?.trim().toLowerCase(), given = process.env.ADMIN_PASSWORD;
  if (n > 0 && !process.argv.includes('--reset-password')) return console.log('An administrator already exists.');
  if (!email) return console.log('No administrator yet. Set ADMIN_EMAIL (and ADMIN_PASSWORD if you like) and run this again.');
  if (given && given.length < MIN_PASSWORD) throw new Error(`ADMIN_PASSWORD needs at least ${MIN_PASSWORD} characters.`);
  // A generated password would stay readable in the build log, so a hosted site needs one that was chosen.
  if (!given && process.env.VERCEL) throw new Error('Set ADMIN_PASSWORD in the project settings, then deploy again.');
  const password = given || randomBytes(15).toString('base64url'), passwordHash = await hashPassword(password);
  const [u] = await db().insert(t.users).values({ email, passwordHash }).onConflictDoUpdate({ target: t.users.email, set: { passwordHash } }).returning({ id: t.users.id });
  await db().delete(t.sessions).where(eq(t.sessions.userId, u!.id));
  console.log(`Administrator ready: ${email}`);
  if (!given) console.log(`Password (shown once, keep it safe): ${password}`);
}

async function main() {
  if (process.env.VERCEL && !usesS3()) throw new Error('Set S3_ENDPOINT, S3_BUCKET, S3_ACCESS_KEY_ID and S3_SECRET_ACCESS_KEY in the project settings, then deploy again.');
  await migrations();
  await content();
  await administrator();
}

main().then(closeDb, async (e) => { console.error(e instanceof Error ? e.message : e); await closeDb(); process.exitCode = 1; });
