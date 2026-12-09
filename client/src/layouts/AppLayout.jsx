import { useEffect, useRef, useState } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { Outlet } from 'react-router-dom';
import { Sidebar } from './Sidebar';
import { TopHeader } from './TopHeader';
import { MobileDrawer } from './MobileDrawer';
import { selectIsAuthenticated } from '../store/slices/authSlice.js';
import { fetchAlertCountsThunk } from '../store/slices/alertsSlice.js';

export function AppLayout() {
  const dispatch = useDispatch();
  const isAuthenticated = useSelector(selectIsAuthenticated);
  const [isMobileNavOpen, setIsMobileNavOpen] = useState(false);
  const menuButtonRef = useRef(null);

  useEffect(() => {
    if (!isAuthenticated) return undefined;
    const promise = dispatch(fetchAlertCountsThunk());
    return () => {
      promise.abort();
    };
  }, [dispatch, isAuthenticated]);

  return (
    <div className="min-h-screen bg-surface-canvas text-text-primary">
      <Sidebar />

      <MobileDrawer
        isOpen={isMobileNavOpen}
        onClose={() => setIsMobileNavOpen(false)}
        triggerRef={menuButtonRef}
      />

      <div className="flex min-h-screen min-w-0 flex-col lg:pl-64">
        <TopHeader
          isMobileNavOpen={isMobileNavOpen}
          onOpenMobileNav={() => setIsMobileNavOpen(true)}
          menuButtonRef={menuButtonRef}
        />

        <main className="flex-1 px-4 py-6 sm:px-6 lg:px-8">
          <div className="mx-auto w-full max-w-6xl">
            <Outlet />
          </div>
        </main>
      </div>
    </div>
  );
}

export default AppLayout;
