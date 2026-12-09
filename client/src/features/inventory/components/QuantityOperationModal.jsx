import { useEffect, useState } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { Modal, Button, Input, Select, Badge } from '../../../components/ui';
import {
  TRANSACTION_TYPES,
  TRANSACTION_TYPE_META,
  MAX_QUANTITY,
  MAX_TRANSACTION_NOTE_LENGTH,
} from '../constants';
import {
  recordInventoryTransactionThunk,
  clearInventoryMutationError,
  selectInventoryMutationStatus,
  selectInventoryMutationError,
} from '../../../store/slices/inventorySlice.js';

export function QuantityOperationModal({
  isOpen,
  item,
  onClose,
  onSuccess = null,
}) {
  const dispatch = useDispatch();
  const mutationStatus = useSelector(selectInventoryMutationStatus);
  const serverError = useSelector(selectInventoryMutationError);
  const isSubmitting = mutationStatus === 'transacting';

  const [type, setType] = useState('ADD');
  const [amountInput, setAmountInput] = useState('');
  const [note, setNote] = useState('');
  const [fieldError, setFieldError] = useState('');
  const [noteError, setNoteError] = useState('');

  useEffect(() => {
    if (isOpen) {
      setType('ADD');
      setAmountInput('');
      setNote('');
      setFieldError('');
      setNoteError('');
      dispatch(clearInventoryMutationError());
    }
  }, [isOpen, item?.id, dispatch]);

  const meta = TRANSACTION_TYPE_META[type] || TRANSACTION_TYPE_META.ADD;
  const currentQty = item?.quantity ?? 0;
  const unit = item?.product?.unit || 'units';
  const productName = item?.product?.name || 'Inventory Item';

  const handleClose = () => {
    if (isSubmitting) return;
    dispatch(clearInventoryMutationError());
    onClose();
  };

  const handleTypeChange = (event) => {
    const nextType = event.target.value;
    setType(nextType);
    setAmountInput(nextType === 'ADJUST' ? String(currentQty) : '');
    setFieldError('');
    if (serverError) dispatch(clearInventoryMutationError());
  };

  const handleSubmit = async (event) => {
    event.preventDefault();
    if (!item?.id || isSubmitting) return;

    setFieldError('');
    setNoteError('');

    const trimmedAmount = amountInput.trim();
    const numericAmount = Number(trimmedAmount);

    if (meta.usesTargetQuantity) {
      if (
        trimmedAmount === '' ||
        !Number.isFinite(numericAmount) ||
        numericAmount < 0 ||
        numericAmount > MAX_QUANTITY
      ) {
        setFieldError(`Target quantity must be between 0 and ${MAX_QUANTITY}.`);
        return;
      }
      if (numericAmount === currentQty) {
        setFieldError('Target quantity must differ from the current quantity.');
        return;
      }
    } else {
      if (
        trimmedAmount === '' ||
        !Number.isFinite(numericAmount) ||
        numericAmount <= 0 ||
        numericAmount > MAX_QUANTITY
      ) {
        setFieldError(`Quantity must be greater than 0 and at most ${MAX_QUANTITY}.`);
        return;
      }
      if (
        (type === 'CONSUME' || type === 'EXPIRED_REMOVAL') &&
        numericAmount > currentQty
      ) {
        setFieldError(
          `Cannot exceed available stock (${currentQty} ${unit}).`
        );
        return;
      }
    }

    const trimmedNote = note.trim();
    if (trimmedNote.length > MAX_TRANSACTION_NOTE_LENGTH) {
      setNoteError(`Note cannot exceed ${MAX_TRANSACTION_NOTE_LENGTH} characters.`);
      return;
    }

    const payload = meta.usesTargetQuantity
      ? { type, targetQuantity: numericAmount }
      : { type, quantity: numericAmount };

    if (trimmedNote) {
      payload.note = trimmedNote;
    }

    const action = await dispatch(
      recordInventoryTransactionThunk({ id: item.id, payload })
    );

    if (recordInventoryTransactionThunk.fulfilled.match(action)) {
      onClose();
      onSuccess?.(action.payload);
    }
  };

  return (
    <Modal
      isOpen={isOpen}
      onClose={handleClose}
      title="Update Inventory Stock"
      description={`Record an atomic stock movement for ${productName}.`}
      footer={
        <>
          <Button variant="outline" onClick={handleClose} disabled={isSubmitting}>
            Cancel
          </Button>
          <Button
            type="submit"
            form="inventory-quantity-form"
            variant="primary"
            loading={isSubmitting}
          >
            Confirm {meta.label}
          </Button>
        </>
      }
    >
      <form
        id="inventory-quantity-form"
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

        <div className="flex items-center justify-between rounded-lg border border-border-subtle bg-surface-muted/50 px-3.5 py-2.5">
          <div>
            <p className="text-xs font-medium text-text-muted">Current Available Stock</p>
            <p className="text-base font-bold text-text-primary">
              {currentQty} {unit}
            </p>
          </div>
          <Badge variant={meta.badgeVariant} size="sm">
            {type}
          </Badge>
        </div>

        <Select
          label="Operation Type *"
          options={TRANSACTION_TYPES.map((t) => ({
            value: t,
            label: `${TRANSACTION_TYPE_META[t].label} (${t})`,
          }))}
          value={type}
          onChange={handleTypeChange}
          disabled={isSubmitting}
        />

        <p className="rounded-md bg-surface-muted/60 px-3 py-2 text-xs text-text-secondary">
          {meta.description}
        </p>

        <Input
          label={
            meta.usesTargetQuantity
              ? `Target Total Quantity (${unit}) *`
              : `Quantity (${unit}) *`
          }
          type="number"
          min={meta.usesTargetQuantity ? '0' : '0.0001'}
          max={String(MAX_QUANTITY)}
          step="any"
          placeholder={
            meta.usesTargetQuantity
              ? `Current is ${currentQty} (0 allowed)`
              : 'Enter positive amount'
          }
          value={amountInput}
          onChange={(e) => {
            setAmountInput(e.target.value);
            if (fieldError) setFieldError('');
            if (serverError) dispatch(clearInventoryMutationError());
          }}
          error={fieldError}
          disabled={isSubmitting}
        />

        <div className="space-y-1.5">
          <div className="flex items-center justify-between">
            <label
              htmlFor="tx-note-input"
              className="block text-sm font-medium text-text-primary"
            >
              Note (Optional)
            </label>
            <span className="text-xs text-text-muted">
              {note.trim().length}/{MAX_TRANSACTION_NOTE_LENGTH}
            </span>
          </div>
          <textarea
            id="tx-note-input"
            rows={2}
            maxLength={MAX_TRANSACTION_NOTE_LENGTH}
            placeholder="e.g., Used for dinner prep, weekly restock..."
            value={note}
            onChange={(e) => {
              setNote(e.target.value);
              if (noteError) setNoteError('');
            }}
            disabled={isSubmitting}
            className="w-full rounded-md border border-border-strong bg-surface-card px-3 py-2 text-sm text-text-primary placeholder:text-text-muted focus:border-primary-600 focus:outline-none focus:ring-2 focus:ring-primary-600/20 disabled:opacity-60"
          />
          {noteError && (
            <p className="text-xs font-medium text-danger-text">{noteError}</p>
          )}
        </div>
      </form>
    </Modal>
  );
}

export default QuantityOperationModal;
