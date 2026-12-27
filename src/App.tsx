import { lazy, Suspense, useEffect } from 'react';
import { Navigate, Route, Routes, useLocation } from 'react-router-dom';
import { PublicPortfolio } from '@/pages/PublicPortfolio';
import { PrivacyPolicy } from '@/pages/PrivacyPolicy';
import { ProtectedRoute } from '@/components/admin/ProtectedRoute';
import { PORTAL_ROUTES } from '@/lib/adminRoute';

function ScrollToTop() {
  const { pathname, hash } = useLocation();
  useEffect(() => {
    if (!hash) {
      window.scrollTo({ top: 0, behavior: 'auto' });
    }
  }, [pathname, hash]);
  return null;
}

// Code-split admin routes so public visitors never download dashboard bundle code.
const AdminLogin = lazy(() =>
  import('@/pages/AdminLogin').then((m) => ({ default: m.AdminLogin }))
);
const AdminDashboard = lazy(() =>
  import('@/pages/AdminDashboard').then((m) => ({ default: m.AdminDashboard }))
);
const AdminPreview = lazy(() =>
  import('@/pages/AdminPreview').then((m) => ({ default: m.AdminPreview }))
);

function RouteFallback() {
  return (
    <div className="flex min-h-screen items-center justify-center bg-surface">
      <div className="h-8 w-8 animate-spin rounded-full border-2 border-navy-200 border-t-teal-600" />
    </div>
  );
}

export function App() {
  return (
    <Suspense fallback={<RouteFallback />}>
      <ScrollToTop />
      <Routes>
        <Route path="/" element={<PublicPortfolio />} />
        <Route path="/privacy-policy" element={<PrivacyPolicy />} />
        <Route path={PORTAL_ROUTES.login} element={<AdminLogin />} />
        <Route
          path={PORTAL_ROUTES.dashboard}
          element={
            <ProtectedRoute>
              <AdminDashboard />
            </ProtectedRoute>
          }
        />
        <Route
          path={PORTAL_ROUTES.preview}
          element={
            <ProtectedRoute>
              <AdminPreview />
            </ProtectedRoute>
          }
        />
        <Route path="*" element={<Navigate to="/" replace />} />
      </Routes>
    </Suspense>
  );
}
