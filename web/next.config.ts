let archiveServerHostname = process.env.NEXT_PUBLIC_ARCHIVE_CONTENT_LINK;

// If the variable is missing or evaluates to the literal string "undefined",
// fall back to an empty string so Next.js doesn't crash on local development startup.
if (!archiveServerHostname || archiveServerHostname === 'undefined') {
  archiveServerHostname = '';
}

import path from 'node:path';
import { withSentryConfig } from '@sentry/nextjs/config';
import type { NextConfig } from 'next';
import createNextIntlPlugin from 'next-intl/plugin';
import { crawlableDomains } from './lib/helpers/domainHelpers';
//import { getAllRedirects } from './sanity/interface/redirects'
import securityHeaders from './securityHeaders';

const withNextIntl = createNextIntlPlugin();

// AI crawlers read the HTML without running JavaScript, so they need the metadata in <head>
// instead of streamed into <body>, like the bots Next.js already treats this way.
const AI_CRAWLER_USER_AGENTS = [
  'GPTBot',
  'OAI-SearchBot',
  'ChatGPT-User',
  'ClaudeBot',
  'PerplexityBot',
];

// Setting htmlLimitedBots replaces the default list of Next.js instead of extending it, and Next.js
// has no public export of that list. This is a copy of the default in Next.js 16.4.5, from
// packages/next/src/shared/lib/router/utils/html-bots.ts. Compare it with that file when upgrading Next.js.
const NEXT_DEFAULT_HTML_LIMITED_BOTS =
  /[\w-]+-Google|Google-[\w-]+|Chrome-Lighthouse|Slurp|DuckDuckBot|baiduspider|yandex|sogou|bitlybot|tumblr|vkShare|quora link preview|redditbot|ia_archiver|Bingbot|BingPreview|applebot|facebookexternalhit|facebookcatalog|Twitterbot|LinkedInBot|Slackbot|Discordbot|WhatsApp|SkypeUriPreview|Yeti|googleweblight/i;

const htmlLimitedBots = new RegExp(
  `${NEXT_DEFAULT_HTML_LIMITED_BOTS.source}|${AI_CRAWLER_USER_AGENTS.join('|')}`,
  'i',
);

const useRedisCache =
  process.env.NEXT_PUBLIC_SANITY_DATASET === 'global' &&
  process.env.RADIX_ENVIRONMENT === 'prod';

const sentryConfig = {
  org: 'equinor',
  project: 'equinor-com',
  silent: true,
  //disableLogger: true,
  hideSourceMaps: true,
};

//TODO: Find the Redirect type from config that is not in /dist.
export type ConfigRedirect = {
  source: string;
  destination: string;
  basePath?: false | undefined;
  locale?: false | undefined;
  has?: any[] | undefined;
  missing?: any[];
} & (
  | {
      statusCode?: never;
      permanent: boolean;
    }
  | {
      statusCode: number;
      permanent?: never;
    }
);

const nextConfig: NextConfig = withNextIntl({
  output: 'standalone',
  cacheComponents: true,
  partialPrefetching: true,
  agentRules: false,
  htmlLimitedBots,
  transpilePackages: [
    'require-in-the-middle',
    'import-in-the-middle',
    'next-seo',
  ],
  logging: {
    fetches: {
      fullUrl: true, // shows logs only when using fetch
    },
    browserToTerminal: true,
  },
  ...(useRedisCache && {
    cacheHandlers: {
      remote: require.resolve('./cache-handlers/remote-handler.cjs'),
    },
  }),
  /*turbopack: {
     root: join(__dirname),
    resolveExtensions: ['.mdx', '.tsx', '.ts', '.jsx', '.js', '.json'],
    resolveAlias: {
      //"@repo/typescript-config":"../packages/typescript-config",
      "@energyvision/shared":"../packages/energyvision/*"
    }
  },*/
  images: {
    remotePatterns: [
      {
        protocol: 'https',
        hostname: 'cdn.sanity.io',
      },
      {
        protocol: 'https',
        hostname: 'cdn.equinor.com',
      },
    ],
    contentSecurityPolicy: "default-src 'self'; script-src 'none'; sandbox;",
  },
  async rewrites() {
    return [
      // Archive_Rule: This rule load the archived images from dam
      {
        source: '/content/dam/:slug*',
        destination: `${archiveServerHostname}/content/dam/:slug*`,
      },
      // Archive_Rule: This rule loads the necessary client libraries for old html content
      {
        source: '/etc.clientlibs/:slug*',
        destination: `${archiveServerHostname}/etc.clientlibs/:slug*`,
      },
      {
        source: '/legacy/:slug*',
        destination: `${archiveServerHostname}/:slug*`,
      },
    ].filter((e) => e);
  },
  async headers() {
    return [
      {
        source: '/:path*',
        headers: securityHeaders,
      },
      {
        // Keep every host other than the sites' own www domains out of search engines.
        // Pages already get a robots meta tag from the layout, this also covers files, feeds and redirects.
        source: '/:path*',
        missing: crawlableDomains.map((domain) => ({
          type: 'host' as const,
          // The value is matched as a regular expression
          value: domain.replaceAll('.', '\\.'),
        })),
        headers: [
          {
            key: 'X-Robots-Tag',
            value: 'noindex',
          },
        ],
      },
      {
        source: '/fonts/(.*)',
        headers: [
          {
            key: 'Cache-Control',
            value: 'public, max-age=604800, immutable',
          },
        ],
      },
    ].filter((e) => e);
  },
  // async redirects() {
  //   return await getAllRedirects()
  // },
  env: {
    SC_DISABLE_SPEEDY: 'false',
  },
  outputFileTracingRoot: path.join(__dirname, '../'),
  experimental: {
    optimizePackageImports: ['@equinor/eds-core-react', '@equinor/eds-icons'],
    //externalDir: true,
  },
});

// Only wrap with Sentry if we are building for production
export default process.env.NODE_ENV === 'production' && !process.env.TURBOPACK
  ? withSentryConfig(nextConfig, sentryConfig)
  : nextConfig;
