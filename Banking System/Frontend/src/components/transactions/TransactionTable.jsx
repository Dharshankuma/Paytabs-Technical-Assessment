import { ArrowDownLeft, ArrowUpRight, CreditCard } from 'lucide-react';
import TransactionStatusBadge from './TransactionStatusBadge';
import {
  formatDateTime,
  formatINR,
  formatTransactionType,
  maskCardNumber,
} from '../../utils/formatters';

export default function TransactionTable({
  transactions = [],
  showCardColumn = false,
  showCustomerColumn = false,
}) {
  return (
    <div className="table-responsive">
      <table className="table bank-table mb-0 align-middle">
        <thead>
          <tr>
            <th>Transaction Reference</th>
            {showCardColumn ? <th>Card Number</th> : null}
            {showCustomerColumn ? <th>Customer ID</th> : null}
            <th>Transaction Type</th>
            <th className="text-end">Amount</th>
            <th>Status</th>
            <th>Date and Time</th>
          </tr>
        </thead>
        <tbody>
          {transactions.map((tx) => {
            const isTopUp = String(tx.type).toLowerCase() === 'topup';
            const cardDisplay =
              tx.maskedCardNumber || tx.cardNumber
                ? maskCardNumber(tx.maskedCardNumber || tx.cardNumber)
                : '—';

            return (
              <tr key={tx.transactionId}>
                <td>
                  <div className="fw-semibold text-dark tabular-nums" style={{ fontSize: '0.84rem' }}>
                    {tx.transactionId}
                  </div>
                  {tx.message ? (
                    <div className="text-muted" style={{ fontSize: '0.75rem' }}>
                      {tx.message}
                    </div>
                  ) : null}
                </td>

                {showCardColumn ? (
                  <td>
                    <span className="d-inline-flex align-items-center gap-2 text-secondary tabular-nums">
                      <CreditCard size={15} className="text-muted flex-shrink-0" />
                      <span>{cardDisplay}</span>
                    </span>
                  </td>
                ) : null}

                {showCustomerColumn ? (
                  <td>
                    <span
                      className="badge rounded-2 fw-medium text-dark border"
                      style={{ backgroundColor: 'var(--bg-subtle)', fontSize: '0.78rem' }}
                    >
                      {tx.customerId || '—'}
                    </span>
                  </td>
                ) : null}

                <td>
                  <span className="d-inline-flex align-items-center gap-2 fw-medium">
                    <span
                      className="d-inline-flex align-items-center justify-content-center rounded-circle"
                      style={{
                        width: 26,
                        height: 26,
                        backgroundColor: isTopUp ? '#EFF6FF' : '#F1F5F9',
                        color: isTopUp ? '#1D4ED8' : '#334155',
                      }}
                    >
                      {isTopUp ? <ArrowDownLeft size={14} /> : <ArrowUpRight size={14} />}
                    </span>
                    <span>{formatTransactionType(tx.type)}</span>
                  </span>
                </td>

                <td className="text-end fw-semibold tabular-nums">
                  <span className={isTopUp ? 'text-dark' : 'text-secondary'}>
                    {isTopUp ? '+' : '−'} {formatINR(tx.amount)}
                  </span>
                </td>

                <td>
                  <TransactionStatusBadge status={tx.status} />
                </td>

                <td className="text-secondary tabular-nums" style={{ whiteSpace: 'nowrap' }}>
                  {formatDateTime(tx.createdAt)}
                </td>
              </tr>
            );
          })}
        </tbody>
      </table>
    </div>
  );
}
