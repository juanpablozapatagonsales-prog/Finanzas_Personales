
import { useState, useEffect, useCallback } from "react";

import {
  getTransactions,
  createTransaction,
  updateTransaction,
  deleteTransaction,
} from "../services/transactionsService.js";

export function useTransactions() {
  const [transactions, setTransactions] = useState([]);
  const [pagination, setPagination] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [formError, setFormError] = useState("");

  const refreshTransactions = useCallback(async (page = 1) => {
    setLoading(true);
    setError("");

    try {
      const data = await getTransactions(page, 20);
      setTransactions(data.transactions || []);
      setPagination(data.pagination || null);
      return true;
    } catch (err) {
      setError(err.message || "No se pudieron cargar los movimientos");
      return false;
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    refreshTransactions();
  }, [refreshTransactions]);

  const addTransaction = async (transaction) => {
    setError("");
    setFormError("");

    try {
      await createTransaction(transaction);
      await refreshTransactions(1);
      return true;
    } catch (err) {
      setFormError(err.message);
      return false;
    }
  };

  const editTransaction = async (id, transaction) => {
    setError("");
    setFormError("");

    try {
      await updateTransaction(id, transaction);
      await refreshTransactions();
      return true;
    } catch (err) {
      setFormError(err.message);
      return false;
    }
  };

  const clearFormError = () => setFormError("");

  const removeTransaction = async (id) => {
    setError("");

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
    pagination,
    loading,
    error,
    formError,
    addTransaction,
    editTransaction,
    removeTransaction,
    clearFormError,
    refreshTransactions,
  };
}
