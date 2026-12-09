import { lazy, Suspense, useEffect, useRef } from 'react';
import { useDispatch } from 'react-redux';
import { Routes, Route, Navigate } from 'react-router-dom';
import AppLayout from './layouts/AppLayout';
import { LoadingState } from './components/common';
import ProtectedRoute from './components/auth/ProtectedRoute';
import GuestOnlyRoute from './components/auth/GuestOnlyRoute';
import { restoreSessionThunk } from './store/slices/authSlice';
import { getStoredToken } from './services/tokenStorage';

const LoginPage = lazy(() => import('./pages/LoginPage'));
const RegisterPage = lazy(() => import('./pages/RegisterPage'));
const DashboardPage = lazy(() => import('./pages/DashboardPage'));
const GroceryCataloguePage = lazy(() => import('./pages/GroceryCataloguePage'));
const InventoryPage = lazy(() => import('./pages/InventoryPage'));
const ShoppingListsPage = lazy(() => import('./pages/ShoppingListsPage'));
const AlertsPage = lazy(() => import('./pages/AlertsPage'));
const NotFoundPage = lazy(() => import('./pages/NotFoundPage'));
const DesignSystemPreview = lazy(() => import('./pages/DesignSystemPreview'));

function withSuspense(element) {
  return (
    <Suspense fallback={<LoadingState label="Loading page..." />}>
      {element}
    </Suspense>
  );
}

export default function App() {
  const dispatch = useDispatch();
  const hasAttemptedRestore = useRef(false);

  useEffect(() => {
    if (hasAttemptedRestore.current) return;
    hasAttemptedRestore.current = true;

    if (getStoredToken()) {
      dispatch(restoreSessionThunk());
    }
  }, [dispatch]);

  return (
    <Routes>
      <Route path="/" element={<Navigate to="/dashboard" replace />} />

      <Route element={<GuestOnlyRoute />}>
        <Route path="/login" element={withSuspense(<LoginPage />)} />
        <Route path="/register" element={withSuspense(<RegisterPage />)} />
      </Route>

      <Route path="/design-system" element={withSuspense(<DesignSystemPreview />)} />

      <Route element={<ProtectedRoute />}>
        <Route element={<AppLayout />}>
          <Route path="/dashboard" element={withSuspense(<DashboardPage />)} />
          <Route path="/grocery" element={withSuspense(<GroceryCataloguePage />)} />
          <Route path="/inventory" element={withSuspense(<InventoryPage />)} />
          <Route path="/shopping-lists" element={withSuspense(<ShoppingListsPage />)} />
          <Route path="/alerts" element={withSuspense(<AlertsPage />)} />
          <Route path="*" element={withSuspense(<NotFoundPage />)} />
        </Route>
      </Route>
    </Routes>
  );
}
