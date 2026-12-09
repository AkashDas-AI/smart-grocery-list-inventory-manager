import { useEffect, useRef } from 'react';
import { X } from 'lucide-react';
import { SidebarBrand, SidebarNav } from './Sidebar';

const FOCUSABLE_SELECTOR = [
  'a[href]',
  'button:not([disabled])',
  'textarea:not([disabled])',
  'input:not([disabled])',
  'select:not([disabled])',
  '[tabindex]:not([tabindex="-1"])',
].join(', ');

export function MobileDrawer({ isOpen, onClose, triggerRef }) {
  const drawerRef = useRef(null);
  const closeButtonRef = useRef(null);
  const onCloseRef = useRef(onClose);

  useEffect(() => {
    onCloseRef.current = onClose;
  }, [onClose]);

  useEffect(() => {
    if (!isOpen) return undefined;

    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';

    if (closeButtonRef.current instanceof HTMLElement) {
      closeButtonRef.current.focus();
    } else if (drawerRef.current instanceof HTMLElement) {
      drawerRef.current.focus();
    }

    const handleKeyDown = (event) => {
      if (event.key === 'Escape') {
        event.preventDefault();
        onCloseRef.current?.();
        return;
      }

      if (event.key === 'Tab' && drawerRef.current) {
        const focusable = Array.from(
          drawerRef.current.querySelectorAll(FOCUSABLE_SELECTOR)
        ).filter((el) => el instanceof HTMLElement && el.offsetParent !== null);

        if (focusable.length === 0) {
          event.preventDefault();
          drawerRef.current.focus();
          return;
        }

        const firstEl = focusable[0];
        const lastEl = focusable[focusable.length - 1];
        const activeEl = document.activeElement;

        if (event.shiftKey) {
          if (
            activeEl === firstEl ||
            !drawerRef.current.contains(activeEl) ||
            activeEl === drawerRef.current
          ) {
            event.preventDefault();
            lastEl.focus();
          }
        } else if (activeEl === lastEl || !drawerRef.current.contains(activeEl)) {
          event.preventDefault();
          firstEl.focus();
        }
      }
    };

    window.addEventListener('keydown', handleKeyDown);

    return () => {
      window.removeEventListener('keydown', handleKeyDown);
      document.body.style.overflow = previousOverflow;

      const triggerEl = triggerRef?.current;
      if (triggerEl instanceof HTMLElement && document.contains(triggerEl)) {
        triggerEl.focus();
      }
    };
  }, [isOpen, triggerRef]);

  if (!isOpen) return null;

  const handleBackdropClick = (event) => {
    if (event.target === event.currentTarget) {
      onCloseRef.current?.();
    }
  };

  return (
    <div
      className="fixed inset-0 z-50 flex bg-slate-900/50 lg:hidden"
      onClick={handleBackdropClick}
      role="presentation"
    >
      <div
        ref={drawerRef}
        role="dialog"
        aria-modal="true"
        aria-label="Navigation menu"
        tabIndex={-1}
        className="flex h-full w-72 max-w-[85vw] flex-col border-r border-border-subtle bg-surface-card shadow-elevated focus:outline-none"
      >
        <div className="flex items-center justify-between border-b border-border-subtle pr-3">
          <div className="flex-1 min-w-0">
            <SidebarBrand className="border-b-0" />
          </div>
          <button
            ref={closeButtonRef}
            type="button"
            onClick={() => onCloseRef.current?.()}
            aria-label="Close navigation menu"
            className="flex h-10 w-10 items-center justify-center rounded-md text-text-muted transition-colors hover:bg-surface-muted hover:text-text-primary focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary-600 cursor-pointer"
          >
            <X className="h-5 w-5" aria-hidden="true" />
          </button>
        </div>

        <SidebarNav onNavigate={() => onCloseRef.current?.()} />

        <div className="border-t border-border-subtle px-5 py-3">
          <p className="text-xs text-text-muted">Household Pantry Workspace</p>
        </div>
      </div>
    </div>
  );
}

export default MobileDrawer;
