import { CopyIcon } from '@sanity/icons/Copy';
import { useToast } from '@sanity/ui/toast';
import { useCallback } from 'react';
import {
  defineDocumentFieldAction,
  type FormDocumentValue,
  useCopyPaste,
  useGetFormValue,
} from 'sanity';
import { useTranslation } from 'sanity/i18n';

export const copyAction = defineDocumentFieldAction({
  name: 'copyField',
  useAction({ path }) {
    const getFormValue = useGetFormValue();
    const { onCopy } = useCopyPaste();
    const { t } = useTranslation('copy-paste');

    const isDocument = path.length === 0;

    const documentTitle = t(
      'copy-paste.field-action-copy-button.document.title',
    );
    const fieldTitle = t('copy-paste.field-action-copy-button.field.title');
    const title = isDocument ? documentTitle : fieldTitle;
    const toast = useToast();

    const onAction = useCallback(() => {
      if (path.length === 0) {
        toast.push({
          title: 'Cannot copy document',
          description: 'Cannot copy document. Use duplicate instead.',
        });
        return;
      }
      if (path[0] === 'lang') {
        toast.push({
          title: 'Cannot copy language',
          description: 'Copying language is not allowed.',
        });
        return;
      }
      const value = getFormValue([]) as FormDocumentValue;
      onCopy(path, value, {
        context: { source: isDocument ? 'documentFieldAction' : 'fieldAction' },
      });
    }, [path, isDocument, onCopy, getFormValue, toast]);

    return {
      type: 'action',
      icon: CopyIcon,
      onAction,
      title,
    };
  },
});
