import { desc } from 'drizzle-orm';
import { FileLibrary } from '@/components/admin/Parts';
import { usage } from '@/lib/admin/data';
import { requireUser } from '@/lib/auth';
import { db } from '@/lib/db';
import { media } from '@/lib/db/schema';

export const metadata = { title: 'Files' };
export default async function Files() {
  await requireUser();
  const [files, used] = await Promise.all([db().select().from(media).orderBy(desc(media.id)), usage()]);
  return <><h1>Files</h1><p className="a-note">Every picture, song and video the site can use. Choose a file to describe it or to set the point that stays in view.</p>
    <FileLibrary files={files.map(({ id, key, kind, name, size, width, height, duration, alt, focalX, focalY }) => ({ id, key, kind, name, size, width, height, duration, alt, focalX, focalY, used: used.get(id) ?? [] }))} /></>;
}
