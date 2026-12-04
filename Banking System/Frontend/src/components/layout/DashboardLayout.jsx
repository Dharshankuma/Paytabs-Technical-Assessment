import { useState } from 'react';
import { Outlet, useLocation, useNavigate } from 'react-router-dom';
import Sidebar from './Sidebar';
import Navbar from './Navbar';
import { useAuth } from '../../context/AuthContext';
import { useToast } from '../../context/ToastContext';
import { ROUTES } from '../../utils/constants';

export default function DashboardLayout({ navItems, roleLabel, pageTitles = {} }) {
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const { user, logout } = useAuth();
  const { showToast } = useToast();
  const navigate = useNavigate();
  const location = useLocation();

  const currentTitle = pageTitles[location.pathname] || 'Dashboard';

  const handleLogout = () => {
    logout();
    showToast({
      type: 'info',
      title: 'Signed out',
      message: 'Your session has been securely closed.',
    });
    navigate(ROUTES.LOGIN, { replace: true });
  };

  return (
    <div className="app-shell">
      <Sidebar
        navItems={navItems}
        roleLabel={roleLabel}
        isOpen={sidebarOpen}
        onClose={() => setSidebarOpen(false)}
        onLogout={handleLogout}
      />

      <div className="app-main">
        <Navbar
          pageTitle={currentTitle}
          user={user}
          onToggleSidebar={() => setSidebarOpen((prev) => !prev)}
        />

        <main className="app-content container-fluid" style={{ maxWidth: 1360 }}>
          <Outlet />
        </main>
      </div>
    </div>
  );
}
