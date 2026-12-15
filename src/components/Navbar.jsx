import { useLocation } from 'react-router-dom';
import { useTheme } from '../context/ThemeContext.jsx';

const titles = { overview: 'Overview', transactions: 'Transactions', cases: 'Fraud Cases', users: 'Users', reports: 'Reports & Analytics', staff: 'Staff & Roles', settings: 'Settings' };

export default function Navbar() {
  const location = useLocation();
  const { theme, cycleTheme } = useTheme();
  const section = location.pathname.split('/')[1] || 'overview';
  const isDetail = location.pathname.split('/').length > 2 && section === 'transactions';
  return (
    <header className="topbar">
      <label className="global-search"><span aria-hidden="true">⌕</span><input aria-label="Search transactions, cases, and users" placeholder="Search TX, case, user..." /></label>
      <div className="topbar-actions"><span className="topbar-context">{isDetail ? 'Transactions / Details' : titles[section]}</span><button className="theme-switch" onClick={cycleTheme} aria-label={`Current theme: ${theme}. Switch to the next theme.`} title={`Current theme: ${theme}; click to change`}><span aria-hidden="true">{theme === 'dark' ? '◐' : theme === 'light' ? '☼' : '☀'}</span><span>{theme[0].toUpperCase() + theme.slice(1)}</span></button><button className="icon-button notification-button" aria-label="Notifications">♧<i /></button></div>
    </header>
  );
}
