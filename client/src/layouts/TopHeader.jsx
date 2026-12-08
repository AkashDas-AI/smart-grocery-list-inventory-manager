import { useLocation } from 'react-router-dom';
import { Menu, Bell, User } from 'lucide-react';
import { getRouteMeta } from './navConfig';

export function TopHeader({ isMobileNavOpen, onOpenMobileNav, menuButtonRef }) {
  const { pathname } = useLocation();
  const routeMeta = getRouteMeta(pathname);

  return (
    <header className="sticky top-0 z-20 flex h-16 items-center justify-between gap-4 border-b border-border-subtle bg-surface-card/95 px-4 backdrop-blur-xs sm:px-6 lg:px-8">
      <div className="flex min-w-0 items-center gap-3">
        <button
          ref={menuButtonRef}
          type="button"
          onClick={onOpenMobileNav}
          aria-label="Open navigation menu"
          aria-expanded={isMobileNavOpen}
          className="inline-flex h-10 w-10 shrink-0 items-center justify-center rounded-md border border-border-subtle bg-surface-card text-text-primary transition-colors hover:bg-surface-muted focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary-600 lg:hidden cursor-pointer"
        >
          <Menu className="h-5 w-5" aria-hidden="true" />
        </button>

        <div className="min-w-0">
          <p className="truncate text-base font-semibold text-text-primary">
            {routeMeta.title}
          </p>
          <p className="hidden truncate text-xs text-text-muted sm:block">
            {routeMeta.subtitle}
          </p>
        </div>
      </div>

      <div className="flex shrink-0 items-center gap-3">
        <button
          type="button"
          disabled
          aria-label="Notifications placeholder (coming in Phase 8)"
          title="Notifications placeholder — coming in Phase 8"
          className="inline-flex h-9 w-9 items-center justify-center rounded-full border border-border-subtle bg-surface-muted/60 text-text-muted opacity-70 cursor-not-allowed"
        >
          <Bell className="h-4 w-4" aria-hidden="true" />
        </button>

        <div
          className="flex items-center gap-2 rounded-full border border-border-subtle bg-surface-muted/60 py-1 pl-1.5 pr-3"
          aria-label="Illustrative guest profile placeholder"
        >
          <span className="flex h-7 w-7 items-center justify-center rounded-full bg-primary-100 text-primary-800">
            <User className="h-4 w-4" aria-hidden="true" />
          </span>
          <span className="hidden text-xs font-medium text-text-secondary sm:inline">
            Guest Preview
          </span>
        </div>
      </div>
    </header>
  );
}

export default TopHeader;
