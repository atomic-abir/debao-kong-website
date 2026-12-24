import type { Metadata, Viewport } from 'next';
import '@/styles/fonts.css';
import '@/styles/admin.css';

export const metadata: Metadata = { title: { default: 'Dashboard', template: '%s, Debao Kong dashboard' }, robots: { index: false, follow: false } };
export const viewport: Viewport = { width: 'device-width', initialScale: 1, themeColor: '#111', colorScheme: 'dark' };

export default function AdminRoot({ children }: { children: React.ReactNode }) {
  return <html lang="en"><body>{children}</body></html>;
}
