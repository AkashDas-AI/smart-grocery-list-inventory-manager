import { useEffect, useState } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { Modal, Button, Input, Select } from '../../../components/ui';
import {
  GROCERY_CATEGORIES,
  GROCERY_UNITS,
  MAX_SHELF_LIFE_DAYS,
  MAX_TAGS_COUNT,
} from '../constants';
import {
  createGroceryItemThunk,
  updateGroceryItemThunk,
  clearGroceryMutationError,
  selectGroceryMutationStatus,
  selectGroceryMutationError,
} from '../../../store/slices/grocerySlice';

const EMPTY_FORM = {
  name: '',
  genericName: '',
  category: '',
  unit: '',
  averageShelfLifeDays: '',
  tags: '',
  barcode: '',
};

function buildInitialForm(item) {
  if (!item) return EMPTY_FORM;
  return {
    name: item.name ?? '',
    genericName: item.genericName ?? '',
    category: item.category ?? '',
    unit: item.unit ?? '',
    averageShelfLifeDays:
      item.averageShelfLifeDays !== null && item.averageShelfLifeDays !== undefined
        ? String(item.averageShelfLifeDays)
        : '',
    tags: Array.isArray(item.tags) ? item.tags.join(', ') : '',
    barcode: item.barcode ?? '',
  };
}

function parseTagsInput(rawTags) {
  const seen = new Set();
  const parsed = [];
  for (const part of rawTags.split(',')) {
    const tag = part.trim().toLowerCase();
    if (!tag || seen.has(tag)) continue;
    seen.add(tag);
    parsed.push(tag);
  }
  return parsed;
}

export function ProductFormModal({
  isOpen,
  onClose,
  initialItem = null,
  onSuccess = null,
}) {
  const dispatch = useDispatch();
  const mutationStatus = useSelector(selectGroceryMutationStatus);
  const serverError = useSelector(selectGroceryMutationError);
  const isSubmitting = mutationStatus === 'submitting';
  const isEditMode = Boolean(initialItem?.id);

  const [form, setForm] = useState(EMPTY_FORM);
  const [errors, setErrors] = useState({});

  useEffect(() => {
    if (isOpen) {
      setForm(buildInitialForm(initialItem));
      setErrors({});
      dispatch(clearGroceryMutationError());
    }
  }, [isOpen, initialItem, dispatch]);

  const handleChange = (field) => (event) => {
    setForm((prev) => ({ ...prev, [field]: event.target.value }));
    if (errors[field]) {
      setErrors((prev) => ({ ...prev, [field]: undefined }));
    }
    if (serverError) {
      dispatch(clearGroceryMutationError());
    }
  };

  const handleClose = () => {
    if (isSubmitting) return;
    setForm(EMPTY_FORM);
    setErrors({});
    dispatch(clearGroceryMutationError());
    onClose();
  };

  const validateAndBuildPayload = () => {
    const nextErrors = {};
    const trimmedName = form.name.trim();
    const trimmedGeneric = form.genericName.trim();
    const trimmedBarcode = form.barcode.trim();
    const trimmedShelfLife = form.averageShelfLifeDays.trim();
    const parsedTags = parseTagsInput(form.tags);

    if (!trimmedName) {
      nextErrors.name = 'Product name is required.';
    } else if (trimmedName.length < 2 || trimmedName.length > 120) {
      nextErrors.name = 'Product name must be between 2 and 120 characters.';
    }

    if (trimmedGeneric.length > 100) {
      nextErrors.genericName = 'Generic name cannot exceed 100 characters.';
    }

    if (!form.category || !GROCERY_CATEGORIES.includes(form.category)) {
      nextErrors.category = 'Please select a valid category.';
    }

    if (!form.unit || !GROCERY_UNITS.includes(form.unit)) {
      nextErrors.unit = 'Please select a valid unit.';
    }

    let shelfLifeValue = null;
    if (trimmedShelfLife !== '') {
      const parsedNum = Number(trimmedShelfLife);
      if (
        !Number.isInteger(parsedNum) ||
        parsedNum < 0 ||
        parsedNum > MAX_SHELF_LIFE_DAYS
      ) {
        nextErrors.averageShelfLifeDays = `Enter an integer between 0 and ${MAX_SHELF_LIFE_DAYS}.`;
      } else {
        shelfLifeValue = parsedNum;
      }
    }

    if (trimmedBarcode && (trimmedBarcode.length < 3 || trimmedBarcode.length > 64)) {
      nextErrors.barcode = 'Barcode must be between 3 and 64 characters.';
    }

    if (parsedTags.length > MAX_TAGS_COUNT) {
      nextErrors.tags = `Cannot assign more than ${MAX_TAGS_COUNT} tags.`;
    } else if (parsedTags.some((tag) => tag.length > 40)) {
      nextErrors.tags = 'Each tag cannot exceed 40 characters.';
    }

    setErrors(nextErrors);
    if (Object.keys(nextErrors).length > 0) {
      return null;
    }

    return {
      name: trimmedName,
      genericName: trimmedGeneric,
      category: form.category,
      unit: form.unit,
      averageShelfLifeDays: shelfLifeValue,
      tags: parsedTags,
      barcode: trimmedBarcode || null,
    };
  };

  const handleSubmit = async (event) => {
    event.preventDefault();
    if (isSubmitting) return;

    const payload = validateAndBuildPayload();
    if (!payload) return;

    const action = isEditMode
      ? await dispatch(
          updateGroceryItemThunk({ id: initialItem.id, payload })
        )
      : await dispatch(createGroceryItemThunk(payload));

    const matched = isEditMode
      ? updateGroceryItemThunk.fulfilled.match(action)
      : createGroceryItemThunk.fulfilled.match(action);

    if (matched) {
      setForm(EMPTY_FORM);
      setErrors({});
      onClose();
      onSuccess?.();
    }
  };

  return (
    <Modal
      isOpen={isOpen}
      onClose={handleClose}
      title={isEditMode ? 'Edit Grocery Product' : 'Add Grocery Product'}
      description="Reusable product catalogue definition shared across inventory and shopping lists."
      footer={
        <>
          <Button variant="outline" onClick={handleClose} disabled={isSubmitting}>
            Cancel
          </Button>
          <Button
            type="submit"
            form="grocery-product-form"
            variant="primary"
            loading={isSubmitting}
          >
            {isEditMode ? 'Save Changes' : 'Create Product'}
          </Button>
        </>
      }
    >
      <form
        id="grocery-product-form"
        onSubmit={handleSubmit}
        noValidate
        className="space-y-4"
      >
        {serverError && (
          <div
            role="alert"
            className="rounded-lg border border-danger-border bg-danger-bg px-3.5 py-2.5 text-sm font-medium text-danger-text"
          >
            {serverError}
          </div>
        )}

        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
          <Input
            label="Product Name *"
            placeholder="e.g., Organic Fuji Apples"
            value={form.name}
            onChange={handleChange('name')}
            error={errors.name}
            disabled={isSubmitting}
          />
          <Input
            label="Generic Name"
            placeholder="e.g., Apple"
            value={form.genericName}
            onChange={handleChange('genericName')}
            error={errors.genericName}
            disabled={isSubmitting}
          />
        </div>

        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
          <Select
            label="Category *"
            placeholder="Select category"
            options={GROCERY_CATEGORIES.map((c) => ({ value: c, label: c }))}
            value={form.category}
            onChange={handleChange('category')}
            error={errors.category}
            disabled={isSubmitting}
          />
          <Select
            label="Unit *"
            placeholder="Select unit"
            options={GROCERY_UNITS.map((u) => ({ value: u, label: u }))}
            value={form.unit}
            onChange={handleChange('unit')}
            error={errors.unit}
            disabled={isSubmitting}
          />
        </div>

        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
          <Input
            label="Avg. Shelf Life (Days)"
            type="number"
            min="0"
            max={String(MAX_SHELF_LIFE_DAYS)}
            step="1"
            placeholder="e.g., 14"
            value={form.averageShelfLifeDays}
            onChange={handleChange('averageShelfLifeDays')}
            error={errors.averageShelfLifeDays}
            disabled={isSubmitting}
          />
          <Input
            label="Barcode (Optional)"
            placeholder="e.g., 8901234500112"
            value={form.barcode}
            onChange={handleChange('barcode')}
            error={errors.barcode}
            disabled={isSubmitting}
          />
        </div>

        <Input
          label="Tags (Comma-separated)"
          placeholder="e.g., fruit, fresh, snack"
          value={form.tags}
          onChange={handleChange('tags')}
          error={errors.tags}
          disabled={isSubmitting}
        />
      </form>
    </Modal>
  );
}

export default ProductFormModal;
