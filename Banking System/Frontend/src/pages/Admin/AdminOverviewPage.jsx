import { useMemo } from 'react';
import { Link } from 'react-router-dom';
import {
  Activity,
  ArrowRight,
  CheckCircle2,
  IndianRupee,
  RefreshCw,
  XCircle,
} from 'lucide-react';
import SummaryCard from '../../components/dashboard/SummaryCard';
import TransactionTable from '../../components/transactions/TransactionTable';
import LoadingSpinner from '../../components/common/LoadingSpinner';
import EmptyState from '../../components/common/EmptyState';
import useAdminTransactions from '../../hooks/useAdminTransactions';
import { ROUTES } from '../../utils/constants';
import { formatINR } from '../../utils/formatters';

export default function AdminOverviewPage() {
  const { transactions, isLoading, error, refresh } = useAdminTransactions();

  const metrics = useMemo(() => {
    const total = transactions.length;
    const successful = transactions.filter(
      (tx) => String(tx.status).toUpperCase() === 'SUCCESS'
    );
    const declined = transactions.filter(
      (tx) => String(tx.status).toUpperCase() === 'DECLINED'
    );
    const totalVolume = successful.reduce((sum, tx) => sum + Number(tx.amount || 0), 0);

    return {
      total,
      successfulCount: successful.length,
      declinedCount: declined.length,
      totalVolume,
    };
  }, [transactions]);

  const recentTransactions = useMemo(() => transactions.slice(0, 6), [transactions]);

  return (
    <div className="d-flex flex-column gap-4">
      <div className="d-flex flex-column flex-sm-row align-items-sm-center justify-content-between gap-2">
        <div>
          <h2 className="h5 fw-bold text-dark mb-1">Platform Transaction Overview</h2>
          <p className="text-secondary small mb-0">
            Real-time summary of card top-ups and withdrawals processed across all customers.
          </p>
        </div>

        <button
          type="button"
          className="btn btn-sm btn-outline-navy d-inline-flex align-items-center gap-2 align-self-start"
          onClick={refresh}
          disabled={isLoading}
        >
          <RefreshCw size={14} className={isLoading ? 'spin-icon' : ''} />
          <span>Refresh Data</span>
        </button>
      </div>

      {/* Summary Cards */}
      <div className="row g-3">
        <div className="col-12 col-sm-6 col-xl-3">
          <SummaryCard
            title="Total Transactions"
            value={isLoading ? '—' : metrics.total}
            subtitle="All recorded attempts"
            icon={Activity}
            tone="navy"
          />
        </div>
        <div className="col-12 col-sm-6 col-xl-3">
          <SummaryCard
            title="Successful Transactions"
            value={isLoading ? '—' : metrics.successfulCount}
            subtitle="Approved &amp; settled"
            icon={CheckCircle2}
            tone="success"
          />
        </div>
        <div className="col-12 col-sm-6 col-xl-3">
          <SummaryCard
            title="Declined Transactions"
            value={isLoading ? '—' : metrics.declinedCount}
            subtitle="Failed validation or limits"
            icon={XCircle}
            tone="danger"
          />
        </div>
        <div className="col-12 col-sm-6 col-xl-3">
          <SummaryCard
            title="Total Transaction Volume"
            value={isLoading ? '—' : formatINR(metrics.totalVolume)}
            subtitle="Settled INR volume"
            icon={IndianRupee}
            tone="blue"
          />
        </div>
      </div>

      {/* Recent Transactions Preview */}
      <div className="bank-card overflow-hidden">
        <div className="p-3 p-md-4 border-bottom d-flex flex-column flex-sm-row align-items-sm-center justify-content-between gap-2">
          <div>
            <h3 className="h6 fw-semibold text-dark mb-1">Latest Transactions</h3>
            <p className="text-secondary small mb-0">
              Showing the most recent activity across customer card accounts.
            </p>
          </div>
          <Link
            to={ROUTES.ADMIN_TRANSACTIONS}
            className="btn btn-sm btn-navy d-inline-flex align-items-center gap-1 align-self-start"
          >
            <span>View All Transactions</span>
            <ArrowRight size={14} />
          </Link>
        </div>

        {isLoading ? (
          <LoadingSpinner label="Loading platform transactions..." />
        ) : error ? (
          <div className="p-4">
            <div className="alert alert-danger mb-0 d-flex align-items-center justify-content-between gap-3">
              <span className="small">{error}</span>
              <button type="button" className="btn btn-sm btn-outline-danger" onClick={refresh}>
                Retry
              </button>
            </div>
          </div>
        ) : recentTransactions.length === 0 ? (
          <EmptyState
            title="No transactions recorded yet"
            description="Platform transactions will appear here as customers initiate top-ups or withdrawals."
          />
        ) : (
          <TransactionTable
            transactions={recentTransactions}
            showCustomerColumn
          />
        )}
      </div>
    </div>
  );
}
