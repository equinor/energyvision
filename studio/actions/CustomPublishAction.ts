import { useState } from 'react';
import {
  type DocumentActionConfirmDialogProps,
  type DocumentActionProps,
  type SanityDocument,
  useValidationStatus,
} from 'sanity';
import { useDocumentOperation } from 'sanity/_dangerously_use_private_internals_that_do_not_follow_semver';

const FIRST_PUBLISHED_AT_FIELD_NAME = 'firstPublishedAt';
const LAST_MODIFIED_AT_FIELD_NAME = 'lastModifiedAt';

export function SetAndPublishAction(props: DocumentActionProps) {
  const { patch, publish } = useDocumentOperation(props.id, props.type);
  const [dialogOpen, setDialogOpen] = useState(false);

  // Check for validation errors
  const validationStatus = useValidationStatus(
    props.draft?._id ?? props.id, // check the status for draft id specifically.
    props.type,
    true,
  );

  const hasValidationErrors = validationStatus.validation.some(
    (item) => item.level === 'error',
  );

  // check if the document is already published (default publish action is disabled if it is)
  const isDisabled =
    validationStatus.isValidating ||
    hasValidationErrors ||
    Boolean(publish.disabled) ||
    dialogOpen;

  return {
    disabled: isDisabled,
    label: 'Publish',
    onHandle: () => {
      // This will update the button text
      setDialogOpen(true);
    },
    dialog:
      dialogOpen &&
      props.draft &&
      ({
        type: 'confirm',
        onCancel: () => {
          props.onComplete();
          setDialogOpen(false);
        },
        onConfirm: () => {
          const currentTimeStamp = new Date().toISOString();
          patch.execute(
            [
              {
                setIfMissing: {
                  [FIRST_PUBLISHED_AT_FIELD_NAME]: currentTimeStamp,
                },
              },
              { set: { [LAST_MODIFIED_AT_FIELD_NAME]: currentTimeStamp } },
            ],
            props.published as SanityDocument | undefined,
          );
          // Perform the publish
          publish.execute();

          // Signal that the action is completed
          props.onComplete();

          setDialogOpen(false);
        },
        message: 'Are you sure you want to publish?',
      } as DocumentActionConfirmDialogProps),
  };
}
