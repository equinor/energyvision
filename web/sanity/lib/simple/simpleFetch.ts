import { cacheLife, cacheTag } from 'next/cache';
import type { QueryParams } from 'next-sanity';
import type { DefinedFetchType } from 'next-sanity/live';
import { client as simpleClient } from './simpleClient';

export const simpleClientFetch: DefinedFetchType = async ({
  query,
  params = {},
  tags = [],
  perspective = 'published',
  requestTag = 'optimized-fetch',
}) => {
  'use cache: remote';
  cacheLife('max');
  //console.log('Fetching with optimized fetch:', tags);
  cacheTag(...tags);
  const resolvedParams: QueryParams = await params;
  const { result, resultSourceMap } = await simpleClient.fetch(
    query,
    resolvedParams,
    {
      filterResponse: false,
      perspective,
      useCdn: true,
      tag: requestTag,
    },
  );

  return { data: result, sourceMap: resultSourceMap ?? null, tags: tags };
};

export const simpleClientMetadataFetch: DefinedFetchType = async ({
  query,
  params = {},
  tags = [],
  perspective = 'published',
  requestTag = 'optimized-fetch',
}) => {
  'use cache: remote';
  cacheLife('max');
  //console.log('Fetching Meta with optimized fetch:', tags);
  cacheTag(...tags);
  const resolvedParams: QueryParams = await params;
  const { result, resultSourceMap } = await simpleClient.fetch(
    query,
    resolvedParams,
    {
      filterResponse: false,
      perspective,
      useCdn: true,
      tag: requestTag,
    },
  );

  return { data: result, sourceMap: resultSourceMap ?? null, tags: tags };
};
