import React from 'react';
import { BrowserRouter, Navigate, Route, Routes, useLocation } from 'react-router-dom';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { AppProvider, useAppContext } from '../../src/context/AppContext';
import { AppShell } from '../../src/components/layout/AppShell';
import { LandingPage } from '../../src/pages/Landing/LandingPage';
import { LoginPage } from '../../src/pages/Auth/LoginPage';
import { AdminDashboardPage } from '../../src/pages/Dashboard/AdminDashboardPage';
import { ManagerDashboardPage } from '../../src/pages/Dashboard/ManagerDashboardPage';
import { StaffDashboardPage } from '../../src/pages/Dashboard/StaffDashboardPage';
import { InventoryPage } from '../../src/pages/Inventory/InventoryPage';
import { ProductsPage } from '../../src/pages/Products/ProductsPage';
import { ReceivingPage } from '../../src/pages/Receiving/ReceivingPage';
import { TransfersPage } from '../../src/pages/Transfers/TransfersPage';
import { StockCountsPage } from '../../src/pages/StockCounts/StockCountsPage';
import { ServiceCentrePage } from '../../src/pages/ServiceCentre/ServiceCentrePage';
import { OrganisationsPage } from '../../src/pages/Organisations/OrganisationsPage';
import { ImportsPage } from '../../src/pages/Imports/ImportsPage';
import { ReportsPage } from '../../src/pages/Reports/ReportsPage';
import { ActivityLogPage } from '../../src/pages/ActivityLog/ActivityLogPage';
import { SettingsPage } from '../../src/pages/Settings/SettingsPage';
import { HelpSupportPage } from '../../src/pages/Help/HelpSupportPage';
import { canAccessRoute, getRoleHomeRoute } from '../../src/auth/rbac';

const queryClient = new QueryClient({
  defaultOptions: {
    queries: {
      staleTime: 30_000,
      refetchOnWindowFocus: false,
      retry: 1,
    },
  },
});

export default function App() {
  return (
    <QueryClientProvider client={queryClient}>
      <AppProvider>
        <BrowserRouter>
          <AuthenticatedRoutes />
        </BrowserRouter>
      </AppProvider>
    </QueryClientProvider>
  );
}

const RoleProtectedRoute: React.FC<{ children: React.ReactElement }> = ({ children }) => {
  const { session } = useAppContext();
  const location = useLocation();

  if (!session) {
    return <Navigate to="/login" replace />;
  }

  if (!canAccessRoute(session.user.role, location.pathname)) {
    return <Navigate to={getRoleHomeRoute(session.user.role)} replace />;
  }

  return children;
};

const AuthenticatedRoutes: React.FC = () => {
  const { session } = useAppContext();

  if (!session) {
    return (
      <Routes>
        <Route path="/" element={<LandingPage />} />
        <Route path="/login" element={<LoginPage />} />
        <Route path="*" element={<Navigate to="/" replace />} />
      </Routes>
    );
  }

  const homeRoute = getRoleHomeRoute(session.user.role);

  return (
    <Routes>
      <Route path="/" element={<Navigate to={homeRoute} replace />} />
      <Route path="/login" element={<Navigate to={homeRoute} replace />} />
      <Route path="/welcome" element={<LandingPage />} />

      <Route element={<AppShell />}>
        <Route path="/admin/dashboard" element={<RoleProtectedRoute><AdminDashboardPage /></RoleProtectedRoute>} />
        <Route path="/manager/dashboard" element={<RoleProtectedRoute><ManagerDashboardPage /></RoleProtectedRoute>} />
        <Route path="/staff/dashboard" element={<RoleProtectedRoute><StaffDashboardPage /></RoleProtectedRoute>} />
        <Route path="/inventory" element={<RoleProtectedRoute><InventoryPage /></RoleProtectedRoute>} />
        <Route path="/products" element={<RoleProtectedRoute><ProductsPage /></RoleProtectedRoute>} />
        <Route path="/receiving" element={<RoleProtectedRoute><ReceivingPage /></RoleProtectedRoute>} />
        <Route path="/transfers" element={<RoleProtectedRoute><TransfersPage /></RoleProtectedRoute>} />
        <Route path="/stock-counts" element={<RoleProtectedRoute><StockCountsPage /></RoleProtectedRoute>} />
        <Route path="/service-centre" element={<RoleProtectedRoute><ServiceCentrePage /></RoleProtectedRoute>} />
        <Route path="/organisations" element={<RoleProtectedRoute><OrganisationsPage /></RoleProtectedRoute>} />
        <Route path="/imports" element={<RoleProtectedRoute><ImportsPage /></RoleProtectedRoute>} />
        <Route path="/reports" element={<RoleProtectedRoute><ReportsPage /></RoleProtectedRoute>} />
        <Route path="/activity-log" element={<RoleProtectedRoute><ActivityLogPage /></RoleProtectedRoute>} />
        <Route path="/settings" element={<RoleProtectedRoute><SettingsPage /></RoleProtectedRoute>} />
        <Route path="/help" element={<RoleProtectedRoute><HelpSupportPage /></RoleProtectedRoute>} />
      </Route>

      <Route path="*" element={<Navigate to={homeRoute} replace />} />
    </Routes>
  );
};
