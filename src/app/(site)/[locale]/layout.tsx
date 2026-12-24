import type { Viewport } from 'next';
import { headers } from 'next/headers';
import { notFound } from 'next/navigation';
import Script from 'next/script';
import { preload } from 'react-dom';
import { FullFonts } from '@/components/FullFonts';
import { Header } from '@/components/Header';
import { JsonLd } from '@/components/JsonLd';
import { LangProvider } from '@/components/Lang';
import { Player } from '@/components/Player';
import { ShareSheet } from '@/components/Share';
import { getContent, trackOf } from '@/lib/content';
import { dict, isLocale, LANG_TAG } from '@/lib/i18n';
import { pageMeta, personLd, siteLd } from '@/lib/seo';
import '@/styles/fonts.css';
import '@/styles/design.css';
import '@/styles/app.css';

export const viewport: Viewport = { width: 'device-width', initialScale: 1, viewportFit: 'cover', themeColor: '#090909', colorScheme: 'dark' };

export async function generateMetadata({ params }: LayoutProps<'/[locale]'>) {
  const { locale } = await params;
  return isLocale(locale) ? pageMeta(await getContent(), locale, '/', {}) : {};
}

export default async function SiteLayout({ children, params }: LayoutProps<'/[locale]'>) {
  const { locale } = await params;
  if (!isLocale(locale)) notFound();
  const c = await getContent(), t = dict(locale), nonce = (await headers()).get('x-nonce') ?? undefined, { plausibleDomain, gaId } = c.docs.site;
  const tracks = c.songs.flatMap((s) => trackOf(c, s, locale) ?? []);
  preload('/fonts/league-gothic-latin.woff2', { as: 'font', type: 'font/woff2', crossOrigin: 'anonymous' });
  preload('/fonts/manrope-latin.woff2', { as: 'font', type: 'font/woff2', crossOrigin: 'anonymous' });
  return (
    <html lang={LANG_TAG[locale]} className="motion" data-scroll-behavior="smooth" suppressHydrationWarning>
      <body>
        <LangProvider locale={locale}>
          <a className="skip" href="#main">{t.skip}</a>
          <Header />
          <div id="page">{children}</div>
          <Player tracks={tracks} />
          <ShareSheet />
        </LangProvider>
        <FullFonts />
        <JsonLd data={siteLd(locale)} />
        <JsonLd data={personLd(c, locale)} />
        {plausibleDomain && <Script nonce={nonce} src="https://plausible.io/js/script.js" data-domain={plausibleDomain} strategy="afterInteractive" />}
        {gaId && <>
          <Script nonce={nonce} id="ga-start" strategy="afterInteractive">{`window.dataLayer=window.dataLayer||[];window.gtag=function(){dataLayer.push(arguments)};gtag('consent','default',{ad_storage:'denied',ad_user_data:'denied',ad_personalization:'denied',analytics_storage:'denied'});gtag('js',new Date());gtag('config',${JSON.stringify(gaId)});`}</Script>
          <Script nonce={nonce} src={`https://www.googletagmanager.com/gtag/js?id=${encodeURIComponent(gaId)}`} strategy="afterInteractive" />
        </>}
      </body>
    </html>
  );
}
