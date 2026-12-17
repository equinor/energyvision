import { useMemo } from 'react';
import { useObservable } from 'react-rx';
import {
  DefaultPreview,
  type SanityDocument,
  type SchemaType,
  useDocumentPreviewStore,
  useSchema,
} from 'sanity';
import { StudioFeedback } from '../../../../components/StudioFeedback';

type DocumentPreviewProps = {
  value: SanityDocument;
  type: string;
};

export default function DocumentPreview(props: DocumentPreviewProps) {
  const schema = useSchema();
  const { type, value } = props;
  const schemaType = schema.get(type);

  if (!schemaType) {
    return <StudioFeedback tone="critical" title="Schema type not found" />;
  }

  return (
    <ResolvedDocumentPreview
      value={value}
      schemaType={schemaType}
      type={type}
    />
  );
}

type ResolvedDocumentPreviewProps = {
  value: SanityDocument;
  schemaType: SchemaType;
  type: string;
};

function ResolvedDocumentPreview({
  value,
  schemaType,
  type,
}: ResolvedDocumentPreviewProps) {
  const previewStore = useDocumentPreviewStore();
  const preview$ = useMemo(
    () => previewStore.observeForPreview(value, schemaType),
    [previewStore, schemaType, value],
  );
  const preview = useObservable(preview$, undefined);

  return (
    <DefaultPreview
      {...(preview?.snapshot ?? {})}
      fallbackTitle={type}
      schemaType={schemaType}
    />
  );
}
