import { Navigate, Route, Routes } from 'react-router-dom';
import AdminRoute from './AdminRoute';
import AdminLayout from '../components/layout/AdminLayout';
import AdminCartsPage from '../pages/AdminCartsPage';
import AdminLoginPage from '../pages/AdminLoginPage';
import AdminOrdersPage from '../pages/AdminOrdersPage';
import AdminProductsPage from '../pages/AdminProductsPage';
import AdminUsersPage from '../pages/AdminUsersPage';
import DashboardOverview from '../pages/DashboardOverview';

export default function AppRoutes() {
  return (
    <Routes>
      <Route path="/login" element={<AdminLoginPage />} />

      <Route element={<AdminRoute />}>
        <Route element={<AdminLayout />}>
          <Route path="/" element={<DashboardOverview />} />
          <Route path="/products" element={<AdminProductsPage />} />
          <Route path="/orders" element={<AdminOrdersPage />} />
          <Route path="/users" element={<AdminUsersPage />} />
          <Route path="/carts" element={<AdminCartsPage />} />
        </Route>
      </Route>

      <Route path="*" element={<Navigate to="/" replace />} />
    </Routes>
  );
}
