import { ArrowLeftRight, LayoutDashboard } from 'lucide-react';
import DashboardLayout from '../../components/layout/DashboardLayout';
import { ROUTES } from '../../utils/constants';

const ADMIN_NAV_ITEMS = [
  {
    label: 'Overview',
    to: ROUTES.ADMIN_OVERVIEW,
    icon: LayoutDashboard,
  },
  {
    label: 'All Transactions',
    to: ROUTES.ADMIN_TRANSACTIONS,
    icon: ArrowLeftRight,
  },
];

const ADMIN_PAGE_TITLES = {
  [ROUTES.ADMIN_OVERVIEW]: 'Super Admin Overview',
  [ROUTES.ADMIN_TRANSACTIONS]: 'All Transactions',
};

export default function AdminLayout() {
  return (
    <DashboardLayout
      navItems={ADMIN_NAV_ITEMS}
      roleLabel="Super Admin Portal"
      pageTitles={ADMIN_PAGE_TITLES}
    />
  );
}
