import { Link } from 'react-router-dom';
import { useAuth } from '../context/AuthContext.jsx';
import './AppShell.css';

export default function AppShell({ children, crumb }) {
  const { user, logout } = useAuth();

  return (
    <div className="shell">
      <header className="shell-header">
        <div className="shell-header-inner">
          <Link to="/projects" className="shell-brand">
            <span className="shell-brand-mark">§</span>
            Ledger
          </Link>

          {crumb && <span className="shell-crumb">{crumb}</span>}

          <div className="shell-user">
            <span className="shell-user-name">
              {user?.name}
              <span className="shell-user-role">{user?.role}</span>
            </span>
            <button className="shell-logout" onClick={logout}>
              Sign out
            </button>
          </div>
        </div>
      </header>
      <main className="shell-main">{children}</main>
    </div>
  );
}
