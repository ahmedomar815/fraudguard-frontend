import { HashRouter, Navigate, Route, Routes } from 'react-router-dom';
import DashboardLayout from '../layouts/DashboardLayout.jsx';
import DashboardPage from '../pages/DashboardPage.jsx';
import TransactionsPage from '../pages/TransactionsPage.jsx';
import TransactionDetailsPage from '../pages/TransactionDetailsPage.jsx';
import FraudCasesPage from '../pages/FraudCasesPage.jsx';
import UsersPage from '../pages/UsersPage.jsx';
import ReportsPage from '../pages/ReportsPage.jsx';
import SettingsPage from '../pages/SettingsPage.jsx';
import StaffManagementPage from '../pages/StaffManagementPage.jsx';
import LoginPage from '../pages/LoginPage.jsx';
import ProtectedRoute from './ProtectedRoute.jsx';
import { useAuth } from '../context/AuthContext.jsx';

function HomeRedirect() {
  const { hasPermission } = useAuth();
  const home = [
    ['overview.read', '/overview'],
    ['transactions.read', '/transactions'],
    ['fraud-cases.read', '/cases'],
    ['customers.read', '/users'],
    ['reports.read', '/reports'],
    ['staff.manage', '/staff'],
    ['permissions.manage', '/staff'],
  ].find(([permission]) => hasPermission(permission));
  return <Navigate to={home?.[1] || '/settings'} replace />;
}

export function AppRouter() {
  return (
    <HashRouter>
      <Routes>
        <Route path="/login" element={<LoginPage />} />
        <Route element={<ProtectedRoute><DashboardLayout /></ProtectedRoute>}>
          <Route path="/" element={<HomeRedirect />} />
          <Route path="/overview" element={<ProtectedRoute permission="overview.read"><DashboardPage /></ProtectedRoute>} />
          <Route path="/transactions" element={<ProtectedRoute permission="transactions.read"><TransactionsPage /></ProtectedRoute>} />
          <Route path="/transactions/:transactionId" element={<ProtectedRoute permission="transactions.read"><TransactionDetailsPage /></ProtectedRoute>} />
          <Route path="/cases" element={<ProtectedRoute permission="fraud-cases.read"><FraudCasesPage /></ProtectedRoute>} />
          <Route path="/users" element={<ProtectedRoute permission="customers.read"><UsersPage /></ProtectedRoute>} />
          <Route path="/reports" element={<ProtectedRoute permission="reports.read"><ReportsPage /></ProtectedRoute>} />
          <Route path="/settings" element={<SettingsPage />} />
          <Route path="/staff" element={<ProtectedRoute permission={['staff.manage', 'permissions.manage']}><StaffManagementPage /></ProtectedRoute>} />
        </Route>
        <Route path="*" element={<Navigate to="/" replace />} />
      </Routes>
    </HashRouter>
  );
}
