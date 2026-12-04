import { RefreshCw, RotateCcw } from 'lucide-react';
import SearchBar from '../common/SearchBar';
import FilterDropdown from '../common/FilterDropdown';
import Pagination from '../common/Pagination';
import LoadingSpinner from '../common/LoadingSpinner';
import EmptyState from '../common/EmptyState';
import TransactionTable from './TransactionTable';
import useTransactionFilters from '../../hooks/useTransactionFilters';

const STATUS_OPTIONS = [
  { value: 'ALL', label: 'All Statuses' },
  { value: 'SUCCESS', label: 'Success' },
  { value: 'DECLINED', label: 'Declined' },
];

const TYPE_OPTIONS = [
  { value: 'ALL', label: 'All Types' },
  { value: 'topup', label: 'Top Up' },
  { value: 'withdraw', label: 'Withdraw' },
];

export default function TransactionLedgerPanel({
  title = 'Transactions',
  subtitle,
  transactions = [],
  isLoading = false,
  error = null,
  onRefresh,
  showCardColumn = false,
  showCustomerColumn = false,
  showDateFilter = true,
  pageSize = 8,
  searchPlaceholder = 'Search by reference, type, or status...',
}) {
  const {
    searchQuery,
    setSearchQuery,
    statusFilter,
    setStatusFilter,
    typeFilter,
    setTypeFilter,
    dateFilter,
    setDateFilter,
    currentPage,
    setCurrentPage,
    totalPages,
    filteredTransactions,
    paginatedTransactions,
    hasActiveFilters,
    resetFilters,
  } = useTransactionFilters(transactions, pageSize);

  return (
    <div className="bank-card overflow-hidden">
      <div className="p-3 p-md-4 border-bottom">
        <div className="d-flex flex-column flex-md-row align-items-md-center justify-content-between gap-2 mb-3">
          <div>
            <h2 className="h6 fw-semibold mb-1 text-dark">{title}</h2>
            {subtitle ? <p className="text-secondary small mb-0">{subtitle}</p> : null}
          </div>

          <div className="d-flex align-items-center gap-2">
            {hasActiveFilters ? (
              <button
                type="button"
                className="btn btn-sm btn-outline-navy d-inline-flex align-items-center gap-1"
                onClick={resetFilters}
              >
                <RotateCcw size={14} />
                <span>Reset</span>
              </button>
            ) : null}

            {onRefresh ? (
              <button
                type="button"
                className="btn btn-sm btn-outline-navy d-inline-flex align-items-center gap-1"
                onClick={onRefresh}
                disabled={isLoading}
              >
                <RefreshCw size={14} className={isLoading ? 'spin-icon' : ''} />
                <span>Refresh</span>
              </button>
            ) : null}
          </div>
        </div>

        <div className="row g-2">
          <div className={showDateFilter ? 'col-12 col-md-5' : 'col-12 col-md-6'}>
            <SearchBar
              value={searchQuery}
              onChange={setSearchQuery}
              placeholder={searchPlaceholder}
              ariaLabel="Search transactions"
            />
          </div>

          <div className={showDateFilter ? 'col-6 col-md-2' : 'col-6 col-md-3'}>
            <FilterDropdown
              id="tx-status-filter"
              label="Filter by status"
              value={statusFilter}
              onChange={setStatusFilter}
              options={STATUS_OPTIONS}
            />
          </div>

          <div className={showDateFilter ? 'col-6 col-md-2' : 'col-6 col-md-3'}>
            <FilterDropdown
              id="tx-type-filter"
              label="Filter by transaction type"
              value={typeFilter}
              onChange={setTypeFilter}
              options={TYPE_OPTIONS}
            />
          </div>

          {showDateFilter ? (
            <div className="col-12 col-md-3">
              <input
                type="date"
                className="form-control form-control-sm"
                style={{ height: '38px', borderRadius: 'var(--radius-sm)' }}
                value={dateFilter}
                onChange={(e) => setDateFilter(e.target.value)}
                aria-label="Filter by date"
              />
            </div>
          ) : null}
        </div>
      </div>

      {isLoading ? (
        <LoadingSpinner label="Loading transactions..." />
      ) : error ? (
        <div className="p-4">
          <div className="alert alert-danger mb-0 d-flex align-items-center justify-content-between gap-3">
            <span className="small">{error}</span>
            {onRefresh ? (
              <button type="button" className="btn btn-sm btn-outline-danger" onClick={onRefresh}>
                Retry
              </button>
            ) : null}
          </div>
        </div>
      ) : filteredTransactions.length === 0 ? (
        <EmptyState
          title={hasActiveFilters ? 'No matching transactions' : 'No transactions recorded yet'}
          description={
            hasActiveFilters
              ? 'Try clearing or adjusting your search query and filter criteria.'
              : 'Transactions will appear here once account activity takes place.'
          }
          actionLabel={hasActiveFilters ? 'Clear Filters' : undefined}
          onAction={hasActiveFilters ? resetFilters : undefined}
        />
      ) : (
        <>
          <TransactionTable
            transactions={paginatedTransactions}
            showCardColumn={showCardColumn}
            showCustomerColumn={showCustomerColumn}
          />
          <Pagination
            currentPage={currentPage}
            totalPages={totalPages}
            totalItems={filteredTransactions.length}
            pageSize={pageSize}
            onPageChange={setCurrentPage}
          />
        </>
      )}
    </div>
  );
}
