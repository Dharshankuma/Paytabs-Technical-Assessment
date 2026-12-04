import TransactionLedgerPanel from '../../components/transactions/TransactionLedgerPanel';
import useCustomerData from '../../hooks/useCustomerData';

export default function CustomerTransactionsPage() {
  const { transactions, isLoading, error, refresh } = useCustomerData();

  return (
    <TransactionLedgerPanel
      title="My Transactions"
      subtitle="Complete history of top-ups and withdrawals on your account."
      transactions={transactions}
      isLoading={isLoading}
      error={error}
      onRefresh={refresh}
      showCardColumn={false}
      showCustomerColumn={false}
      showDateFilter
      pageSize={8}
      searchPlaceholder="Search by reference, type, or status..."
    />
  );
}
