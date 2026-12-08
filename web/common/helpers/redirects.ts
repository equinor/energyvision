import { client } from '@/sanity/lib/client';
import {
  type RedirectListItem,
  redirectList,
} from '@/sanity/queries/redirects';
import { createRefreshingCache } from './refreshingCache';

const REDIRECTS_TTL_MS = 5 * 60 * 1000;
const REDIRECTS_RETRY_MS = 30 * 1000;
const REDIRECTS_FETCH_TIMEOUT_MS = 10 * 1000;

type InternalRedirect = { to: string; lang: string | undefined };
type ExternalRedirect = { to: string };

type RedirectLookup = {
  internal: Map<string, InternalRedirect>;
  external: Map<string, ExternalRedirect>;
};

const toRedirectLookup = (items: RedirectListItem[]): RedirectLookup => {
  const lookup: RedirectLookup = { internal: new Map(), external: new Map() };

  for (const { _type, from, to, lang } of items) {
    // A redirect without a target cannot be followed
    if (!to) continue;

    if (_type === 'externalRedirect') {
      if (!lookup.external.has(from)) lookup.external.set(from, { to });
    } else if (!lookup.internal.has(from)) {
      lookup.internal.set(from, { to, lang: lang ?? undefined });
    }
  }

  return lookup;
};

const loadRedirectLookup = async () => {
  const items = await client.fetch<RedirectListItem[]>(
    redirectList,
    {},
    {
      perspective: 'published',
      stega: false,
      tag: 'redirects',
      signal: AbortSignal.timeout(REDIRECTS_FETCH_TIMEOUT_MS),
    },
  );
  return toRedirectLookup(items);
};

// All redirects are kept in memory so that the proxy doesn't query Sanity on every request.
// Changes made in the studio are picked up within REDIRECTS_TTL_MS.
const getRedirectLookup = createRefreshingCache({
  load: loadRedirectLookup,
  ttlMs: REDIRECTS_TTL_MS,
  retryMs: REDIRECTS_RETRY_MS,
  onError: (error) => {
    console.error('Failed to load redirects from Sanity', error);
  },
});

const findRedirect = <T>(
  redirects: Map<string, T> | undefined,
  slug: string,
  locale: string,
) => redirects?.get(slug) ?? redirects?.get(`/${locale}${slug}`);

export const getRedirectUrl = async (slug: string, locale: string) => {
  const lookup = await getRedirectLookup();
  return findRedirect(lookup?.internal, slug, locale);
};

export const getExternalRedirectUrl = async (slug: string, locale: string) => {
  const lookup = await getRedirectLookup();
  return findRedirect(lookup?.external, slug, locale);
};
