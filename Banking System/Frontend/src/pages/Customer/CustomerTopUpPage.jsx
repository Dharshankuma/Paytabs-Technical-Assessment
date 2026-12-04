import { useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  AlertCircle,
  ArrowRight,
  CheckCircle2,
  IndianRupee,
  PlusCircle,
  Wallet,
} from 'lucide-react';
import ConfirmationModal from '../../components/common/ConfirmationModal';
import TransactionTable from '../../components/transactions/TransactionTable';
import LoadingSpinner from '../../components/common/LoadingSpinner';
import EmptyState from '../../components/common/EmptyState';
import useCustomerData from '../../hooks/useCustomerData';
import { useAuth } from '../../context/AuthContext';
import { useToast } from '../../context/ToastContext';
import { submitCustomerTopUp } from '../../services/customerService';
import { ROUTES } from '../../utils/constants';
import { extractErrorMessage, formatINR } from '../../utils/formatters';

const PRESET_AMOUNTS = [500, 1000, 2500, 5000];

export default function CustomerTopUpPage() {
  const { user } = useAuth();
  const { showToast } = useToast();
  const {
    balanceData,
    transactions,
    isLoading: isAccountLoading,
    error: accountError,
    refresh: refreshCustomerData,
  } = useCustomerData({ includeTransactions: true });

  const [amount, setAmount] = useState('');
  const [fieldError, setFieldError] = useState('');
  const [isConfirmOpen, setIsConfirmOpen] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [resultState, setResultState] = useState(null);

  const recentTransactions = useMemo(() => transactions.slice(0, 5), [transactions]);

  const validateAmount = () => {
    const trimmed = String(amount).trim();
    const numericAmount = Number(trimmed);

    if (!trimmed || Number.isNaN(numericAmount)) {
      setFieldError('Please enter a valid top-up amount.');
      return false;
    }

    if (numericAmount <= 0) {
      setFieldError('Top-up amount must be greater than zero.');
      return false;
    }

    if (!/^\d+(\.\d{1,2})?$/.test(trimmed)) {
      setFieldError('Amount can have at most 2 decimal places.');
      return false;
    }

    setFieldError('');
    return true;
  };

  const handleOpenConfirmation = (event) => {
    event.preventDefault();
    if (isSubmitting) return;
    setResultState(null);
    if (validateAmount()) {
      setIsConfirmOpen(true);
    }
  };

  const handleConfirmTopUp = async () => {
    if (isSubmitting) return;
    setIsSubmitting(true);

    const submittedAmount = Number(amount);

    try {
      const response = await submitCustomerTopUp({ amount: submittedAmount });
      const isSuccess = Boolean(response?.success);

      setResultState({
        status: isSuccess ? 'success' : 'error',
        transactionReference: response?.transactionReference,
        message:
          response?.message ||
          (isSuccess ? 'Top-up successful.' : 'Top-up request could not be completed.'),
        updatedBalance: response?.updatedBalance,
        amount: response?.amount ?? submittedAmount,
      });

      if (isSuccess) {
        showToast({
          type: 'success',
          title: 'Top Up Successful',
          message: `${formatINR(response?.amount ?? submittedAmount)} added to your balance.`,
        });
        setAmount('');
        await refreshCustomerData();
      } else {
        showToast({
          type: 'error',
          title: 'Top Up Declined',
          message: response?.message || 'Top-up request was declined.',
        });
      }
    } catch (err) {
      const errorBody = err?.response?.data;
      const message = extractErrorMessage(err, 'Unable to process top-up request.');
      const transactionReference = errorBody?.transactionReference || null;

      setResultState({
        status: 'error',
        transactionReference,
        message,
        amount: submittedAmount,
      });
      showToast({
        type: 'error',
        title: 'Top Up Failed',
        message,
      });
    } finally {
      setIsSubmitting(false);
      setIsConfirmOpen(false);
    }
  };

  return (
    <div className="d-flex flex-column gap-4">
      <div className="row g-4">
        <div className="col-12 col-lg-7">
          <div className="bank-card p-4 p-md-5 h-100">
            <div className="mb-4">
              <h2 className="h5 fw-bold text-dark mb-1">Account Top Up</h2>
              <p className="text-secondary small mb-0">
                Add funds directly to your authenticated PayTabs account in INR.
              </p>
            </div>

            {resultState ? (
              <div
                className={`alert ${
                  resultState.status === 'success' ? 'alert-success' : 'alert-danger'
                } p-3 mb-4`}
                role="status"
              >
                <div className="d-flex align-items-start gap-2">
                  {resultState.status === 'success' ? (
                    <CheckCircle2 size={18} className="flex-shrink-0 mt-1" />
                  ) : (
                    <AlertCircle size={18} className="flex-shrink-0 mt-1" />
                  )}
                  <div className="flex-grow-1 small">
                    <div className="fw-semibold mb-1">
                      {resultState.status === 'success' ? 'Top Up Completed' : 'Top Up Failed'}
                    </div>
                    <div>{resultState.message}</div>
                    {resultState.transactionReference ? (
                      <div className="mt-1 tabular-nums">
                        Reference:{' '}
                        <span className="fw-semibold">{resultState.transactionReference}</span>
                      </div>
                    ) : null}
                    {resultState.updatedBalance !== null &&
                    resultState.updatedBalance !== undefined ? (
                      <div className="mt-1 tabular-nums">
                        Updated Balance:{' '}
                        <span className="fw-semibold">
                          {formatINR(resultState.updatedBalance)}
                        </span>
                      </div>
                    ) : null}
                  </div>
                </div>
              </div>
            ) : null}

            <form onSubmit={handleOpenConfirmation} noValidate>
              <div className="mb-3">
                <label htmlFor="topup-amount" className="form-label small fw-semibold text-dark">
                  Top-Up Amount (INR)
                </label>
                <div className="position-relative">
                  <IndianRupee
                    size={16}
                    className="position-absolute top-50 translate-middle-y text-muted"
                    style={{ left: '0.85rem', pointerEvents: 'none' }}
                  />
                  <input
                    id="topup-amount"
                    type="number"
                    min="0.01"
                    step="0.01"
                    className={`form-control tabular-nums ${fieldError ? 'is-invalid' : ''}`}
                    style={{ paddingLeft: '2.35rem', height: 44 }}
                    placeholder="Enter amount (e.g. 500)"
                    value={amount}
                    onChange={(e) => {
                      setAmount(e.target.value);
                      if (fieldError) {
                        setFieldError('');
                      }
                    }}
                    disabled={isSubmitting}
                  />
                  {fieldError ? <div className="invalid-feedback">{fieldError}</div> : null}
                </div>
              </div>

              <div className="mb-4">
                <div className="small text-secondary mb-2">Quick Select Amount</div>
                <div className="d-flex flex-wrap gap-2">
                  {PRESET_AMOUNTS.map((preset) => (
                    <button
                      key={preset}
                      type="button"
                      className={`btn btn-sm tabular-nums ${
                        Number(amount) === preset ? 'btn-navy' : 'btn-outline-navy'
                      }`}
                      onClick={() => {
                        setAmount(String(preset));
                        setFieldError('');
                      }}
                      disabled={isSubmitting}
                    >
                      + {formatINR(preset)}
                    </button>
                  ))}
                </div>
              </div>

              <button
                type="submit"
                className="btn btn-navy w-100 py-2 d-flex align-items-center justify-content-center gap-2"
                style={{ height: 44 }}
                disabled={isSubmitting}
              >
                {isSubmitting ? (
                  <>
                    <span
                      className="spinner-border spinner-border-sm"
                      role="status"
                      aria-hidden="true"
                    />
                    <span>Processing Top Up...</span>
                  </>
                ) : (
                  <>
                    <PlusCircle size={18} />
                    <span>Review &amp; Top Up</span>
                  </>
                )}
              </button>
            </form>
          </div>
        </div>

        <div className="col-12 col-lg-5">
          <div className="d-flex flex-column gap-3 h-100">
            <div
              className="bank-card p-4 text-white border-0"
              style={{ backgroundColor: 'var(--navy-900)' }}
            >
              <div className="d-flex align-items-center justify-content-between mb-2">
                <span className="small text-white-50">Current Balance</span>
                <Wallet size={18} className="text-white-50" />
              </div>
              <div className="h3 fw-bold tabular-nums mb-1">
                {isAccountLoading ? 'Loading...' : formatINR(balanceData?.balance ?? 0)}
              </div>
              <div className="small text-white-50">
                Customer ID:{' '}
                <span className="text-white">
                  {balanceData?.customerId || user?.customerId || '—'}
                </span>
              </div>
            </div>

            <div className="bank-card p-4 flex-grow-1 d-flex flex-column justify-content-between">
              <div>
                <h3 className="h6 fw-semibold text-dark mb-2">Authenticated Top-Up</h3>
                <p className="text-secondary small mb-3">
                  Your account is verified automatically from your active session token. Once
                  confirmed, your balance and transaction history update immediately.
                </p>
              </div>
              <div>
                <Link
                  to={ROUTES.CUSTOMER_TRANSACTIONS}
                  className="btn btn-sm btn-outline-navy d-inline-flex align-items-center gap-2"
                >
                  <span>View All My Transactions</span>
                  <ArrowRight size={14} />
                </Link>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Recent Transactions (auto-refreshed after Top-Up) */}
      <div className="bank-card overflow-hidden">
        <div className="p-3 p-md-4 border-bottom d-flex flex-column flex-sm-row align-items-sm-center justify-content-between gap-2">
          <div>
            <h3 className="h6 fw-semibold text-dark mb-1">Recent Transactions</h3>
            <p className="text-secondary small mb-0">
              Latest activity on your account, refreshed automatically after top-ups.
            </p>
          </div>
          <Link
            to={ROUTES.CUSTOMER_TRANSACTIONS}
            className="btn btn-sm btn-outline-navy d-inline-flex align-items-center gap-1 align-self-start"
          >
            <span>Full History</span>
            <ArrowRight size={14} />
          </Link>
        </div>

        {isAccountLoading ? (
          <LoadingSpinner label="Loading recent transactions..." />
        ) : accountError ? (
          <div className="p-4">
            <div className="alert alert-danger mb-0 d-flex align-items-center justify-content-between gap-3">
              <span className="small">{accountError}</span>
              <button
                type="button"
                className="btn btn-sm btn-outline-danger"
                onClick={refreshCustomerData}
              >
                Retry
              </button>
            </div>
          </div>
        ) : recentTransactions.length === 0 ? (
          <EmptyState
            title="No transactions yet"
            description="Your top-up and withdrawal records will appear here."
          />
        ) : (
          <TransactionTable transactions={recentTransactions} />
        )}
      </div>

      <ConfirmationModal
        isOpen={isConfirmOpen}
        title="Confirm Account Top Up"
        description="Please review the top-up amount below before submitting."
        details={[
          { label: 'Transaction Type', value: 'Top Up' },
          { label: 'Top-Up Amount', value: formatINR(amount || 0) },
        ]}
        confirmLabel="Confirm Top Up"
        cancelLabel="Cancel"
        isProcessing={isSubmitting}
        onConfirm={handleConfirmTopUp}
        onCancel={() => {
          if (!isSubmitting) setIsConfirmOpen(false);
        }}
      />
    </div>
  );
}
