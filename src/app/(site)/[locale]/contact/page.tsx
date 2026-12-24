import { ContactForm } from '@/components/ContactForm';
import { Services } from '@/components/Library';
import { Page } from '@/components/Page';
import { named, open, type PageProps } from '@/lib/page';
import { pageMeta } from '@/lib/seo';

export async function generateMetadata(props: PageProps) {
  const { l, c, t } = await open(props);
  return pageMeta(c, l, '/contact', { title: t.contact, description: t.contactLead });
}
export default async function Contact(props: PageProps) {
  const { l, c, t } = await open(props), s = c.docs.site, mails = ([[t.general, s.emailGeneral], [t.c_booking, s.emailBooking], [t.press, s.emailPress]] as const).filter(([, m]) => m);
  return (
    <Page l={l} className="sub">
      <section className="cp" aria-labelledby="co-h"><h1 className="pt" id="co-h">{t.lets}</h1><ContactForm page /></section>
      <section className="cd">{mails.length > 0 && <dl className="cred">{mails.map(([k, m]) => <div key={k}><dt>{k}</dt><dd><a className="lnk" href={`mailto:${m}`}>{m}</a></dd></div>)}</dl>}<Services links={named(s.socials)} /></section>
    </Page>
  );
}
