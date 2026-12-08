import {
  LayoutDashboard,
  Apple,
  Package,
  ShoppingCart,
  Bell,
} from 'lucide-react';

export const NAV_ITEMS = [
  {
    path: '/dashboard',
    label: 'Dashboard',
    title: 'Dashboard',
    subtitle: 'Overview of your grocery and pantry workspace',
    icon: LayoutDashboard,
  },
  {
    path: '/grocery',
    label: 'Grocery Catalogue',
    title: 'Grocery Catalogue',
    subtitle: 'Reusable product definitions and categories',
    icon: Apple,
  },
  {
    path: '/inventory',
    label: 'Inventory',
    title: 'Inventory',
    subtitle: 'Household stock levels, locations, and expiry dates',
    icon: Package,
  },
  {
    path: '/shopping-lists',
    label: 'Shopping Lists',
    title: 'Shopping Lists',
    subtitle: 'Planned grocery items to purchase',
    icon: ShoppingCart,
  },
  {
    path: '/alerts',
    label: 'Alerts',
    title: 'Alerts',
    subtitle: 'Low-stock and upcoming expiry notifications',
    icon: Bell,
  },
];

export function getRouteMeta(pathname) {
  const matched = NAV_ITEMS.find((item) => pathname.startsWith(item.path));
  if (matched) return matched;

  if (pathname === '/design-system') {
    return {
      path: '/design-system',
      label: 'Design System',
      title: 'Design System Preview',
      subtitle: 'Temporary Phase 2 foundation showcase',
    };
  }

  return {
    path: pathname,
    label: 'Page Not Found',
    title: 'Page Not Found',
    subtitle: 'The requested route does not exist',
  };
}
