import { useMemo } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import {
  ArrowLeftRight,
  ArrowRight,
  CheckCircle2,
  PlusCircle,
  RefreshCw,
  Wallet,
} from 'lucide-react';
import TransactionTable from '../../components/transactions/TransactionTable';
import LoadingSpinner from '../../components/common/LoadingSpinner';
import EmptyState from '../../components/common/EmptyState';
import useCustomerData from '../../hooks/useCustomerData';
import { ROUTES } from '../../utils/constants';
import { formatINR } from '../../utils/formatters';

export default function CustomerOverviewPage() {
  const navigate = useNavigate();
  const { balanceData, transactions, isLoading, error, refresh } = useCustomerData();

  const recentTransactions = useMemo(() => transactions.slice(0, 5), [transactions]);

  return (
    <div className="d-flex flex-column gap-4">
      <div className="d-flex flex-column flex-sm-row align-items-sm-center justify-content-between gap-2">
        <div>
          <h2 className="h5 fw-bold text-dark mb-1">Welcome to your account</h2>
          <p className="text-secondary small mb-0">
            View your available INR balance, recent card activity, and quick actions.
          </p>
        </div>

        <button
          type="button"
          className="btn btn-sm btn-outline-navy d-inline-flex align-items-center gap-2 align-self-start"
          onClick={refresh}
          disabled={isLoading}
        >
          <RefreshCw size={14} className={isLoading ? 'spin-icon' : ''} />
          <span>Refresh</span>
        </button>
      </div>

      {error ? (
        <div className="alert alert-danger d-flex align-items-center justify-content-between gap-3 mb-0">
          <span className="small">{error}</span>
          <button type="button" className="btn btn-sm btn-outline-danger" onClick={refresh}>
            Retry
          </button>
        </div>
      ) : null}

      {/* Top Row: Balance Card + Quick Actions */}
      <div className="row g-3">
        <div className="col-12 col-lg-7">
          <div
            className="bank-card p-4 h-100 text-white border-0"
            style={{ backgroundColor: 'var(--navy-900)' }}
          >
            <div className="d-flex align-items-start justify-content-between gap-3 mb-4">
              <div>
                <div className="small text-white-50 mb-1">Available Account Balance</div>
                <div
                  className="fw-bold tabular-nums"
                  style={{ fontSize: '2.15rem', letterSpacing: '-0.02em', lineHeight: 1.15 }}
                >
                  {isLoading ? 'Loading...' : formatINR(balanceData?.balance ?? 0)}
                </div>
              </div>

              <div
                className="d-flex align-items-center justify-content-center rounded-3"
                style={{
                  width: 46,
                  height: 46,
                  backgroundColor: 'rgba(255, 255, 255, 0.12)',
                  color: '#ffffff',
                }}
              >
                <Wallet size={22} />
              </div>
            </div>

            <div className="d-flex flex-wrap align-items-center justify-content-between gap-2 pt-3 border-top border-white border-opacity-10">
              <div className="small text-white-50">
                Customer ID:{' '}
                <span className="text-white fw-medium tabular-nums">
                  {balanceData?.customerId || '—'}
                </span>
              </div>

              {balanceData ? (
                <span
                  className="d-inline-flex align-items-center gap-1 px-2 py-1 rounded-pill small fw-medium"
                  style={{
                    backgroundColor: balanceData.active
                      ? 'rgba(16, 185, 129, 0.18)'
                      : 'rgba(239, 68, 68, 0.2)',
                    color: balanceData.active ? '#6EE7B7' : '#FCA5A5',
                    fontSize: '0.75rem',
                  }}
                >
                  <CheckCircle2 size={13} />
                  <span>{balanceData.active ? 'Card Active' : 'Card Inactive'}</span>
                </span>
              ) : null}
            </div>
          </div>
        </div>

        <div className="col-12 col-lg-5">
          <div className="bank-card p-4 h-100 d-flex flex-column justify-content-between">
            <div>
              <h3 className="h6 fw-semibold text-dark mb-1">Quick Actions</h3>
              <p className="text-secondary small mb-3">
                Add funds instantly or inspect your complete transaction statement.
              </p>
            </div>

            <div className="d-grid gap-2">
              <Link
                to={ROUTES.CUSTOMER_TOPUP}
                className="btn btn-navy py-2 px-3 d-flex align-items-center justify-content-between"
              >
                <span className="d-inline-flex align-items-center gap-2">
                  <PlusCircle size={18} />
                  <span>Top Up Balance</span>
                </span>
                <ArrowRight size={16} />
              </Link>

              <Link
                to={ROUTES.CUSTOMER_TRANSACTIONS}
                className="btn btn-outline-navy py-2 px-3 d-flex align-items-center justify-content-between"
              >
                <span className="d-inline-flex align-items-center gap-2">
                  <ArrowLeftRight size={18} />
                  <span>View Transactions</span>
                </span>
                <ArrowRight size={16} />
              </Link>
            </div>
          </div>
        </div>
      </div>

      {/* Recent Transactions */}
      <div className="bank-card overflow-hidden">
        <div className="p-3 p-md-4 border-bottom d-flex flex-column flex-sm-row align-items-sm-center justify-content-between gap-2">
          <div>
            <h3 className="h6 fw-semibold text-dark mb-1">Recent Transactions</h3>
            <p className="text-secondary small mb-0">
              Your latest account credits and withdrawals.
            </p>
          </div>
          <Link
            to={ROUTES.CUSTOMER_TRANSACTIONS}
            className="btn btn-sm btn-outline-navy d-inline-flex align-items-center gap-1 align-self-start"
          >
            <span>All My Transactions</span>
            <ArrowRight size={14} />
          </Link>
        </div>

        {isLoading ? (
          <LoadingSpinner label="Loading recent transactions..." />
        ) : recentTransactions.length === 0 ? (
          <EmptyState
            title="No transactions yet"
            description="Once you complete a top-up or withdrawal, it will appear in your statement."
            actionLabel="Top Up Now"
            onAction={() => navigate(ROUTES.CUSTOMER_TOPUP)}
          />
        ) : (
          <TransactionTable transactions={recentTransactions} />
        )}
      </div>
    </div>
  );
}
