import { useEffect } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { Modal, Button } from '../../../components/ui';
import {
  deleteGroceryItemThunk,
  clearGroceryMutationError,
  selectGroceryMutationStatus,
  selectGroceryMutationError,
} from '../../../store/slices/grocerySlice';

export function DeleteProductModal({
  isOpen,
  item,
  onClose,
  onSuccess = null,
}) {
  const dispatch = useDispatch();
  const mutationStatus = useSelector(selectGroceryMutationStatus);
  const serverError = useSelector(selectGroceryMutationError);
  const isDeleting = mutationStatus === 'deleting';

  useEffect(() => {
    if (isOpen) {
      dispatch(clearGroceryMutationError());
    }
  }, [isOpen, dispatch]);

  const handleClose = () => {
    if (isDeleting) return;
    dispatch(clearGroceryMutationError());
    onClose();
  };

  const handleConfirmDelete = async () => {
    if (!item?.id || isDeleting) return;
    const action = await dispatch(deleteGroceryItemThunk(item.id));
    if (deleteGroceryItemThunk.fulfilled.match(action)) {
      onClose();
      onSuccess?.(item);
    }
  };

  return (
    <Modal
      isOpen={isOpen}
      onClose={handleClose}
      title="Delete Grocery Product"
      description="This permanently removes the product from the shared grocery catalogue."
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
            Delete Product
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
          <strong className="text-text-primary">{item?.name}</strong>?
        </p>

        {item && (
          <div className="rounded-lg border border-border-subtle bg-surface-muted/50 px-3.5 py-2.5 text-xs text-text-secondary">
            <span>Category: <strong>{item.category}</strong></span>
            <span className="mx-2 text-border-strong">·</span>
            <span>Unit: <strong>{item.unit}</strong></span>
          </div>
        )}
      </div>
    </Modal>
  );
}

export default DeleteProductModal;
