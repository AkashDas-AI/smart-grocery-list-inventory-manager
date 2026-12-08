import { Routes, Route, Navigate } from 'react-router-dom';
import AppLayout from './layouts/AppLayout';
import DashboardPage from './pages/DashboardPage';
import GroceryCataloguePage from './pages/GroceryCataloguePage';
import InventoryPage from './pages/InventoryPage';
import ShoppingListsPage from './pages/ShoppingListsPage';
import AlertsPage from './pages/AlertsPage';
import NotFoundPage from './pages/NotFoundPage';
import DesignSystemPreview from './pages/DesignSystemPreview';

export default function App() {
  return (
    <Routes>
      <Route path="/" element={<Navigate to="/dashboard" replace />} />
      <Route element={<AppLayout />}>
        <Route path="/dashboard" element={<DashboardPage />} />
        <Route path="/grocery" element={<GroceryCataloguePage />} />
        <Route path="/inventory" element={<InventoryPage />} />
        <Route path="/shopping-lists" element={<ShoppingListsPage />} />
        <Route path="/alerts" element={<AlertsPage />} />
        <Route path="/design-system" element={<DesignSystemPreview />} />
        <Route path="*" element={<NotFoundPage />} />
      </Route>
    </Routes>
  );
}
