import { useCallback, useEffect, useState } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { Modal, Button, Input, Select, Spinner } from '../../../components/ui';
import { fetchGroceryItems } from '../../../services/groceryService.js';
import {
  STORAGE_LOCATIONS,
  MAX_QUANTITY,
  MAX_PURCHASE_PRICE,
} from '../constants';
import {
  createInventoryItemThunk,
  updateInventoryItemThunk,
  clearInventoryMutationError,
  selectInventoryMutationStatus,
  selectInventoryMutationError,
} from '../../../store/slices/inventorySlice.js';

const EMPTY_FORM = {
  productId: '',
  quantity: '',
  minimumStock: '0',
  storageLocation: '',
  purchasePrice: '',
  expiryDate: '',
};

function buildInitialForm(item) {
  if (!item) return EMPTY_FORM;
  return {
    productId: item.productId ?? '',
    quantity: item.quantity !== undefined && item.quantity !== null ? String(item.quantity) : '0',
    minimumStock:
      item.minimumStock !== undefined && item.minimumStock !== null
        ? String(item.minimumStock)
        : '0',
    storageLocation: item.storageLocation ?? '',
    purchasePrice:
      item.purchasePrice !== null && item.purchasePrice !== undefined
        ? String(item.purchasePrice)
        : '',
    expiryDate: item.expiryDate ?? '',
  };
}

export function InventoryFormModal({
  isOpen,
  onClose,
  initialItem = null,
  onSuccess = null,
}) {
  const dispatch = useDispatch();
  const mutationStatus = useSelector(selectInventoryMutationStatus);
  const serverError = useSelector(selectInventoryMutationError);
  const isSubmitting = mutationStatus === 'submitting';
  const isEditMode = Boolean(initialItem?.id);

  const [form, setForm] = useState(EMPTY_FORM);
  const [errors, setErrors] = useState({});
  const [products, setProducts] = useState([]);
  const [productsLoading, setProductsLoading] = useState(false);
  const [productsError, setProductsError] = useState(null);

  const loadProducts = useCallback(async () => {
    setProductsLoading(true);
    setProductsError(null);
    try {
      const data = await fetchGroceryItems({ page: 1, limit: 100 });
      setProducts(data?.items ?? []);
    } catch (error) {
      setProductsError(
        error?.message || 'Unable to load grocery catalogue products.'
      );
    } finally {
      setProductsLoading(false);
    }
  }, []);

  useEffect(() => {
    if (isOpen) {
      setForm(buildInitialForm(initialItem));
      setErrors({});
      dispatch(clearInventoryMutationError());
      if (!isEditMode) {
        loadProducts();
      }
    }
  }, [isOpen, initialItem, isEditMode, dispatch, loadProducts]);

  const handleChange = (field) => (event) => {
    setForm((prev) => ({ ...prev, [field]: event.target.value }));
    if (errors[field]) {
      setErrors((prev) => ({ ...prev, [field]: undefined }));
    }
    if (serverError) {
      dispatch(clearInventoryMutationError());
    }
  };

  const handleClose = () => {
    if (isSubmitting) return;
    setForm(EMPTY_FORM);
    setErrors({});
    dispatch(clearInventoryMutationError());
    onClose();
  };

  const validateAndBuildPayload = () => {
    const nextErrors = {};

    if (!isEditMode && !form.productId) {
      nextErrors.productId = 'Please select a catalogue product.';
    }

    const rawQty = form.quantity.trim();
    const qtyNum = Number(rawQty);
    if (rawQty === '' || !Number.isFinite(qtyNum) || qtyNum < 0 || qtyNum > MAX_QUANTITY) {
      nextErrors.quantity = `Quantity must be a number between 0 and ${MAX_QUANTITY}.`;
    }

    const rawMin = form.minimumStock.trim();
    const minNum = rawMin === '' ? 0 : Number(rawMin);
    if (!Number.isFinite(minNum) || minNum < 0 || minNum > MAX_QUANTITY) {
      nextErrors.minimumStock = `Minimum stock must be between 0 and ${MAX_QUANTITY}.`;
    }

    if (!form.storageLocation || !STORAGE_LOCATIONS.includes(form.storageLocation)) {
      nextErrors.storageLocation = 'Please select a valid storage location.';
    }

    const rawPrice = form.purchasePrice.trim();
    let priceValue = null;
    if (rawPrice !== '') {
      const priceNum = Number(rawPrice);
      if (
        !Number.isFinite(priceNum) ||
        priceNum < 0 ||
        priceNum > MAX_PURCHASE_PRICE
      ) {
        nextErrors.purchasePrice = `Total price must be between 0 and ${MAX_PURCHASE_PRICE}.`;
      } else {
        priceValue = priceNum;
      }
    }

    const rawExpiry = form.expiryDate.trim();
    if (rawExpiry && !/^\d{4}-\d{2}-\d{2}$/.test(rawExpiry)) {
      nextErrors.expiryDate = 'Expiry date must use YYYY-MM-DD format.';
    }

    setErrors(nextErrors);
    if (Object.keys(nextErrors).length > 0) {
      return null;
    }

    const payload = {
      quantity: qtyNum,
      minimumStock: minNum,
      storageLocation: form.storageLocation,
      purchasePrice: priceValue,
      expiryDate: rawExpiry || null,
    };

    if (!isEditMode) {
      payload.productId = form.productId;
    }

    return payload;
  };

  const handleSubmit = async (event) => {
    event.preventDefault();
    if (isSubmitting) return;

    const payload = validateAndBuildPayload();
    if (!payload) return;

    const action = isEditMode
      ? await dispatch(
          updateInventoryItemThunk({ id: initialItem.id, payload })
        )
      : await dispatch(createInventoryItemThunk(payload));

    const matched = isEditMode
      ? updateInventoryItemThunk.fulfilled.match(action)
      : createInventoryItemThunk.fulfilled.match(action);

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
      title={isEditMode ? 'Edit Inventory Record' : 'Add Inventory Stock'}
      description="Track user-specific quantity, storage location, purchase price, and expiry date."
      footer={
        <>
          <Button variant="outline" onClick={handleClose} disabled={isSubmitting}>
            Cancel
          </Button>
          <Button
            type="submit"
            form="inventory-record-form"
            variant="primary"
            loading={isSubmitting}
            disabled={!isEditMode && (productsLoading || Boolean(productsError))}
          >
            {isEditMode ? 'Save Changes' : 'Add to Inventory'}
          </Button>
        </>
      }
    >
      <form
        id="inventory-record-form"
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

        {isEditMode ? (
          <div className="rounded-lg border border-border-subtle bg-surface-muted/50 px-3.5 py-2.5">
            <p className="text-xs font-medium text-text-muted">Catalogue Product</p>
            <p className="mt-0.5 text-sm font-semibold text-text-primary">
              {initialItem?.product?.name || 'Catalogue Product'}
            </p>
            <p className="text-xs text-text-secondary">
              {initialItem?.product?.category} · Unit: {initialItem?.product?.unit}
            </p>
          </div>
        ) : (
          <div className="space-y-1.5">
            {productsLoading ? (
              <div className="flex items-center gap-2 rounded-lg border border-border-subtle bg-surface-muted/40 px-3 py-2.5 text-xs text-text-secondary">
                <Spinner size="sm" />
                <span>Loading grocery catalogue products...</span>
              </div>
            ) : productsError ? (
              <div
                role="alert"
                className="flex items-center justify-between gap-2 rounded-lg border border-danger-border bg-danger-bg px-3 py-2.5 text-xs text-danger-text"
              >
                <span>{productsError}</span>
                <Button type="button" variant="outline" size="sm" onClick={loadProducts}>
                  Retry
                </Button>
              </div>
            ) : (
              <Select
                label="Catalogue Product *"
                placeholder={
                  products.length > 0
                    ? 'Select a grocery product'
                    : 'No catalogue products available'
                }
                options={products.map((p) => ({
                  value: p.id,
                  label: `${p.name} (${p.category} · ${p.unit})`,
                }))}
                value={form.productId}
                onChange={handleChange('productId')}
                error={errors.productId}
                disabled={isSubmitting || products.length === 0}
              />
            )}
          </div>
        )}

        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
          <Input
            label="Quantity *"
            type="number"
            min="0"
            max={String(MAX_QUANTITY)}
            step="any"
            placeholder="e.g., 2"
            value={form.quantity}
            onChange={handleChange('quantity')}
            error={errors.quantity}
            disabled={isSubmitting}
          />
          <Input
            label="Minimum Stock"
            type="number"
            min="0"
            max={String(MAX_QUANTITY)}
            step="any"
            placeholder="e.g., 1"
            value={form.minimumStock}
            onChange={handleChange('minimumStock')}
            error={errors.minimumStock}
            disabled={isSubmitting}
          />
        </div>

        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
          <Select
            label="Storage Location *"
            placeholder="Select location"
            options={STORAGE_LOCATIONS.map((loc) => ({ value: loc, label: loc }))}
            value={form.storageLocation}
            onChange={handleChange('storageLocation')}
            error={errors.storageLocation}
            disabled={isSubmitting}
          />
          <Input
            label="Total Purchase Price (₹)"
            type="number"
            min="0"
            max={String(MAX_PURCHASE_PRICE)}
            step="0.01"
            placeholder="Optional total paid"
            helperText="Total amount paid for this recorded quantity"
            value={form.purchasePrice}
            onChange={handleChange('purchasePrice')}
            error={errors.purchasePrice}
            disabled={isSubmitting}
          />
        </div>

        <Input
          label="Expiry Date (Optional)"
          type="date"
          value={form.expiryDate}
          onChange={handleChange('expiryDate')}
          error={errors.expiryDate}
          disabled={isSubmitting}
        />
      </form>
    </Modal>
  );
}

export default InventoryFormModal;
