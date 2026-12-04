import { Navigate, Route, Routes } from 'react-router-dom';
import { AuthProvider, useAuth } from './context/AuthContext';
import { ToastProvider } from './context/ToastContext';
import ProtectedRoute from './routes/ProtectedRoute';
import LoginPage from './pages/Login/LoginPage';
import AdminLayout from './pages/Admin/AdminLayout';
import AdminOverviewPage from './pages/Admin/AdminOverviewPage';
import AdminTransactionsPage from './pages/Admin/AdminTransactionsPage';
import CustomerLayout from './pages/Customer/CustomerLayout';
import CustomerOverviewPage from './pages/Customer/CustomerOverviewPage';
import CustomerTransactionsPage from './pages/Customer/CustomerTransactionsPage';
import CustomerTopUpPage from './pages/Customer/CustomerTopUpPage';
import { ROLES, ROUTES } from './utils/constants';
import { getRoleHomeRoute } from './utils/formatters';

function RootRedirect() {
  const { isAuthenticated, user } = useAuth();
  if (!isAuthenticated || !user) {
    return <Navigate to={ROUTES.LOGIN} replace />;
  }
  return <Navigate to={getRoleHomeRoute(user.role)} replace />;
}

export default function App() {
  return (
    <ToastProvider>
      <AuthProvider>
        <Routes>
          <Route path="/" element={<RootRedirect />} />
          <Route path={ROUTES.LOGIN} element={<LoginPage />} />

          <Route element={<ProtectedRoute allowedRoles={[ROLES.SUPER_ADMIN]} />}>
            <Route path={ROUTES.ADMIN_ROOT} element={<AdminLayout />}>
              <Route index element={<Navigate to={ROUTES.ADMIN_OVERVIEW} replace />} />
              <Route path="overview" element={<AdminOverviewPage />} />
              <Route path="transactions" element={<AdminTransactionsPage />} />
            </Route>
          </Route>

          <Route element={<ProtectedRoute allowedRoles={[ROLES.CUSTOMER]} />}>
            <Route path={ROUTES.CUSTOMER_ROOT} element={<CustomerLayout />}>
              <Route index element={<Navigate to={ROUTES.CUSTOMER_OVERVIEW} replace />} />
              <Route path="overview" element={<CustomerOverviewPage />} />
              <Route path="transactions" element={<CustomerTransactionsPage />} />
              <Route path="top-up" element={<CustomerTopUpPage />} />
            </Route>
          </Route>

          <Route path="*" element={<RootRedirect />} />
        </Routes>
      </AuthProvider>
    </ToastProvider>
  );
}
