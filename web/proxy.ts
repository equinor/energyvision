import { type NextRequest, NextResponse } from 'next/server';
import createMiddleware from 'next-intl/middleware';
import { addSearchToUrl } from './common/helpers/addSearchToUrl';
import {
  followRedirects,
  type RedirectStep,
} from './common/helpers/followRedirects';
import {
  getExternalRedirectUrl,
  getRedirectUrl,
} from './common/helpers/redirects';
import { routing } from './i18n/routing';
import { defaultLanguage } from './languageConfig';
import archivedNews from './lib/archive/archivedNewsPaths.json';
import { crawlableDomains } from './lib/helpers/domainHelpers';
import { Flags } from './sanity/helpers/datasetHelpers';
import { getLocaleFromIso } from './sanity/helpers/localization';
/* eslint-disable @typescript-eslint/ban-ts-comment */
import { getDnsRedirect } from './sanity/interface/redirects';

const PERMANENT_REDIRECT = 301;
const BAD_REQUEST = 400;
//const TEMPORARY_REDIRECT = 302
// A longer chain is most likely redirects in Sanity pointing at each other, and is not followed
const MAX_REDIRECT_HOPS = 10;
const DOT_HTML = '.html';
const IS_ARCHIVED_NEWS_DOWNLOADS =
  /(en|no)?\/news\/archive\/[0-9]{4}\/[0-9]{2}\/[0-9]{2}\/downloads\/[^/]+\.[a-z]{2,4}$/;
const STATOIL_ENROLLMENT_FORM =
  '/content/dam/statoil/documents/supply-chain/statoil-deposit-enrollment-form.pdf';

const handleI18nRequest = createMiddleware(routing);

let archivedNewsSlugs: Set<string> | undefined;
const isArchivedNews = (slug: string) => {
  archivedNewsSlugs ??= new Set(archivedNews.map((news) => news.slug));
  return archivedNewsSlugs.has(slug);
};

const isArchivedNewsDownload = (pathname: string) =>
  IS_ARCHIVED_NEWS_DOWNLOADS.test(pathname) &&
  (Flags.IS_DEV || Flags.IS_GLOBAL_PROD);

const isStatoilEnrollmentForm = (pathname: string) =>
  pathname.includes(STATOIL_ENROLLMENT_FORM);

/** Redirects permanently and carries the query string of the request over to the destination. */
const permanentRedirect = (destination: string, search: string) =>
  NextResponse.redirect(
    addSearchToUrl(destination, search),
    PERMANENT_REDIRECT,
  );

/** The redirect a request to this host and pathname gets, if any. */
const getRedirectStep = async (
  host: string,
  pathname: string,
  locale: string,
): Promise<RedirectStep | undefined> => {
  // Check if it is a DNS redirect
  const dnsRedirect = getDnsRedirect(host, pathname);
  if (dnsRedirect) {
    return { type: 'dns', url: dnsRedirect };
  }

  // Redirect to www, but only when that is one of the sites' own domains.
  // The host header is not to be trusted with building a redirect for any other host.
  const wwwHost = `www.${host.toLowerCase()}`;
  if (crawlableDomains.includes(wwwHost)) {
    return { type: 'www', host: wwwHost };
  }

  // Redirect external links to news which is now archived if link doesn't exist in Sanity
  if (
    Flags.HAS_ARCHIVED_NEWS &&
    pathname.startsWith('/news') &&
    !pathname.startsWith('/news/archive')
  ) {
    const archivedPath = pathname.replace('news', 'news/archive');
    if (isArchivedNews(archivedPath)) {
      return { type: 'path', pathname: archivedPath };
    }
  }

  // Redirect to the same url lowercased if necessary
  if (
    pathname !== pathname.toLowerCase() &&
    !pathname.includes('/news/archive')
  ) {
    return { type: 'path', pathname: pathname.toLowerCase() };
  }

  // Check if an external redirect exists in sanity
  const externalRedirect = await getExternalRedirectUrl(pathname, locale);
  if (externalRedirect) {
    return { type: 'external', url: externalRedirect.to };
  }

  // Check if an internal redirect exists in sanity
  const redirect = await getRedirectUrl(pathname, locale);
  if (redirect) {
    const redirectLocale = getLocaleFromIso(redirect.lang);
    // The default locale has no prefix, see localePrefix in i18n/routing
    const localePrefix =
      redirectLocale !== defaultLanguage.locale ? `/${redirectLocale}` : '';
    const slug = redirect.to !== '/' ? redirect.to : '';
    return { type: 'path', pathname: `${localePrefix}${slug}` || '/' };
  }

  // Check if pathname ends with .html
  if (pathname.slice(-5) === DOT_HTML) {
    return { type: 'path', pathname: pathname.replace(DOT_HTML, '') };
  }

  return undefined;
};

// Check if a given path exists in Sanity or not
/* const pathExistsInSanity = async (pathname: string): Promise<boolean> => {
  const article = await getDocumentBySlug(pathname)
  return Boolean(article)
} */

export async function proxy(request: NextRequest) {
  const { origin, locale, search } = request.nextUrl;

  let pathname: string;
  try {
    pathname = decodeURI(request.nextUrl.pathname);
  } catch {
    // decodeURI throws on malformed percent-encoding, e.g. /%
    return new NextResponse('Bad Request', { status: BAD_REQUEST });
  }

  // Rewrite the correct path for assets in download section of achived news (older than 2016)
  if (isArchivedNewsDownload(pathname)) {
    const rewrite = pathname.replace(
      pathname,
      `/content/dam/archive-assets${pathname.startsWith('/no') ? '' : '/en'}${pathname}`,
    );

    return NextResponse.rewrite(`${origin}${rewrite}`);
  }

  // Redirect statoil enrollment pdf
  if (isStatoilEnrollmentForm(pathname)) {
    return permanentRedirect(
      `${origin}/where-we-are/us-owner-relations`,
      search,
    );
  }

  // Follow the redirects this request would get one after the other,
  // and answer with a single redirect to where they end up.
  const redirect = await followRedirects({
    host: String(request.headers.get('host')),
    pathname,
    maxHops: MAX_REDIRECT_HOPS,
    getStep: (host, path) => getRedirectStep(host, path, locale),
    // The rewrite and redirect above
    isHandledByCaller: (path) =>
      isArchivedNewsDownload(path) || isStatoilEnrollmentForm(path),
  });

  // DNS redirects only go to our own sites, see getDnsRedirect
  if (redirect.type === 'dns') {
    return permanentRedirect(redirect.url, search);
  }

  // The query string is not passed on: the destination is another site, set by editors in Sanity
  if (redirect.type === 'external') {
    return NextResponse.redirect(redirect.url, PERMANENT_REDIRECT);
  }

  if (redirect.type === 'location') {
    // The origin comes from the Host header, which cannot be trusted. It is only used for redirects
    // within the same host, and Next.js sends those with a relative Location, so the host never
    // reaches the response. That stops if skipProxyUrlNormalize is turned on in next.config.
    const baseUrl = redirect.wwwHost ? `https://${redirect.wwwHost}` : origin;
    return permanentRedirect(`${baseUrl}${redirect.pathname}`, search);
  }

  if (redirect.type === 'loop') {
    // Redirecting would keep the visitor in the loop, so the path is served as it is
    console.error(
      `Redirects for ${pathname} point at each other or form a chain longer than ${MAX_REDIRECT_HOPS}. Check the redirects in Sanity.`,
    );
  }

  return handleI18nRequest(request);
}

export const config = {
  // Matcher values must be string literals, Next analyses them statically at build time.
  matcher: [
    // Match all pathnames except for
    // - … if they start with `/api`, `/_next` or Next dev overlay routes
    // - … static asset files (images, fonts, styles and scripts)
    // if any new api route is added, it should be added to the matcher below. All other nonexistent api url will go into i18n and give 404 error properly
    '/((?!api/draft|api/newsletter-rss|api/revalidate-sanity|api/rss|api/update-algolia-indexes|_next|favicon.ico|__nextjs|__nextjs_original-stack-frame|__nextjs_launch-editor|.well-known|legacy|content/dam/|etc.clientlibs/|sitemap.xml|robots.txt|.*\\.(?:avif|css|eot|gif|ico|jpeg|jpg|js|map|otf|png|svg|ttf|webp|woff|woff2)$).*)',
    // Archived news downloads are rewritten in the proxy whatever their file extension, see IS_ARCHIVED_NEWS_DOWNLOADS
    '/((?:en/|no/)?news/archive/[0-9]{4}/[0-9]{2}/[0-9]{2}/downloads/[^/]+)',
    // Redirected in the proxy, the rest of `/content/dam/` is excluded above
    '/content/dam/statoil/documents/supply-chain/statoil-deposit-enrollment-form.pdf',
  ],
};
