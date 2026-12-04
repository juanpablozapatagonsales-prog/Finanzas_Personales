
import { useState, useEffect, useCallback } from 'react';

import {
  getTransactions,
  createTransaction,
  updateTransaction,
  deleteTransaction
} from '../services/transactionsService';

export function useTransactions() {
  const [transactions, setTransactions] = useState([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  const refreshTransactions = useCallback(async () => {
    setLoading(true);
    setError('');

    try {
      const data = await getTransactions();
      setTransactions(data.transactions || []);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    refreshTransactions();
  }, [refreshTransactions]);

  const addTransaction = async (transaction) => {
    try {
      await createTransaction(transaction);
      await refreshTransactions();
      return true;
    } catch (err) {
      setError(err.message);
      return false;
    }
  };

  const editTransaction = async (id, transaction) => {
    try {
      await updateTransaction(id, transaction);
      await refreshTransactions();
      return true;
    } catch (err) {
      setError(err.message);
      return false;
    }
  };

  const removeTransaction = async (id) => {
    try {
      await deleteTransaction(id);
      await refreshTransactions();
      return true;
    } catch (err) {
      setError(err.message);
      return false;
    }
  };

  return {
    transactions,
    loading,
    error,
    addTransaction,
    editTransaction,
    removeTransaction,
    refreshTransactions
  };
}
