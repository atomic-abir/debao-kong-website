import { typeForExt } from '@/lib/file-types';
import { parseRange } from '@/lib/range';
import { fileSize, isKey, readFileRange } from '@/lib/storage';

/** Songs, videos and pictures. Range support lets browsers seek and lets Safari play at all. A key never changes its content, so it can be cached for good. */
async function serve(req: Request, { params }: { params: Promise<{ key: string }> }, body: boolean) {
  const { key } = await params, type = isKey(key) ? typeForExt(key.split('.').pop()!) : undefined;
  if (!type) return new Response('Not found', { status: 404 });
  const size = await fileSize(key);
  if (size === null) return new Response('Not found', { status: 404 });
  const range = parseRange(req.headers.get('range'), size), headers = new Headers({
    'content-type': type.mime, 'accept-ranges': 'bytes', 'cache-control': 'public, max-age=31536000, immutable', 'content-security-policy': "default-src 'none'; sandbox", 'x-content-type-options': 'nosniff',
  });
  if (range === 'bad') { headers.set('content-range', `bytes */${size}`); headers.delete('cache-control'); return new Response(null, { status: 416, headers }); }
  headers.set('content-length', String(range ? range.end - range.start + 1 : size));
  // Vercel keeps whole pictures near visitors, for a day so that a deleted one does not stay for long.
  if (!range && type.kind === 'image') headers.set('vercel-cdn-cache-control', 'max-age=86400');
  if (range) headers.set('content-range', `bytes ${range.start}-${range.end}/${size}`);
  if (!body) return new Response(null, { status: range ? 206 : 200, headers });
  const file = await readFileRange(key, range ?? undefined);
  return file ? new Response(file.body, { status: range ? 206 : 200, headers }) : new Response('Not found', { status: 404 });
}
type Ctx = { params: Promise<{ key: string }> };
export const GET = (req: Request, ctx: Ctx) => serve(req, ctx, true);
export const HEAD = (req: Request, ctx: Ctx) => serve(req, ctx, false);
