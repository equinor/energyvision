import { useMemo } from 'react';
import { useObservable } from 'react-rx';
import { catchError, map, of } from 'rxjs';
import { useDocumentPreviewStore } from 'sanity';
import {
  getTranslation,
  type TranslationValue,
} from '../../helpers/translation';

function isTranslationValue(
  value: unknown,
): value is Pick<TranslationValue, 'language' | 'value'> {
  return (
    typeof value === 'object' &&
    value !== null &&
    (!('language' in value) ||
      value.language === undefined ||
      typeof value.language === 'string') &&
    (!('value' in value) ||
      value.value === undefined ||
      typeof value.value === 'string')
  );
}

export function TagLabel({ documentId }: { documentId: string }) {
  const previewStore = useDocumentPreviewStore();
  const tag$ = useMemo(
    () =>
      previewStore
        .observePaths({ _type: 'reference', _ref: documentId }, [
          'translation',
          'key',
        ])
        .pipe(
          map((value) => {
            const tag = value && typeof value === 'object' ? value : null;
            const translations =
              tag && 'translation' in tag && Array.isArray(tag.translation)
                ? tag.translation.filter(isTranslationValue)
                : undefined;
            const key = tag && 'key' in tag ? tag.key : undefined;
            const keyValue =
              key &&
              typeof key === 'object' &&
              'current' in key &&
              typeof key.current === 'string'
                ? key.current
                : undefined;
            return {
              status: 'ready' as const,
              label: getTranslation(translations) || keyValue || 'Unnamed tag',
            };
          }),
          catchError(() => of({ status: 'error' as const })),
        ),
    [documentId, previewStore],
  );
  const tag = useObservable(tag$, undefined);

  if (!tag) return 'Loading tag';
  return tag.status === 'error' ? 'Unavailable tag' : tag.label;
}
