import { useCallback, useEffect, useState } from 'react';
import {
  fetchCustomerBalance,
  fetchCustomerTransactions,
} from '../services/customerService';
import { extractErrorMessage } from '../utils/formatters';

export default function useCustomerData({ includeTransactions = true } = {}) {
  const [balanceData, setBalanceData] = useState(null);
  const [transactions, setTransactions] = useState([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState(null);

  const loadData = useCallback(async () => {
    setIsLoading(true);
    setError(null);
    try {
      if (includeTransactions) {
        const [balanceRes, txRes] = await Promise.all([
          fetchCustomerBalance(),
          fetchCustomerTransactions(),
        ]);
        setBalanceData(balanceRes);
        setTransactions(Array.isArray(txRes) ? txRes : []);
      } else {
        const balanceRes = await fetchCustomerBalance();
        setBalanceData(balanceRes);
      }
    } catch (err) {
      setError(extractErrorMessage(err, 'Unable to load your account information.'));
    } finally {
      setIsLoading(false);
    }
  }, [includeTransactions]);

  useEffect(() => {
    loadData();
  }, [loadData]);

  return {
    balanceData,
    transactions,
    isLoading,
    error,
    refresh: loadData,
  };
}
