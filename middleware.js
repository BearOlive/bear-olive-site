// One project, two domains.
//   www.bearolive.com.au       English, served from /
//   www.bertrandoliveira.com   French, served from /fr but shown without it: /contact/ is /fr/contact/
// This runs before the files are looked up. A rewrite in vercel.json runs after, so "/" would stay English.
// Try it on any *.vercel.app address: ?site=fr acts as the French domain, ?site=en as the English one, ?site=off stops.
const EN = 'www.bearolive.com.au';
const FR = 'www.bertrandoliveira.com';

// Pages with a French version. Add new ones here.
const FRENCH = ['/', '/contact/', '/courses/', '/financial-score/', '/get-your-map/', '/learn/', '/legacy-map/', '/links/', '/speaking/', '/work-with-me/'];
// Pages that only exist in English.
const ENGLISH_ONLY = ['/castle-on-the-hill/'];

export const config = { matcher: '/((?!img/|video/|files/|fr/files/|.*\\.[^/]*$).*)' };

const go = (url, status, cookie) => {
  const headers = { location: String(url), 'cache-control': status === 308 ? 'public, max-age=3600' : 'no-store' };
  if (cookie) headers['set-cookie'] = cookie;
  return new Response(null, { status, headers });
};

export default function middleware(request) {
  const url = new URL(request.url);
  const host = url.hostname.toLowerCase();
  const test = host.endsWith('.vercel.app');
  let site = host === EN ? 'en' : host === FR ? 'fr' : null;

  if (test) {
    const ask = url.searchParams.get('site');
    if (ask) {
      url.searchParams.delete('site');
      const on = ask === 'fr' || ask === 'en';
      return go(url, 307, 'site=' + (on ? ask : '') + '; Path=/; SameSite=Lax' + (on ? '' : '; Max-Age=0'));
    }
    site = (/(?:^|;\s*)site=(fr|en)(?:;|$)/.exec(request.headers.get('cookie') || '') || [])[1] || null;
  }
  if (!site) return;

  const page = url.pathname.endsWith('/') ? url.pathname : url.pathname + '/';
  const isFr = page.startsWith('/fr/');

  // To the other domain. On a test address, the same address in the other mode.
  const cross = (to, path) => {
    const next = new URL(url);
    next.pathname = path;
    if (test) next.searchParams.set('site', to);
    else next.hostname = to === 'fr' ? FR : EN;
    return go(next, test ? 307 : 308);
  };

  if (site === 'en') return isFr ? cross('fr', page.slice(3)) : undefined;

  if (isFr) {
    url.pathname = page.slice(3);
    return go(url, test ? 307 : 308);
  }
  if (ENGLISH_ONLY.includes(page)) return cross('en', page);
  if (FRENCH.includes(page)) {
    url.pathname = '/fr' + page;
    return new Response(null, { headers: { 'x-middleware-rewrite': String(url) } });
  }
}
