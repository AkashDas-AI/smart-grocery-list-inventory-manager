import { useState } from 'react';
import { Modal, Button, Input, Badge } from '../../../components/ui';

const INITIAL_FORM = {
  title: '',
  notes: '',
};

export function AddShoppingListModal({ isOpen, onClose }) {
  const [form, setForm] = useState(INITIAL_FORM);
  const [errors, setErrors] = useState({});
  const [previewMessage, setPreviewMessage] = useState('');

  const handleClose = () => {
    setForm(INITIAL_FORM);
    setErrors({});
    setPreviewMessage('');
    onClose();
  };

  const handleSubmit = (event) => {
    event.preventDefault();
    if (!form.title.trim()) {
      setErrors({ title: 'Shopping list title is required.' });
      setPreviewMessage('');
      return;
    }

    setErrors({});
    setPreviewMessage(
      `Presentation-only preview: "${form.title.trim()}" validated locally, not saved to backend.`
    );
  };

  return (
    <Modal
      isOpen={isOpen}
      onClose={handleClose}
      title="Create Shopping List (Preview)"
      description="Presentation-only form foundation. Persistence will be implemented in a later phase."
      footer={
        <>
          <Button variant="outline" onClick={handleClose}>
            Cancel
          </Button>
          <Button type="submit" form="add-shopping-list-form" variant="primary">
            Validate Preview
          </Button>
        </>
      }
    >
      <form id="add-shopping-list-form" onSubmit={handleSubmit} className="space-y-4">
        <Input
          label="List Title *"
          placeholder="e.g., Weekly Groceries"
          value={form.title}
          onChange={(e) => {
            setForm((prev) => ({ ...prev, title: e.target.value }));
            if (errors.title) setErrors({});
            if (previewMessage) setPreviewMessage('');
          }}
          error={errors.title}
        />
        <Input
          label="Notes (Optional)"
          placeholder="e.g., Weekend meal prep items"
          value={form.notes}
          onChange={(e) =>
            setForm((prev) => ({ ...prev, notes: e.target.value }))
          }
        />

        {previewMessage && (
          <div
            role="status"
            aria-live="polite"
            className="rounded-lg border border-info-border bg-info-bg p-3 text-xs text-info-text"
          >
            <Badge variant="info" size="sm" className="mb-1">
              Preview Only
            </Badge>
            <p>{previewMessage}</p>
          </div>
        )}
      </form>
    </Modal>
  );
}

export default AddShoppingListModal;
