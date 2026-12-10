import { Alert } from './Alert.jsx';
import { Button } from './Button.jsx';
import { Modal } from './Modal.jsx';

/**
 * "Are you sure?" dialog for destructive actions. Uses role="alertdialog" so screen
 * readers announce it as needing a decision. Shows `error` if the action failed.
 */
export function ConfirmDialog({
  title,
  children,
  confirmLabel,
  cancelLabel = 'Cancel',
  onConfirm,
  onCancel,
  loading = false,
  error,
}) {
  return (
    <Modal
      role="alertdialog"
      size="sm"
      title={title}
      onClose={onCancel}
      footer={
        <>
          <Button variant="secondary" onClick={onCancel}>
            {cancelLabel}
          </Button>
          <Button variant="danger" loading={loading} onClick={onConfirm}>
            {confirmLabel}
          </Button>
        </>
      }
    >
      <p className="text-body-lg text-on-surface-muted">{children}</p>
      {error && <Alert>{error.message}</Alert>}
    </Modal>
  );
}
