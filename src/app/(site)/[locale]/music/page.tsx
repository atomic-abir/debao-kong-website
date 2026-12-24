import { Library } from '@/components/Library';
import { Page } from '@/components/Page';
import { libraryItems, open, type PageProps } from '@/lib/page';
import { pageMeta } from '@/lib/seo';

export async function generateMetadata(props: PageProps) {
  const { l, c, t } = await open(props);
  return pageMeta(c, l, '/music', { title: t.music, description: t.discover });
}
export default async function Music(props: PageProps) {
  const { l, c } = await open(props);
  return <Page l={l} className="sub"><Library items={libraryItems(c, l)} page /></Page>;
}
