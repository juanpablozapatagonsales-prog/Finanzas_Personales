import { useCallback, useEffect, useState } from "react";
import {
  createTransactionRequest,
  deleteTransactionRequest,
  getCategoriesRequest,
  getTransactionsRequest,
  updateTransactionRequest,
} from "../services/transactionsService";

export function useTransactions() {
  const [transactions, setTransactions] = useState([]);
  const [categories, setCategories] = useState([]);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");

  const loadAll = useCallback(async () => {
    setLoading(true);
    setError("");
    try {
      const [txList, catList] = await Promise.all([
        getTransactionsRequest({ page: 1, limit: 50 }),
        getCategoriesRequest().catch(() => []),
      ]);
      setTransactions(txList);
      setCategories(catList);
    } catch (err) {
      setError(err.message || "No se pudieron cargar los movimientos.");
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadAll();
  }, [loadAll]);

  const addTransaction = async (formValues) => {
    setSaving(true);
    setError("");
    try {
      await createTransactionRequest(formValues);
      await loadAll();
      return true;
    } catch (err) {
      setError(err.message || "No se pudo guardar el movimiento.");
      return false;
    } finally {
      setSaving(false);
    }
  };

  const editTransaction = async (id, formValues) => {
    setSaving(true);
    setError("");
    try {
      await updateTransactionRequest(id, formValues);
      await loadAll();
      return true;
    } catch (err) {
      setError(err.message || "No se pudo actualizar el movimiento.");
      return false;
    } finally {
      setSaving(false);
    }
  };

  const removeTransaction = async (id) => {
    setSaving(true);
    setError("");
    try {
      await deleteTransactionRequest(id);
      setTransactions((prev) => prev.filter((item) => item.id !== id));
      return true;
    } catch (err) {
      setError(err.message || "No se pudo eliminar el movimiento.");
      return false;
    } finally {
      setSaving(false);
    }
  };

  return {
    transactions,
    categories,
    loading,
    saving,
    error,
    reload: loadAll,
    addTransaction,
    editTransaction,
    removeTransaction,
  };
}
