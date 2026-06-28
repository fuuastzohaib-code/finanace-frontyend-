import { Routes, Route, Navigate } from 'react-router-dom';
import ProtectedRoute from './ProtectedRoute';
import DashboardLayout from '../layouts/DashboardLayout';
import LoginPage from '../pages/LoginPage';
import DashboardPage from '../pages/DashboardPage';
import VehiclesPage from '../pages/VehiclesPage';
import VehicleDetailsPage from '../pages/VehicleDetailsPage';
import ProfilePage from '../pages/ProfilePage';
import { VehicleType } from '../types';

export default function AppRoutes() {
  return (
    <Routes>
      <Route path="/login" element={<LoginPage />} />
      <Route element={<ProtectedRoute />}>
        <Route element={<DashboardLayout />}>
          <Route path="/dashboard" element={<DashboardPage />} />
          <Route
            path="/self-vehicles"
            element={<VehiclesPage type={VehicleType.SELF} />}
          />
          <Route
            path="/third-party-vehicles"
            element={<VehiclesPage type={VehicleType.THIRD_PARTY} />}
          />
          <Route path="/vehicles/:id" element={<VehicleDetailsPage />} />
          <Route path="/profile" element={<ProfilePage />} />
        </Route>
      </Route>
      <Route path="*" element={<Navigate to="/dashboard" replace />} />
    </Routes>
  );
}
