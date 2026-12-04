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
    } finally {
      setSaving(false);
    }
  };

  const editTransaction = async (id, formValues) => {
    setSaving(true);
    setError("");
  const editTransaction = async (id, transaction) => {
    setError("");
    setFormError("");

    try {
      await updateTransactionRequest(id, formValues);
      await loadAll();
      return true;
    } catch (err) {
      setError(err.message || "No se pudo actualizar el movimiento.");
      setFormError(err.message);
      return false;
    } finally {
      setSaving(false);
    }
  };

  const clearFormError = () => setFormError("");

  const removeTransaction = async (id) => {
    setSaving(true);
    setError("");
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
    pagination,
    loading,
    saving,
    error,
    reload: loadAll,
    addTransaction,
    editTransaction,
    removeTransaction,
    formError,
    addTransaction,
    editTransaction,
    removeTransaction,
    clearFormError,
    refreshTransactions,
  };
}