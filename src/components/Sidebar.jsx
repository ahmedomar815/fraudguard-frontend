import { NavLink, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext.jsx';

const links = [
  ['▦', 'Overview', '/overview', 'overview.read'],
  ['⇄', 'Transactions', '/transactions', 'transactions.read'],
  ['⚑', 'Fraud Cases', '/cases', 'fraud-cases.read'],
  ['♙', 'Users', '/users', 'customers.read'],
  ['▤', 'Reports', '/reports', 'reports.read'],
  ['♙', 'Staff & Roles', '/staff', ['staff.manage', 'permissions.manage']],
  ['⚙', 'Settings', '/settings', null],
];

export default function Sidebar() {
  const navigate = useNavigate();
  const { user, logout, hasPermission } = useAuth();
  const visibleLinks = links.filter(([, , , permission]) => !permission ||
    (Array.isArray(permission) ? permission.some(hasPermission) : hasPermission(permission)));
  async function handleLogout() {
    try { await logout(); }
    finally { navigate('/login', { replace: true }); }
  }
  return (
    <aside className="sidebar">
      <NavLink className="brand" to="/" aria-label="FraudGuard home">
        <span className="brand-mark" aria-hidden="true"><svg viewBox="0 0 40 40"><path d="M20 3 34 8v10c0 9-6 15-14 19C12 33 6 27 6 18V8z"/><path d="M13 20h14M15 15h10M15 25h10"/><path d="m16 29 4-4 4 4"/></svg></span>
        <span>Fraud<span>Guard</span></span>
      </NavLink>
      <nav className="side-nav" aria-label="Main navigation">
        {visibleLinks.map(([icon, label, to]) => <NavLink key={to} to={to} className={({ isActive }) => `nav-link${isActive ? ' active' : ''}`}><span className="nav-icon" aria-hidden="true">{icon}</span>{label}</NavLink>)}
      </nav>
      <div className="sidebar-profile"><div className="profile-avatar">{user?.fullName?.split(/\s+/).map(part=>part[0]).slice(0,2).join('')||'FG'}</div><div><strong>{user?.fullName||'FraudGuard User'}</strong><span>{user?.roles?.[0]||'Staff'}</span></div><button type="button" className="logout-button" aria-label="Log out" title="Log out" onClick={handleLogout}>Log out</button></div>
    </aside>
  );
}
