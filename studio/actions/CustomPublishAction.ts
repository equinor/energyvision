import { useToast } from '@sanity/ui/toast';
import { useMemo, useRef, useState } from 'react';
import { useObservable } from 'react-rx';
import { catchError, defer, endWith, map, of, repeat } from 'rxjs';
import {
  type DocumentActionComponent,
  useClient,
  useDocumentStore,
} from 'sanity';
import { useDocumentOperation } from 'sanity/_dangerously_use_private_internals_that_do_not_follow_semver';

const ACTIONS_API_VERSION = '2025-02-19';
const FIRST_PUBLISHED_AT_FIELD_NAME = 'firstPublishedAt';
const LAST_MODIFIED_AT_FIELD_NAME = 'lastModifiedAt';
const VALIDATION_RETRY_DELAY_MS = 3000;

type SetAndPublishActionProps = Parameters<DocumentActionComponent>[0] & {
  originalAction: DocumentActionComponent;
};

function SetAndPublishAction(
  props: SetAndPublishActionProps,
): ReturnType<DocumentActionComponent> {
  const { originalAction } = props;
  const originalResult = originalAction(props);
  const client = useClient({ apiVersion: ACTIONS_API_VERSION });
  const documentStore = useDocumentStore();
  const toast = useToast();
  const [dialogOpen, setDialogOpen] = useState(false);
  const [publishing, setPublishing] = useState(false);
  const publishingRef = useRef(false);
  const validationTargetId = props.draft?._id ?? props.id;
  const validation$ = useMemo(
    () =>
      defer(() =>
        documentStore.pair.validation(validationTargetId, props.type, true, {
          listener: 'document',
        }),
      ).pipe(
        map((status) => ({
          status: 'ready' as const,
          isValidating: status.isValidating,
          hasErrors: status.validation.some((item) => item.level === 'error'),
          revision: status.revision,
        })),
        endWith({ status: 'error' as const }),
        catchError(() => of({ status: 'error' as const })),
        repeat({ delay: VALIDATION_RETRY_DELAY_MS }),
      ),
    [documentStore, props.type, validationTargetId],
  );
  const validation = useObservable(validation$, undefined);
  const validationIsCurrent =
    validation?.status === 'ready' &&
    !validation.isValidating &&
    !validation.hasErrors &&
    validation.revision === props.draft?._rev;

  if (!originalResult) return null;

  const cannotPublish =
    originalResult.disabled ||
    !props.ready ||
    !props.draft ||
    !props.draft._rev ||
    Boolean(props.version) ||
    Boolean(props.transactionSyncLock?.enabled) ||
    !validationIsCurrent;

  return {
    ...originalResult,
    label: 'Publish',
    disabled: cannotPublish || dialogOpen || publishing,
    title:
      validation?.status === 'error'
        ? 'Unable to validate this document. Retrying...'
        : originalResult.title,
    onHandle: () => setDialogOpen(true),
    dialog:
      dialogOpen && props.draft
        ? {
            type: 'confirm',
            message: 'Are you sure you want to publish?',
            onCancel: () => setDialogOpen(false),
            onConfirm: () => {
              if (publishingRef.current) return;
              if (cannotPublish || !props.draft?._rev) {
                toast.push({
                  status: 'error',
                  title: 'Cannot publish',
                  description:
                    'The document or its permissions changed. Close this dialog and try again.',
                });
                return;
              }

              const draft = props.draft;
              const currentTimeStamp = new Date().toISOString();
              publishingRef.current = true;
              setPublishing(true);
              client
                .patch(draft._id)
                .ifRevisionId(draft._rev)
                .setIfMissing({
                  [FIRST_PUBLISHED_AT_FIELD_NAME]: currentTimeStamp,
                })
                .set({ [LAST_MODIFIED_AT_FIELD_NAME]: currentTimeStamp })
                .commit()
                .then((updatedDraft) =>
                  client.action({
                    actionType: 'sanity.action.document.publish',
                    draftId: draft._id,
                    publishedId: props.id,
                    ifDraftRevisionId: updatedDraft._rev,
                    ifPublishedRevisionId: props.published?._rev,
                  }),
                )
                .then(() => setDialogOpen(false))
                .catch((error: unknown) => {
                  toast.push({
                    status: 'error',
                    title: 'Failed to publish',
                    description: `${
                      error instanceof Error ? error.message : String(error)
                    }. Timestamp changes may have been saved to the draft.`,
                  });
                })
                .finally(() => {
                  publishingRef.current = false;
                  setPublishing(false);
                });
            },
          }
        : undefined,
  };
}

export function createSetAndPublishAction(
  originalAction: DocumentActionComponent,
): DocumentActionComponent {
  const setAndPublishAction: DocumentActionComponent = (props) =>
    SetAndPublishAction({ ...props, originalAction });
  setAndPublishAction.action = originalAction.action;
  return setAndPublishAction;
}
