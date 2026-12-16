import { Navigate, useLocation } from 'react-router-dom';
import { useAuth } from '../context/AuthContext.jsx';

export default function ProtectedRoute({ children, permission }) {
  const { isAuthenticated, loading, hasPermission } = useAuth();
  const location = useLocation();
  if (loading) return <main className="auth-loading" role="status">Checking your session…</main>;
  if (!isAuthenticated) return <Navigate to="/login" replace state={{ from: location }} />;
  const requiredPermissions = Array.isArray(permission) ? permission : permission ? [permission] : [];
  if (requiredPermissions.length > 0 && !requiredPermissions.some(hasPermission)) {
    return <section className="permission-denied" role="status"><span>Access restricted</span><h1>You don’t have access to this page</h1><p>Ask a Super Admin to add the required permission to one of your roles.</p></section>;
  }
  return children;
}
