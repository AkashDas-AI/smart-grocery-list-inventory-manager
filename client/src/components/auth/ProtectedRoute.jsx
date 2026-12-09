import { useSelector } from 'react-redux';
import { Navigate, Outlet, useLocation } from 'react-router-dom';
import { LoadingState } from '../common';
import {
  selectIsAuthenticated,
  selectIsAuthRestoring,
} from '../../store/slices/authSlice';

export function ProtectedRoute() {
  const isAuthenticated = useSelector(selectIsAuthenticated);
  const isRestoring = useSelector(selectIsAuthRestoring);
  const location = useLocation();

  if (isRestoring) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-surface-canvas p-6">
        <LoadingState label="Restoring your session..." className="w-full max-w-md" />
      </div>
    );
  }

  if (!isAuthenticated) {
    return <Navigate to="/login" state={{ from: location }} replace />;
  }

  return <Outlet />;
}

export default ProtectedRoute;
