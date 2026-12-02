import DocumentsPane from 'sanity-plugin-documents-pane';
import { IframePreview } from './presentation/IframePreview';
import items from './src/lib/structure';

export default (S, context) =>
  S.list().title('Energyvision').items(items(S, context));

const docsWithRoute = ['page', 'event'];
const previewDocumentTypes = [
  ...docsWithRoute,
  'homePage',
  'news',
  'magazine',
  'newsroom',
  'magazineIndex',
  'localNews',
];
const tagDocTypes = [
  'tag',
  'localNewsTag',
  'countryTag',
  'magazineTag',
  'eventTag',
  'assetTag',
];
const fileDocTypes = ['assetFile', 'videoFile'];

export const defaultDocumentNodeResolver = (S, { schemaType }) => {
  const views = [S.view.form()];

  if (previewDocumentTypes.includes(schemaType)) {
    views.push(S.view.component(IframePreview).title('Preview'));
  }

  if (docsWithRoute.includes(schemaType))
    if (fileDocTypes.includes(schemaType))
      views.push(
        S.view
          .component(DocumentsPane)
          .options({
            query: /* groq */ `*[!(_id in path("drafts.**")) && references($id) && _type in ["news", "event", "page", "magazine"]]`,
            params: { id: `_id` },
            useDraft: false,
          })
          .title('References'),
      );

  if (tagDocTypes.includes(schemaType)) {
    const query =
      schemaType === 'assetTag'
        ? /* groq */ `*[!(_id in path("drafts.**")) && references($id) && _type match "assetFile"]`
        : /* groq */ `*[!(_id in path("drafts.**")) && references($id) && _type in ["news", "localNews", "magazine", "event"]]`;

    const title =
      schemaType === 'assetTag'
        ? 'References'
        : schemaType === 'eventTag'
          ? 'Connected event(s)'
          : 'Connected article(s)';

    views.push(
      S.view
        .component(DocumentsPane)
        .options({
          query: query,
          params: { id: `_id` },
          useDraft: false,
        })
        .title(title),
    );
  }

  return S.document().views(views);
};
