import assert from 'node:assert/strict';
import { describe, it } from 'node:test';
import { createRefreshingCache } from './refreshingCache';

const TTL_MS = 1000;
const RETRY_MS = 100;

const flushPromises = () => new Promise((resolve) => setImmediate(resolve));

function setup() {
  let time = 0;
  const loads: {
    resolve: (value: string) => void;
    reject: (error: Error) => void;
  }[] = [];
  const errors: unknown[] = [];

  const get = createRefreshingCache<string>({
    load: () =>
      new Promise<string>((resolve, reject) => {
        loads.push({ resolve, reject });
      }),
    ttlMs: TTL_MS,
    retryMs: RETRY_MS,
    onError: (error) => errors.push(error),
    now: () => time,
  });

  return {
    get,
    loads,
    errors,
    advance: (ms: number) => {
      time += ms;
    },
  };
}

describe('createRefreshingCache', () => {
  it('waits for the first load and shares it between concurrent callers', async () => {
    const { get, loads } = setup();

    const first = get();
    const second = get();
    await flushPromises();
    assert.equal(loads.length, 1);

    loads[0].resolve('v1');
    assert.deepEqual(await Promise.all([first, second]), ['v1', 'v1']);
  });

  it('does not reload while the value is fresh', async () => {
    const { get, loads, advance } = setup();
    const first = get();
    await flushPromises();
    loads[0].resolve('v1');
    await first;

    advance(TTL_MS - 1);
    assert.equal(await get(), 'v1');
    await flushPromises();
    assert.equal(loads.length, 1);
  });

  it('returns the stale value straight away while refreshing in the background', async () => {
    const { get, loads, advance } = setup();
    const first = get();
    await flushPromises();
    loads[0].resolve('v1');
    await first;

    advance(TTL_MS);
    assert.equal(await get(), 'v1');
    assert.equal(await get(), 'v1');
    await flushPromises();
    assert.equal(loads.length, 2);

    loads[1].resolve('v2');
    await flushPromises();
    assert.equal(await get(), 'v2');
  });

  it('keeps the previous value when a refresh fails and retries after the retry delay', async () => {
    const { get, loads, errors, advance } = setup();
    const first = get();
    await flushPromises();
    loads[0].resolve('v1');
    await first;

    advance(TTL_MS);
    await get();
    await flushPromises();
    loads[1].reject(new Error('sanity down'));
    await flushPromises();
    assert.equal(errors.length, 1);

    advance(RETRY_MS - 1);
    assert.equal(await get(), 'v1');
    await flushPromises();
    assert.equal(loads.length, 2);

    advance(1);
    assert.equal(await get(), 'v1');
    await flushPromises();
    assert.equal(loads.length, 3);
  });

  it('resolves with undefined when the first load fails and does not block later callers', async () => {
    const { get, loads, errors, advance } = setup();
    const first = get();
    await flushPromises();
    loads[0].reject(new Error('sanity down'));
    assert.equal(await first, undefined);
    assert.equal(errors.length, 1);

    advance(RETRY_MS);
    assert.equal(await get(), undefined);
    await flushPromises();
    assert.equal(loads.length, 2);

    loads[1].resolve('v1');
    await flushPromises();
    assert.equal(await get(), 'v1');
  });
});
