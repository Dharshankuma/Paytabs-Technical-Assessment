import { ArrowLeftRight, LayoutDashboard, PlusCircle } from 'lucide-react';
import DashboardLayout from '../../components/layout/DashboardLayout';
import { ROUTES } from '../../utils/constants';

const CUSTOMER_NAV_ITEMS = [
  {
    label: 'Overview',
    to: ROUTES.CUSTOMER_OVERVIEW,
    icon: LayoutDashboard,
  },
  {
    label: 'My Transactions',
    to: ROUTES.CUSTOMER_TRANSACTIONS,
    icon: ArrowLeftRight,
  },
  {
    label: 'Top Up',
    to: ROUTES.CUSTOMER_TOPUP,
    icon: PlusCircle,
  },
];

const CUSTOMER_PAGE_TITLES = {
  [ROUTES.CUSTOMER_OVERVIEW]: 'Account Overview',
  [ROUTES.CUSTOMER_TRANSACTIONS]: 'My Transactions',
  [ROUTES.CUSTOMER_TOPUP]: 'Card Top Up',
};

export default function CustomerLayout() {
  return (
    <DashboardLayout
      navItems={CUSTOMER_NAV_ITEMS}
      roleLabel="Customer Banking"
      pageTitles={CUSTOMER_PAGE_TITLES}
    />
  );
}
