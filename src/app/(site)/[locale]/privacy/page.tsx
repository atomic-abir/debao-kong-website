import { LegalText } from '@/components/LegalText';
import { Page } from '@/components/Page';
import { open, type PageProps } from '@/lib/page';
import { pageMeta } from '@/lib/seo';

export async function generateMetadata(props: PageProps) {
  const { l, c, t } = await open(props);
  return pageMeta(c, l, '/privacy', { title: t.privacy });
}
export default async function Legal(props: PageProps) {
  const { l, c, t, x } = await open(props);
  return <Page l={l} className="sub"><LegalText title={t.privacy} text={x(c.docs.legal.privacy)} updated={c.docs.legal.updated} updatedLabel={t.updated} l={l} /></Page>;
}
