import { useState } from 'react';
import { Modal, Button, Input, Select, Badge } from '../../../components/ui';
import {
  DEMO_GROCERY_CATEGORIES,
  DEMO_GROCERY_UNITS,
} from '../data/groceryDemoData';

const INITIAL_FORM = {
  name: '',
  genericName: '',
  category: '',
  unit: '',
  averageShelfLifeDays: '',
  tags: '',
  barcode: '',
};

export function ProductFormModal({ isOpen, onClose }) {
  const [form, setForm] = useState(INITIAL_FORM);
  const [errors, setErrors] = useState({});
  const [previewMessage, setPreviewMessage] = useState('');

  const handleChange = (field) => (event) => {
    setForm((prev) => ({ ...prev, [field]: event.target.value }));
    if (errors[field]) {
      setErrors((prev) => ({ ...prev, [field]: undefined }));
    }
    if (previewMessage) setPreviewMessage('');
  };

  const handleClose = () => {
    setForm(INITIAL_FORM);
    setErrors({});
    setPreviewMessage('');
    onClose();
  };

  const handleSubmit = (event) => {
    event.preventDefault();
    const nextErrors = {};

    if (!form.name.trim()) nextErrors.name = 'Product name is required.';
    if (!form.category) nextErrors.category = 'Category is required.';
    if (!form.unit) nextErrors.unit = 'Unit is required.';

    if (Object.keys(nextErrors).length > 0) {
      setErrors(nextErrors);
      setPreviewMessage('');
      return;
    }

    setErrors({});
    setPreviewMessage(
      'Presentation-only form preview: validation passed, but no product was saved (backend persistence begins in Phase 6).'
    );
  };

  return (
    <Modal
      isOpen={isOpen}
      onClose={handleClose}
      title="Add Product (Preview)"
      description="Reusable product catalogue fields. Presentation-only foundation — no data is persisted."
      footer={
        <>
          <Button variant="outline" onClick={handleClose}>
            Cancel
          </Button>
          <Button type="submit" form="product-preview-form" variant="primary">
            Validate Preview
          </Button>
        </>
      }
    >
      <form id="product-preview-form" onSubmit={handleSubmit} className="space-y-4">
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
          <Input
            label="Product Name *"
            placeholder="e.g., Organic Fuji Apples"
            value={form.name}
            onChange={handleChange('name')}
            error={errors.name}
          />
          <Input
            label="Generic Name"
            placeholder="e.g., Apple"
            value={form.genericName}
            onChange={handleChange('genericName')}
          />
        </div>

        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
          <Select
            label="Category *"
            placeholder="Select category"
            options={DEMO_GROCERY_CATEGORIES.map((c) => ({ value: c, label: c }))}
            value={form.category}
            onChange={handleChange('category')}
            error={errors.category}
          />
          <Select
            label="Unit *"
            placeholder="Select unit"
            options={DEMO_GROCERY_UNITS.map((u) => ({ value: u, label: u }))}
            value={form.unit}
            onChange={handleChange('unit')}
            error={errors.unit}
          />
        </div>

        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
          <Input
            label="Avg. Shelf Life (Days)"
            type="number"
            min="1"
            placeholder="e.g., 14"
            value={form.averageShelfLifeDays}
            onChange={handleChange('averageShelfLifeDays')}
          />
          <Input
            label="Barcode (Optional)"
            placeholder="e.g., 8901234500112"
            value={form.barcode}
            onChange={handleChange('barcode')}
          />
        </div>

        <Input
          label="Tags (Comma-separated)"
          placeholder="e.g., fruit, fresh, snack"
          value={form.tags}
          onChange={handleChange('tags')}
        />

        {previewMessage && (
          <div className="rounded-lg border border-info-border bg-info-bg p-3 text-xs text-info-text">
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

export default ProductFormModal;
