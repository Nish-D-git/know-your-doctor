import { Navigate, useLocation } from 'react-router-dom';
import type { ReactNode } from 'react';
import { useAuth } from '@/context/AuthContext';
import { PORTAL_ROUTES } from '@/lib/adminRoute';

export function ProtectedRoute({ children }: { children: ReactNode }) {
  const { admin, loading, isConfigured } = useAuth();
  const location = useLocation();

  if (loading) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-surface">
        <div className="text-center">
          <div className="mx-auto h-9 w-9 animate-spin rounded-full border-2 border-navy-200 border-t-teal-600" />
          <p className="mt-3 text-xs font-semibold text-navy-500">Verifying secure session…</p>
        </div>
      </div>
    );
  }

  if (!isConfigured || !admin) {
    return <Navigate to={PORTAL_ROUTES.login} state={{ from: location.pathname }} replace />;
  }

  return <>{children}</>;
}
