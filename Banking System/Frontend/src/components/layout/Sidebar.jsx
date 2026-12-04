import { NavLink } from 'react-router-dom';
import { LogOut, X } from 'lucide-react';
import BrandLogo from '../common/BrandLogo';

export default function Sidebar({
  navItems = [],
  roleLabel,
  isOpen,
  onClose,
  onLogout,
}) {
  return (
    <>
      {isOpen ? (
        <div className="sidebar-backdrop d-lg-none" onClick={onClose} aria-hidden="true" />
      ) : null}

      <aside className={`app-sidebar ${isOpen ? 'is-open' : ''}`} aria-label="Sidebar Navigation">
        <div className="d-flex align-items-center justify-content-between px-3 py-3 border-bottom border-white border-opacity-10">
          <BrandLogo variant="light" />
          <button
            type="button"
            className="btn btn-link text-white-50 p-1 d-lg-none"
            onClick={onClose}
            aria-label="Close navigation menu"
          >
            <X size={20} />
          </button>
        </div>

        <div className="px-3 pt-3 pb-2">
          <div
            className="px-2 py-1 rounded-2 text-uppercase fw-semibold"
            style={{
              fontSize: '0.68rem',
              letterSpacing: '0.08em',
              color: 'rgba(255, 255, 255, 0.55)',
            }}
          >
            {roleLabel}
          </div>
        </div>

        <nav className="px-3 flex-grow-1 d-flex flex-column gap-1">
          {navItems.map((item) => {
            const Icon = item.icon;
            return (
              <NavLink
                key={item.to}
                to={item.to}
                onClick={onClose}
                className={({ isActive }) =>
                  `sidebar-nav-link ${isActive ? 'active' : ''}`
                }
              >
                <Icon size={18} strokeWidth={1.9} />
                <span>{item.label}</span>
              </NavLink>
            );
          })}
        </nav>

        <div className="p-3 border-top border-white border-opacity-10">
          <button
            type="button"
            onClick={onLogout}
            className="sidebar-nav-link w-100 border-0 bg-transparent text-start"
          >
            <LogOut size={18} strokeWidth={1.9} />
            <span>Logout</span>
          </button>
        </div>
      </aside>
    </>
  );
}
