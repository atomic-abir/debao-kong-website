import { NextResponse, type NextRequest } from 'next/server';

function policy(nonce: string) {
  const dev = process.env.NODE_ENV === 'development', { S3_ENDPOINT, S3_ACCESS_KEY_ID, BLOB_STORE_ID, BLOB_READ_WRITE_TOKEN } = process.env;
  // Where the dashboard sends uploads.
  const uploads = S3_ENDPOINT && S3_ACCESS_KEY_ID ? new URL(S3_ENDPOINT).origin : BLOB_STORE_ID || BLOB_READ_WRITE_TOKEN ? 'https://vercel.com' : '';
  return [
    `default-src 'self'`,
    `script-src 'self' 'nonce-${nonce}' 'strict-dynamic'${dev ? " 'unsafe-eval'" : ''}`,
    `style-src 'self' 'unsafe-inline'`,
    `img-src 'self' data: blob: https://i.ytimg.com https://www.google-analytics.com`,
    `font-src 'self'`, `media-src 'self' blob:`,
    `connect-src 'self' https://plausible.io https://*.google-analytics.com https://www.googletagmanager.com ${uploads}`.trim(),
    `frame-src https://www.youtube-nocookie.com https://www.youtube.com`,
    `object-src 'none'`, `base-uri 'self'`, `form-action 'self'`, `frame-ancestors 'none'`,
  ].join('; ');
}

/** English pages live at the root and are served from /en inside the app. Signed-out visitors are sent to the login page; the pages check again. */
export function proxy(req: NextRequest) {
  const { pathname, search } = req.nextUrl;
  if (pathname === '/en' || pathname.startsWith('/en/')) return NextResponse.redirect(new URL((pathname.slice(3) || '/') + search, req.url), 308);
  const admin = pathname === '/admin' || pathname.startsWith('/admin/');
  if (admin && pathname !== '/admin/login' && !req.cookies.has('dk_admin')) return NextResponse.redirect(new URL('/admin/login', req.url));

  const nonce = btoa(crypto.randomUUID()), csp = policy(nonce), headers = new Headers(req.headers);
  headers.set('x-nonce', nonce);
  headers.set('content-security-policy', csp);
  const local = /^\/(bn|zh)(\/|$)/.test(pathname) || admin;
  const res = local ? NextResponse.next({ request: { headers } }) : NextResponse.rewrite(new URL(`/en${pathname === '/' ? '' : pathname}${search}`, req.url), { request: { headers } });
  res.headers.set('content-security-policy', csp);
  if (admin) { res.headers.set('cache-control', 'no-store'); res.headers.set('x-robots-tag', 'noindex'); }
  return res;
}

export const config = { matcher: ['/((?!_next/|api/|media/|fonts/|.*\\.(?:ico|png|jpg|svg|txt|xml|webmanifest)$).*)'] };
