import { useCallback, useMemo } from 'react';
import { type SanityDocument, useClient } from 'sanity';
import type { UserViewComponent } from 'sanity/structure';
import {
  Iframe,
  type IframeOptions,
  type UrlResolver,
} from 'sanity-plugin-iframe-pane';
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

function isSanityDocument(
  document: Partial<SanityDocument>,
): document is SanityDocument {
  return typeof document._id === 'string' && typeof document._type === 'string';
}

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

    return getLocalizedPath(
      routeSlug ?? `/preview/${encodeURIComponent(documentId)}`,
      language,
    );
  }

  if (documentType && DOCUMENT_TYPES_WITH_SLUG.has(documentType) && slug) {
    return getLocalizedPath(slug, language);
  }

  return null;
}

export const IframePreview: UserViewComponent = ({ document }) => {
  const client = useClient({ apiVersion: API_VERSION });
  const displayedDocument =
    document.draft ??
    document.published ??
    (isSanityDocument(document.displayed) ? document.displayed : null);

  const resolvePreview = useCallback<UrlResolver>(
    async (previewDocument) => {
      if (!previewDocument) return undefined;

      const previewPath = await resolvePreviewPath({
        client,
        documentId: previewDocument._id.replace(/^drafts\./, ''),
        documentType: previewDocument._type,
        language: previewDocument.lang as string | undefined,
        slug: (previewDocument.slug as { current?: string } | undefined)
          ?.current,
      });

      return (
        previewPath ??
        new Error('Publish or connect a route before opening the preview.')
      );
    },
    [client],
  );

  const options = useMemo<IframeOptions>(
    () => ({
      url: {
        origin: getPreviewOrigin(),
        preview: resolvePreview,
        draftMode: '/api/draft',
      },
      showDisplayUrl: true,
      reload: { button: true },
      attributes: { allow: 'fullscreen' },
    }),
    [resolvePreview],
  );

  if (!displayedDocument) return null;

  return (
    <Iframe
      document={{
        displayed: displayedDocument,
        draft: document.draft,
        published: document.published,
      }}
      options={options}
    />
  );
};
