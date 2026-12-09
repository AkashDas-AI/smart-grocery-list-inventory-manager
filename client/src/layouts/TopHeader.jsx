import { useDispatch, useSelector } from 'react-redux';
import { useLocation, useNavigate } from 'react-router-dom';
import { Menu, Bell, User, LogOut } from 'lucide-react';
import { Button } from '../components/ui';
import { getRouteMeta } from './navConfig';
import { logout, selectCurrentUser } from '../store/slices/authSlice';
import { selectUnreadAlertCount } from '../store/slices/alertsSlice.js';

export function TopHeader({ isMobileNavOpen, onOpenMobileNav, menuButtonRef }) {
  const { pathname } = useLocation();
  const dispatch = useDispatch();
  const navigate = useNavigate();
  const currentUser = useSelector(selectCurrentUser);
  const unreadCount = useSelector(selectUnreadAlertCount);
  const routeMeta = getRouteMeta(pathname);

  const handleLogout = () => {
    dispatch(logout());
    navigate('/login', { replace: true });
  };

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

      <div className="flex shrink-0 items-center gap-2 sm:gap-3">
        <button
          type="button"
          onClick={() => navigate('/alerts')}
          aria-label={
            unreadCount > 0
              ? `View notifications (${unreadCount} unread)`
              : 'View notifications'
          }
          title={
            unreadCount > 0
              ? `${unreadCount} unread notifications`
              : 'Notifications'
          }
          className="relative inline-flex h-9 w-9 items-center justify-center rounded-full border border-border-subtle bg-surface-card text-text-secondary transition-colors hover:bg-surface-muted hover:text-text-primary focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary-600 cursor-pointer"
        >
          <Bell className="h-4 w-4" aria-hidden="true" />
          {unreadCount > 0 && (
            <span className="absolute -right-1 -top-1 inline-flex min-w-[18px] items-center justify-center rounded-full bg-red-600 px-1 py-0.5 text-[10px] font-bold leading-none text-white">
              {unreadCount > 99 ? '99+' : unreadCount}
            </span>
          )}
        </button>

        <div
          className="flex items-center gap-2 rounded-full border border-border-subtle bg-surface-muted/60 py-1 pl-1.5 pr-3"
          aria-label={currentUser ? `Signed in as ${currentUser.name}` : 'Guest account'}
        >
          <span className="flex h-7 w-7 items-center justify-center rounded-full bg-primary-100 text-primary-800">
            <User className="h-4 w-4" aria-hidden="true" />
          </span>
          <span className="hidden max-w-[140px] truncate text-xs font-medium text-text-primary sm:inline">
            {currentUser?.name || 'Guest'}
          </span>
        </div>

        {currentUser && (
          <Button
            variant="outline"
            size="sm"
            onClick={handleLogout}
            aria-label="Log out"
            leftIcon={<LogOut className="h-3.5 w-3.5" aria-hidden="true" />}
          >
            <span className="hidden sm:inline">Logout</span>
          </Button>
        )}
      </div>
    </header>
  );
}

export default TopHeader;
