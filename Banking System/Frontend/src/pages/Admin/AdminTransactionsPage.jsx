import TransactionLedgerPanel from '../../components/transactions/TransactionLedgerPanel';
import useAdminTransactions from '../../hooks/useAdminTransactions';

export default function AdminTransactionsPage() {
  const { transactions, isLoading, error, refresh } = useAdminTransactions();

  return (
    <TransactionLedgerPanel
      title="All Platform Transactions"
      subtitle="Search, filter, and audit every transaction across all customer accounts."
      transactions={transactions}
      isLoading={isLoading}
      error={error}
      onRefresh={refresh}
      showCustomerColumn
      showDateFilter
      pageSize={8}
      searchPlaceholder="Search by reference, customer ID, type, or status..."
    />
  );
}
