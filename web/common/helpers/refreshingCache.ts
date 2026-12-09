type RefreshingCacheOptions<T> = {
  load: () => Promise<T>;
  /** How long a loaded value is used before it is refreshed */
  ttlMs: number;
  /** How long to wait before retrying a failed load */
  retryMs: number;
  onError: (error: unknown) => void;
  now?: () => number;
};

/**
 * Keeps the latest loaded value in memory.
 * Only the very first load is awaited by callers. After that the current value is returned
 * straight away and refreshed in the background once it is older than `ttlMs`.
 * A failed load keeps the previous value, `undefined` if there is none, and is retried after `retryMs`.
 */
export const createRefreshingCache = <T>({
  load,
  ttlMs,
  retryMs,
  onError,
  now = Date.now,
}: RefreshingCacheOptions<T>) => {
  let value: T | undefined;
  let hasSettled = false;
  let nextLoadAt = 0;
  let pending: Promise<void> | undefined;

  const refresh = () => {
    pending ??= Promise.resolve()
      .then(load)
      .then((loaded) => {
        value = loaded;
        nextLoadAt = now() + ttlMs;
      })
      .catch((error: unknown) => {
        nextLoadAt = now() + retryMs;
        onError(error);
      })
      .finally(() => {
        hasSettled = true;
        pending = undefined;
      });
    return pending;
  };

  return async (): Promise<T | undefined> => {
    if (now() >= nextLoadAt) {
      const refreshing = refresh();
      if (!hasSettled) {
        await refreshing;
      }
    }
    return value;
  };
};
