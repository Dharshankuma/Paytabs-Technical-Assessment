import { useCallback, useEffect, useState } from 'react';
import { fetchAllTransactions } from '../services/adminService';
import { extractErrorMessage } from '../utils/formatters';

export default function useAdminTransactions() {
  const [transactions, setTransactions] = useState([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState(null);

  const loadTransactions = useCallback(async () => {
    setIsLoading(true);
    setError(null);
    try {
      const data = await fetchAllTransactions();
      setTransactions(Array.isArray(data) ? data : []);
    } catch (err) {
      setError(extractErrorMessage(err, 'Failed to load platform transactions.'));
    } finally {
      setIsLoading(false);
    }
  }, []);

  useEffect(() => {
    loadTransactions();
  }, [loadTransactions]);

  return {
    transactions,
    isLoading,
    error,
    refresh: loadTransactions,
  };
}
