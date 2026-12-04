import { useEffect, useMemo, useState } from 'react';

export default function useTransactionFilters(transactions = [], pageSize = 8) {
  const [searchQuery, setSearchQuery] = useState('');
  const [statusFilter, setStatusFilter] = useState('ALL');
  const [typeFilter, setTypeFilter] = useState('ALL');
  const [dateFilter, setDateFilter] = useState('');
  const [currentPage, setCurrentPage] = useState(1);

  const filteredTransactions = useMemo(() => {
    const query = searchQuery.trim().toLowerCase();

    return transactions.filter((tx) => {
      if (statusFilter !== 'ALL' && String(tx.status).toUpperCase() !== statusFilter) {
        return false;
      }

      if (typeFilter !== 'ALL' && String(tx.type).toLowerCase() !== typeFilter) {
        return false;
      }

      if (dateFilter) {
        const txDate = tx.createdAt ? String(tx.createdAt).slice(0, 10) : '';
        if (txDate !== dateFilter) {
          return false;
        }
      }

      if (query) {
        const searchable = [
          tx.transactionId,
          tx.customerId,
          tx.maskedCardNumber,
          tx.type,
          tx.status,
          tx.message,
          String(tx.amount),
        ]
          .filter(Boolean)
          .join(' ')
          .toLowerCase();

        if (!searchable.includes(query)) {
          return false;
        }
      }

      return true;
    });
  }, [transactions, searchQuery, statusFilter, typeFilter, dateFilter]);

  const totalPages = Math.max(1, Math.ceil(filteredTransactions.length / pageSize));

  useEffect(() => {
    setCurrentPage(1);
  }, [searchQuery, statusFilter, typeFilter, dateFilter, transactions.length]);

  useEffect(() => {
    if (currentPage > totalPages) {
      setCurrentPage(totalPages);
    }
  }, [currentPage, totalPages]);

  const paginatedTransactions = useMemo(() => {
    const startIndex = (currentPage - 1) * pageSize;
    return filteredTransactions.slice(startIndex, startIndex + pageSize);
  }, [filteredTransactions, currentPage, pageSize]);

  const hasActiveFilters =
    Boolean(searchQuery.trim()) ||
    statusFilter !== 'ALL' ||
    typeFilter !== 'ALL' ||
    Boolean(dateFilter);

  const resetFilters = () => {
    setSearchQuery('');
    setStatusFilter('ALL');
    setTypeFilter('ALL');
    setDateFilter('');
    setCurrentPage(1);
  };

  return {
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
  };
}
