import { del, get, head, issueSignedToken, presignUrl, put } from '@vercel/blob';
import { AwsClient } from 'aws4fetch';
import { createWriteStream } from 'node:fs';
import { mkdir, open, rename, rm, stat, writeFile, type FileHandle } from 'node:fs/promises';
import path from 'node:path';
import { Readable, Transform } from 'node:stream';
import { pipeline } from 'node:stream/promises';

export type Range = { start: number; end: number };
export type StoredFile = { body: ReadableStream<Uint8Array>; size: number };

/** Keys are made by the server: "<uuid>.<extension>", nothing else is accepted. */
const KEY = /^[a-z0-9-]{8,64}\.[a-z0-9]{2,5}$/;
export const isKey = (k: string) => KEY.test(k);

const env = process.env;
export const usesS3 = () => Boolean(env.S3_ENDPOINT && env.S3_BUCKET && env.S3_ACCESS_KEY_ID && env.S3_SECRET_ACCESS_KEY);
/** Vercel Blob. Vercel fills in these settings itself when a store is connected to the project. */
export const usesBlob = () => !usesS3() && Boolean(env.BLOB_STORE_ID || env.BLOB_READ_WRITE_TOKEN);
/** Files are kept outside this server, and browsers upload to that place directly. */
export const usesCloud = () => usesS3() || usesBlob();

const root = () => {
  if (env.VERCEL) throw new Error('File storage is not set. Connect a Vercel Blob store to the project, or fill in the S3_ settings.');
  return path.resolve(/* turbopackIgnore: true */ env.STORAGE_DIR || './storage');
};
const checked = (key: string) => {
  if (!isKey(key)) throw new Error('Invalid storage key');
  return key;
};
const file = (key: string) => {
  checked(key);
  return path.join(/* turbopackIgnore: true */ root(), key);
};

const s3 = () => new AwsClient({ accessKeyId: env.S3_ACCESS_KEY_ID!, secretAccessKey: env.S3_SECRET_ACCESS_KEY!, region: env.S3_REGION || 'auto', service: 's3' });
const s3Url = (key: string) => `${env.S3_ENDPOINT!.replace(/\/$/, '')}/${env.S3_BUCKET}/${checked(key)}`;

async function readBlob(key: string, range?: Range): Promise<StoredFile | null> {
  const r = await get(checked(key), { access: 'private', headers: range ? { range: `bytes=${range.start}-${range.end}` } : {} });
  if (r?.statusCode !== 200) return null;
  if (range && !r.headers.get('content-range')) { await r.stream.cancel(); throw new Error('Storage did not send the part that was asked for'); }
  return { body: r.stream, size: range ? range.end - range.start + 1 : r.blob.size };
}

export async function putFile(key: string, data: Buffer, mime: string) {
  if (usesS3()) {
    const r = await s3().fetch(s3Url(key), { method: 'PUT', body: new Uint8Array(data), headers: { 'content-type': mime } });
    if (!r.ok) throw new Error(`Storage refused the file (${r.status})`);
    return;
  }
  if (usesBlob()) { await put(checked(key), data, { access: 'private', contentType: mime, addRandomSuffix: false }); return; }
  await mkdir(root(), { recursive: true });
  await writeFile(file(key), data);
}

/** Local storage only: writes an upload to disk as it arrives and stops at the size limit. */
export async function putStream(key: string, body: ReadableStream<Uint8Array>, limit: number) {
  await mkdir(root(), { recursive: true });
  const target = file(key), part = `${target}.part`;
  let seen = 0;
  const cap = new Transform({
    transform(chunk: Buffer, _enc, cb) {
      seen += chunk.length;
      cb(seen > limit ? new Error('too-large') : null, chunk);
    },
  });
  try {
    await pipeline(Readable.fromWeb(body as Parameters<typeof Readable.fromWeb>[0]), cap, createWriteStream(part));
    await rename(part, target);
  } catch (e) {
    await rm(part, { force: true });
    throw e;
  }
}

export async function fileSize(key: string): Promise<number | null> {
  if (usesS3()) {
    const r = await s3().fetch(s3Url(key), { method: 'HEAD' });
    return r.ok ? Number(r.headers.get('content-length')) : null;
  }
  if (usesBlob()) return head(checked(key)).then((b) => b.size, (e: unknown) => { if (e instanceof Error && e.name === 'BlobNotFoundError') return null; throw e; });
  return stat(file(key)).then((s) => s.size, () => null);
}

export async function readFileRange(key: string, range?: Range): Promise<StoredFile | null> {
  if (usesS3()) {
    const r = await s3().fetch(s3Url(key), { headers: range ? { range: `bytes=${range.start}-${range.end}` } : {} });
    if (!r.ok || !r.body) return null;
    return { body: r.body, size: Number(r.headers.get('content-length')) };
  }
  if (usesBlob()) return readBlob(key, range);
  const size = await fileSize(key);
  if (size === null) return null;
  const start = range?.start ?? 0, total = range ? range.end - start + 1 : size;
  return { body: fileStream(await open(file(key)), start, total), size: total };
}

/** Reads only when the visitor's browser is ready for more, and closes the file when it leaves early, as players do when seeking. */
function fileStream(h: FileHandle, start: number, total: number): ReadableStream<Uint8Array> {
  let sent = 0, gone = false;
  const end = () => { gone = true; return h.close(); };
  return new ReadableStream<Uint8Array>({
    async pull(c) {
      try {
        const { bytesRead, buffer } = await h.read(new Uint8Array(Math.min(262_144, total - sent)), 0, undefined, start + sent);
        if (gone) return;
        sent += bytesRead;
        if (bytesRead) c.enqueue(buffer.subarray(0, bytesRead));
        if (!bytesRead || sent >= total) { await end(); c.close(); }
      } catch (e) { if (!gone) { await end(); c.error(e); } }
    },
    cancel: async () => { if (!gone) await end(); },
  }, { highWaterMark: 1 });
}

export async function readHead(key: string, bytes: number): Promise<Buffer | null> {
  if (usesS3()) {
    const r = await s3().fetch(s3Url(key), { headers: { range: `bytes=0-${bytes - 1}` } });
    return r.ok ? Buffer.from(await r.arrayBuffer()) : null;
  }
  if (usesBlob()) {
    const size = await fileSize(key), f = size ? await readBlob(key, { start: 0, end: Math.min(bytes, size) - 1 }) : null;
    return f ? Buffer.from(await new Response(f.body).arrayBuffer()) : null;
  }
  const h = await open(file(key)).catch(() => null);
  if (!h) return null;
  try {
    const b = Buffer.alloc(bytes);
    const { bytesRead } = await h.read(b, 0, bytes, 0);
    return b.subarray(0, bytesRead);
  } finally { await h.close(); }
}

export async function readAll(key: string): Promise<Buffer | null> {
  const f = await readFileRange(key);
  return f ? Buffer.from(await new Response(f.body).arrayBuffer()) : null;
}

export async function deleteFile(key: string) {
  if (usesS3()) { await s3().fetch(s3Url(key), { method: 'DELETE' }); return; }
  if (usesBlob()) { await del(checked(key)); return; }
  await rm(file(key), { force: true });
}

/** A short-lived address the browser can upload to directly, so large songs never pass through the site's server. */
export async function signedUpload(key: string, mime: string, limit: number): Promise<string> {
  if (usesBlob()) {
    const rules = { pathname: checked(key), validUntil: Date.now() + 900_000, maximumSizeInBytes: limit };
    const token = await issueSignedToken({ ...rules, operations: ['put'] });
    return (await presignUrl(token, { ...rules, operation: 'put', access: 'private', addRandomSuffix: false, allowOverwrite: false })).presignedUrl;
  }
  const url = new URL(s3Url(key));
  url.searchParams.set('X-Amz-Expires', '900');
  const r = await s3().sign(new Request(url, { method: 'PUT', headers: { 'content-type': mime } }), { aws: { signQuery: true, allHeaders: true } });
  return r.url;
}
