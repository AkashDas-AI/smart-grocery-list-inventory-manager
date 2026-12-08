import { lazy, Suspense } from 'react';
import { Routes, Route, Navigate } from 'react-router-dom';
import AppLayout from './layouts/AppLayout';
import { LoadingState } from './components/common';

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
  return (
    <Routes>
      <Route path="/" element={<Navigate to="/dashboard" replace />} />
      <Route element={<AppLayout />}>
        <Route path="/dashboard" element={withSuspense(<DashboardPage />)} />
        <Route path="/grocery" element={withSuspense(<GroceryCataloguePage />)} />
        <Route path="/inventory" element={withSuspense(<InventoryPage />)} />
        <Route path="/shopping-lists" element={withSuspense(<ShoppingListsPage />)} />
        <Route path="/alerts" element={withSuspense(<AlertsPage />)} />
        <Route path="/design-system" element={withSuspense(<DesignSystemPreview />)} />
        <Route path="*" element={withSuspense(<NotFoundPage />)} />
      </Route>
    </Routes>
  );
}
