import Link from 'next/link';
import { AdminNav } from '@/components/admin/Parts';
import { signOut } from '@/lib/admin/actions';
import { newMessages } from '@/lib/admin/data';
import { requireUser } from '@/lib/auth';

export default async function Panel({ children }: { children: React.ReactNode }) {
  const user = await requireUser(), n = await newMessages();
  return (
    <div className="a-shell">
      <aside>
        <p className="a-mark" translate="no">Debao Kong</p>
        <AdminNav groups={[
          { title: 'Today', links: [['/admin', 'Overview'], ['/admin/messages', 'Messages', n]] },
          { title: 'Music and pictures', links: [['/admin/songs', 'Songs'], ['/admin/albums', 'Albums'], ['/admin/videos', 'Videos'], ['/admin/gallery', 'Gallery'], ['/admin/media', 'Files']] },
          { title: 'Pages', links: [['/admin/pages/home', 'Home'], ['/admin/pages/about', 'About'], ['/admin/pages/kungfu', 'Kung Fu Soccer'], ['/admin/pages/legal', 'Legal'], ['/admin/pages/site', 'Site settings']] },
        ]} />
        <div className="a-me"><a href="/" target="_blank" rel="noopener noreferrer">Open the website</a><Link href="/admin/account">Account</Link><form action={signOut}><button type="submit">Sign out</button></form><small>{user.email}</small></div>
      </aside>
      <main>{children}</main>
    </div>
  );
}
