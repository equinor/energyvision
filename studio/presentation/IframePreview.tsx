import {
  urlSearchParamPreviewPathname,
  urlSearchParamPreviewPerspective,
  urlSearchParamPreviewSecret,
} from '@sanity/preview-url-secret/constants';
import { createPreviewSecret } from '@sanity/preview-url-secret/create-secret';
import { Box, Card, Flex, Spinner, Text } from '@sanity/ui';
import { useEffect, useState } from 'react';
import { useClient, useCurrentUser } from 'sanity';
import type { UserViewComponent } from 'sanity/structure';
import { defaultWebLang } from '../languages';
import { getLocaleFromName } from '../src/lib/localization';
import { getPreviewOrigin } from './previewUrl';

const API_VERSION = '2025-02-19';
const ROUTED_DOCUMENT_TYPES = new Set(['page', 'event']);
const DOCUMENT_TYPES_WITH_SLUG = new Set([
  'news',
  'magazine',
  'newsroom',
  'magazineIndex',
  'localNews',
]);

function getLocalizedPath(path: string, language?: string) {
  const normalizedPath = path.startsWith('/') ? path : `/${path}`;

  if (!language || language === defaultWebLang?.iso) {
    return normalizedPath;
  }

  return `/${getLocaleFromName(language)}${normalizedPath}`;
}

async function resolvePreviewPath({
  client,
  documentId,
  documentType,
  language,
  slug,
}: {
  client: ReturnType<typeof useClient>;
  documentId: string;
  documentType?: string;
  language?: string;
  slug?: string;
}) {
  if (documentType === 'homePage') {
    return language && language !== defaultWebLang?.iso
      ? `/${getLocaleFromName(language)}`
      : '/';
  }

  if (documentType && ROUTED_DOCUMENT_TYPES.has(documentType)) {
    const routeSlug = await client.fetch<string | null>(
      /* groq */ `*[_type match "route*" && references($documentId)][0].slug.current`,
      { documentId },
      { perspective: 'drafts' },
    );

    return routeSlug ? getLocalizedPath(routeSlug, language) : null;
  }

  if (documentType && DOCUMENT_TYPES_WITH_SLUG.has(documentType) && slug) {
    return getLocalizedPath(slug, language);
  }

  return null;
}

export const IframePreview: UserViewComponent = ({ document, documentId }) => {
  const client = useClient({ apiVersion: API_VERSION });
  const currentUser = useCurrentUser();
  const [previewUrl, setPreviewUrl] = useState<string>();
  const [error, setError] = useState<string>();

  const documentType = document.displayed._type;
  const language = document.displayed.lang as string | undefined;
  const slug = (document.displayed.slug as { current?: string } | undefined)
    ?.current;

  useEffect(() => {
    let cancelled = false;

    async function preparePreview() {
      setPreviewUrl(undefined);
      setError(undefined);

      try {
        const previewPath = await resolvePreviewPath({
          client,
          documentId,
          documentType,
          language,
          slug,
        });

        if (!previewPath) {
          throw new Error(
            'Publish or connect a route before opening the preview.',
          );
        }

        const previewOrigin = getPreviewOrigin();
        const { secret } = await createPreviewSecret(
          client,
          'document-pane-iframe-preview',
          window.location.href,
          currentUser?.id,
        );
        const url = new URL('/api/draft', previewOrigin);
        url.searchParams.set(urlSearchParamPreviewSecret, secret);
        url.searchParams.set(urlSearchParamPreviewPerspective, 'drafts');
        url.searchParams.set(urlSearchParamPreviewPathname, previewPath);

        if (!cancelled) {
          setPreviewUrl(url.toString());
        }
      } catch (previewError) {
        if (!cancelled) {
          setError(
            previewError instanceof Error
              ? previewError.message
              : 'Unable to prepare the preview.',
          );
        }
      }
    }

    preparePreview();

    return () => {
      cancelled = true;
    };
  }, [client, currentUser?.id, documentId, documentType, language, slug]);

  if (error) {
    return (
      <Card height="fill" padding={4} tone="critical">
        <Text>{error}</Text>
      </Card>
    );
  }

  if (!previewUrl) {
    return (
      <Flex align="center" height="fill" justify="center">
        <Spinner muted />
      </Flex>
    );
  }

  return (
    <Box height="fill" style={{ minHeight: '70vh' }}>
      <iframe
        allow="fullscreen"
        src={previewUrl}
        title="Website preview"
        style={{ border: 0, height: '100%', width: '100%' }}
      />
    </Box>
  );
};
