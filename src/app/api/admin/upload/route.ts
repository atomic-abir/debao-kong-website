import { currentUser } from '@/lib/auth';
import { typeForExt } from '@/lib/file-types';
import { fileSize, isKey, putStream, usesCloud } from '@/lib/storage';

/** Receives uploads when files are kept on the server itself. With cloud storage the browser sends them there directly. */
export async function PUT(req: Request) {
  if (!(await currentUser())) return new Response('Sign in first', { status: 401 });
  const key = new URL(req.url).searchParams.get('key') ?? '', type = isKey(key) ? typeForExt(key.split('.').pop()!) : undefined;
  if (usesCloud() || !type || !req.body) return new Response('Not accepted', { status: 400 });
  if (await fileSize(key) !== null) return new Response('Already there', { status: 409 });
  try { await putStream(key, req.body, type.limit); return new Response(null, { status: 204 }); }
  catch (e) { const large = e instanceof Error && e.message === 'too-large'; if (!large) console.error('Upload failed', e); return new Response(large ? 'Too large' : 'Failed', { status: large ? 413 : 500 }); }
}
