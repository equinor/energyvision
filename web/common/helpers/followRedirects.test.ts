import assert from 'node:assert/strict';
import { describe, it } from 'node:test';
import { followRedirects, type RedirectStep } from './followRedirects';

const MAX_HOPS = 4;

/** Redirects keyed on `host + pathname`, falling back to the pathname alone */
const follow = (
  redirects: Record<string, RedirectStep>,
  pathname: string,
  host = 'www.site.test',
  isHandledByCaller: (pathname: string) => boolean = () => false,
) =>
  followRedirects({
    host,
    pathname,
    maxHops: MAX_HOPS,
    getStep: async (stepHost, stepPathname) =>
      redirects[`${stepHost}${stepPathname}`] ?? redirects[stepPathname],
    isHandledByCaller,
  });

const path = (pathname: string): RedirectStep => ({ type: 'path', pathname });

describe('followRedirects', () => {
  it('reports no redirect when the path has none', async () => {
    assert.deepEqual(await follow({}, '/page'), { type: 'none' });
  });

  it('follows a chain to where it ends, including the move to www', async () => {
    const redirects = {
      'site.test/Old.html': { type: 'www', host: 'www.site.test' } as const,
      '/Old.html': path('/old.html'),
      '/old.html': path('/old'),
      '/old': path('/new'),
    };

    assert.deepEqual(await follow(redirects, '/Old.html', 'site.test'), {
      type: 'location',
      wwwHost: 'www.site.test',
      pathname: '/new',
    });
    assert.deepEqual(await follow(redirects, '/old.html'), {
      type: 'location',
      wwwHost: undefined,
      pathname: '/new',
    });
  });

  it('ends at a redirect to another site', async () => {
    const external = { type: 'external', url: 'https://other.test/' } as const;

    assert.deepEqual(
      await follow({ '/Old': path('/old'), '/old': external }, '/Old'),
      external,
    );
  });

  it('reports a loop when redirects point at each other', async () => {
    assert.deepEqual(
      await follow({ '/a': path('/b'), '/b': path('/a') }, '/a'),
      { type: 'loop' },
    );
    assert.deepEqual(await follow({ '/a': path('/a') }, '/a'), {
      type: 'loop',
    });
    // Entered from outside the loop
    assert.deepEqual(
      await follow(
        { '/start': path('/a'), '/a': path('/b'), '/b': path('/a') },
        '/start',
      ),
      { type: 'loop' },
    );
  });

  it('reports a loop when the chain is longer than the limit', async () => {
    const chain = (length: number) =>
      Object.fromEntries(
        Array.from({ length }, (_, index) => [
          `/${index}`,
          path(`/${index + 1}`),
        ]),
      );

    assert.deepEqual(await follow(chain(MAX_HOPS), '/0'), {
      type: 'location',
      wwwHost: undefined,
      pathname: `/${MAX_HOPS}`,
    });
    assert.deepEqual(await follow(chain(MAX_HOPS + 1), '/0'), {
      type: 'loop',
    });
  });

  it('stops at a path the caller handles itself, but not on the first step', async () => {
    const redirects = { '/old': path('/handled'), '/handled': path('/other') };
    const isHandledByCaller = (pathname: string) => pathname === '/handled';

    assert.deepEqual(
      await follow(redirects, '/old', undefined, isHandledByCaller),
      { type: 'location', wwwHost: undefined, pathname: '/handled' },
    );
    assert.deepEqual(
      await follow(redirects, '/handled', undefined, isHandledByCaller),
      { type: 'location', wwwHost: undefined, pathname: '/other' },
    );
  });
});
