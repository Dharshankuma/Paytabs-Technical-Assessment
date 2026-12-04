import { Menu, Shield, UserCheck } from 'lucide-react';
import { ROLES } from '../../utils/constants';

export default function Navbar({ pageTitle, user, onToggleSidebar }) {
  const isAdmin = user?.role === ROLES.SUPER_ADMIN;

  return (
    <header className="app-topbar d-flex align-items-center justify-content-between px-3 px-lg-4">
      <div className="d-flex align-items-center gap-3 min-w-0">
        <button
          type="button"
          className="btn btn-sm btn-outline-navy d-lg-none d-inline-flex align-items-center justify-content-center p-2"
          onClick={onToggleSidebar}
          aria-label="Open navigation menu"
        >
          <Menu size={18} />
        </button>

        <div className="min-w-0">
          <h1 className="h6 fw-semibold mb-0 text-dark text-truncate">{pageTitle}</h1>
        </div>
      </div>

      <div className="d-flex align-items-center gap-3">
        <div className="d-flex align-items-center gap-2 ps-2 border-start">
          <div
            className="d-flex align-items-center justify-content-center rounded-circle"
            style={{
              width: 34,
              height: 34,
              backgroundColor: 'var(--navy-900)',
              color: '#ffffff',
            }}
          >
            {isAdmin ? <Shield size={16} /> : <UserCheck size={16} />}
          </div>
          <div className="d-none d-md-block lh-sm">
            <div className="fw-semibold text-dark" style={{ fontSize: '0.84rem' }}>
              {user?.username || 'User'}
            </div>
            <div className="text-muted" style={{ fontSize: '0.72rem' }}>
              {isAdmin ? 'Super Admin' : user?.customerId || 'Customer'}
            </div>
          </div>
        </div>
      </div>
    </header>
  );
}
