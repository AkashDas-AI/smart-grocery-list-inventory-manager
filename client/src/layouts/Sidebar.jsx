import { NavLink } from 'react-router-dom';
import { useSelector } from 'react-redux';
import { ShoppingBasket } from 'lucide-react';
import { NAV_ITEMS } from './navConfig';
import { selectUnreadAlertCount } from '../store/slices/alertsSlice.js';
import { cn } from '../utils/cn';

export function SidebarBrand({ className = '' }) {
  return (
    <div
      className={cn(
        'flex h-16 items-center gap-3 border-b border-border-subtle px-5 shrink-0',
        className
      )}
    >
      <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-primary-700 text-white shadow-xs">
        <ShoppingBasket className="h-5 w-5" aria-hidden="true" />
      </div>
      <div className="min-w-0">
        <p className="truncate text-sm font-bold tracking-tight text-text-primary">
          Smart Grocery
        </p>
        <p className="truncate text-xs text-text-muted">Inventory Manager</p>
      </div>
    </div>
  );
}

export function SidebarNav({ onNavigate }) {
  const unreadCount = useSelector(selectUnreadAlertCount);

  return (
    <nav aria-label="Primary navigation" className="flex-1 space-y-1 px-3 py-4">
      {NAV_ITEMS.map((item) => {
        const Icon = item.icon;
        return (
          <NavLink
            key={item.path}
            to={item.path}
            onClick={onNavigate}
            className={({ isActive }) =>
              cn(
                'flex min-h-[44px] items-center gap-3 rounded-lg border px-3 py-2 text-sm transition-colors',
                'focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary-600 focus-visible:ring-offset-2',
                isActive
                  ? 'border-primary-200 bg-primary-50 font-semibold text-primary-800'
                  : 'border-transparent font-medium text-text-secondary hover:bg-surface-muted hover:text-text-primary'
              )
            }
          >
            {({ isActive }) => (
              <>
                <Icon
                  className={cn(
                    'h-4 w-4 shrink-0',
                    isActive ? 'text-primary-700' : 'text-text-muted'
                  )}
                  aria-hidden="true"
                />
                <span className="flex-1 truncate">{item.label}</span>
                {item.path === '/alerts' && unreadCount > 0 && (
                  <span className="inline-flex min-w-[20px] items-center justify-center rounded-full bg-red-600 px-1.5 py-0.5 text-[11px] font-semibold leading-none text-white">
                    {unreadCount > 99 ? '99+' : unreadCount}
                  </span>
                )}
              </>
            )}
          </NavLink>
        );
      })}
    </nav>
  );
}

export function Sidebar() {
  return (
    <aside
      aria-label="Application sidebar"
      className="hidden lg:fixed lg:inset-y-0 lg:left-0 lg:z-30 lg:flex lg:w-64 lg:flex-col lg:border-r lg:border-border-subtle lg:bg-surface-card"
    >
      <SidebarBrand />
      <SidebarNav />
      <div className="border-t border-border-subtle px-5 py-3">
        <p className="text-xs text-text-muted">Household Pantry Workspace</p>
      </div>
    </aside>
  );
}

export default Sidebar;
