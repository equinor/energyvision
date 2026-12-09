export type RedirectStep =
  /** To another of our own sites */
  | { type: 'dns'; url: string }
  /** To another site, set by editors */
  | { type: 'external'; url: string }
  | { type: 'www'; host: string }
  | { type: 'path'; pathname: string };

export type RedirectResult =
  | { type: 'none' }
  | { type: 'dns'; url: string }
  | { type: 'external'; url: string }
  /** `wwwHost` is set when the redirect also moves to the www host */
  | { type: 'location'; wwwHost: string | undefined; pathname: string }
  /** The redirects point at each other, or the chain is longer than `maxHops` */
  | { type: 'loop' };

type FollowRedirectsOptions = {
  host: string;
  pathname: string;
  maxHops: number;
  /** The redirect a request to this host and pathname gets, if any */
  getStep: (
    host: string,
    pathname: string,
  ) => Promise<RedirectStep | undefined>;
  /** Paths the caller answers itself once the redirected request comes in */
  isHandledByCaller: (pathname: string) => boolean;
};

/**
 * Follows the redirects a request would get one after the other,
 * so it can be answered with a single redirect to where they end up.
 */
export const followRedirects = async ({
  host,
  pathname,
  maxHops,
  getStep,
  isHandledByCaller,
}: FollowRedirectsOptions): Promise<RedirectResult> => {
  let currentHost = host;
  let currentPathname = pathname;
  let wwwHost: string | undefined;
  let isRedirected = false;
  const visited = new Set([`${host}${pathname}`]);

  for (let hops = 1; ; hops++) {
    if (isRedirected && isHandledByCaller(currentPathname)) break;

    const step = await getStep(currentHost, currentPathname);
    if (!step) break;

    if (step.type === 'dns' || step.type === 'external') return step;

    if (step.type === 'www') {
      currentHost = step.host;
      wwwHost = step.host;
    } else {
      currentPathname = step.pathname;
    }

    const location = `${currentHost}${currentPathname}`;
    if (hops > maxHops || visited.has(location)) return { type: 'loop' };

    visited.add(location);
    isRedirected = true;
  }

  return isRedirected
    ? { type: 'location', wwwHost, pathname: currentPathname }
    : { type: 'none' };
};
