import { useEffect } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { Modal, Button } from '../../../components/ui';
import {
  deleteInventoryItemThunk,
  clearInventoryMutationError,
  selectInventoryMutationStatus,
  selectInventoryMutationError,
} from '../../../store/slices/inventorySlice.js';

export function DeleteInventoryModal({
  isOpen,
  item,
  onClose,
  onSuccess = null,
}) {
  const dispatch = useDispatch();
  const mutationStatus = useSelector(selectInventoryMutationStatus);
  const serverError = useSelector(selectInventoryMutationError);
  const isDeleting = mutationStatus === 'deleting';

  useEffect(() => {
    if (isOpen) {
      dispatch(clearInventoryMutationError());
    }
  }, [isOpen, dispatch]);

  const handleClose = () => {
    if (isDeleting) return;
    dispatch(clearInventoryMutationError());
    onClose();
  };

  const handleConfirmDelete = async () => {
    if (!item?.id || isDeleting) return;
    const action = await dispatch(deleteInventoryItemThunk(item.id));
    if (deleteInventoryItemThunk.fulfilled.match(action)) {
      onClose();
      onSuccess?.(item);
    }
  };

  const productName = item?.product?.name || 'this inventory record';
  const unit = item?.product?.unit || 'units';

  return (
    <Modal
      isOpen={isOpen}
      onClose={handleClose}
      title="Delete Inventory Record"
      description="This permanently removes this stock record from your inventory."
      size="sm"
      footer={
        <>
          <Button variant="outline" onClick={handleClose} disabled={isDeleting}>
            Cancel
          </Button>
          <Button
            variant="danger"
            onClick={handleConfirmDelete}
            loading={isDeleting}
          >
            Delete Record
          </Button>
        </>
      }
    >
      <div className="space-y-3">
        {serverError && (
          <div
            role="alert"
            className="rounded-lg border border-danger-border bg-danger-bg px-3.5 py-2.5 text-sm font-medium text-danger-text"
          >
            {serverError}
          </div>
        )}

        <p className="text-sm text-text-secondary">
          Are you sure you want to delete{' '}
          <strong className="text-text-primary">{productName}</strong> from your
          inventory?
        </p>

        {item && (
          <div className="rounded-lg border border-border-subtle bg-surface-muted/50 px-3.5 py-2.5 text-xs text-text-secondary space-y-1">
            <div>
              Stock: <strong>{item.quantity} {unit}</strong> · Location:{' '}
              <strong>{item.storageLocation}</strong>
            </div>
            <div>
              Expiry: <strong>{item.expiryDate || 'No expiry'}</strong>
            </div>
          </div>
        )}
      </div>
    </Modal>
  );
}

export default DeleteInventoryModal;
