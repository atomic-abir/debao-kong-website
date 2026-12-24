import Link from 'next/link';
import { getContent } from '@/lib/content';
import { dict, href, NAV, pick, PLATFORMS } from '@/lib/i18n';
import type { Credit, Locale } from '@/lib/types';
import { BackToTop } from './Controls';
import { Brand, Icon } from './Icon';
import { Pic, type PicSource } from './Pic';

export async function Page({ l, className = '', children }: { l: Locale; className?: string; children: React.ReactNode }) {
  return <div className={`page ${className}`}><main id="main">{children}</main><Footer l={l} /></div>;
}

async function Footer({ l }: { l: Locale }) {
  const c = await getContent(), t = dict(l), s = c.docs.site;
  return (
    <footer className="foot">
      <p className="f-mark" translate="no">Debao Kong</p>
      <p className="f-tag">{pick(s.tagline1, l)} {pick(s.tagline2, l)}</p>
      <nav aria-label={t.footNav}>{NAV.slice(1).map(([p, k]) => <Link key={p} href={href(l, p)}>{t[k]}</Link>)}</nav>
      <div className="f-ic">{s.socials.map((x) => <a key={x.url} href={x.url} target="_blank" rel="noopener noreferrer" aria-label={PLATFORMS[x.platform] ?? x.platform}><Brand n={x.platform} />{!KNOWN.has(x.platform) && (PLATFORMS[x.platform] ?? x.platform)}</a>)}</div>
      {s.emailGeneral && <p className="f-con"><a href={`mailto:${s.emailGeneral}`}>{s.emailGeneral}</a></p>}
      <div className="f-legal"><span>© {new Date().getFullYear()} Debao Kong</span><Link href={href(l, '/privacy')}>{t.privacy}</Link><Link href={href(l, '/terms')}>{t.terms}</Link><BackToTop /></div>
    </footer>
  );
}
const KNOWN = new Set(['youtube', 'facebook', 'instagram', 'tiktok', 'spotify', 'applemusic']);

/** The large link that leads on to the next page. */
export function Next({ to, img, children }: { to: string; img: PicSource | null; children: React.ReactNode }) {
  return <Link className="next" href={to}>{img ? <Pic img={img} alt="" sizes="(max-width:640px) 104px, 210px" focal /> : <span />}<span>{children}</span><Icon n="arrow-right" /></Link>;
}

export function Credits({ list, l, extra }: { list: Credit[]; l: Locale; extra?: [string, string][] }) {
  return <dl className="cred">{[...list.map((x) => [pick(x.role, l), x.name] as const), ...(extra ?? [])].map(([k, v], i) => <div key={i}><dt>{k}</dt><dd>{v}</dd></div>)}</dl>;
}

export const Paragraphs = ({ text, className }: { text: string; className?: string }) => <>{text.split(/\n{2,}/).filter((p) => p.trim()).map((p, i) => <p key={i} className={className}>{p.trim()}</p>)}</>;
