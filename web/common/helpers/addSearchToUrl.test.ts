import assert from 'node:assert/strict';
import { describe, it } from 'node:test';
import { addSearchToUrl } from './addSearchToUrl';

describe('addSearchToUrl', () => {
  it('carries the query string over unchanged', () => {
    assert.equal(
      addSearchToUrl(
        'https://www.equinor.com/careers',
        '?utm_source=x&q=a%20b&flag&tag=1&tag=2',
      ).href,
      'https://www.equinor.com/careers?utm_source=x&q=a%20b&flag&tag=1&tag=2',
    );
  });

  it('leaves the destination alone when the request has no query string', () => {
    assert.equal(
      addSearchToUrl('https://www.equinor.com/careers', '').href,
      'https://www.equinor.com/careers',
    );
    assert.equal(
      addSearchToUrl('https://example.com/page?ref=equinor', '').href,
      'https://example.com/page?ref=equinor',
    );
  });

  it('keeps the parameters of the destination and adds the missing ones', () => {
    assert.equal(
      addSearchToUrl(
        'https://example.com/page?ref=equinor',
        '?ref=other&utm_source=x&tag=1&tag=2',
      ).href,
      'https://example.com/page?ref=equinor&utm_source=x&tag=1&tag=2',
    );
  });
});
