import { getLyrics } from '@/lib/content';

export async function GET(_: Request, { params }: { params: Promise<{ slug: string }> }) {
  const lyrics = await getLyrics((await params).slug);
  return lyrics ? Response.json(lyrics, { headers: { 'cache-control': 'public, max-age=60' } }) : Response.json(null, { status: 404 });
}
