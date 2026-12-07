
import { useCallback, useEffect, useMemo, useState } from "react";

import {
  createTransactionRequest,
  deleteTransactionRequest,
  getCategoriesRequest,
  getTransactionsRequest,
  updateTransactionRequest,
} from "../services/transactionsService";

const EMPTY_FILTERS = {
  startDate: "",
  endDate: "",
  type: "",
  categoryId: "",
  search: "",
};

export function useTransactions() {
  const [transactions, setTransactions] = useState([]);
  const [categories, setCategories] = useState([]);

  const [filters, setFilters] = useState(() => {
    const query = window.location.hash.split("?")[1] || "";
    const categoryId = new URLSearchParams(query).get("categoryId") || "";

    return { ...EMPTY_FILTERS, categoryId };
  });

  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");

  // Cargar movimientos y categorías aplicando los filtros.
  const loadAll = useCallback(
    async (filtersToApply = filters) => {
      setLoading(true);
      setError("");

      try {
        const [txList, catList] = await Promise.all([
          getTransactionsRequest({
            page: 1,
            limit: 50,
            ...filtersToApply,
          }),
          getCategoriesRequest().catch(() => []),
        ]);

        setTransactions(txList);
        setCategories(catList);
      } catch (err) {
        setError(
          err.message || "No se pudieron cargar los movimientos.",
        );
      } finally {
        setLoading(false);
      }
    },
    [filters],
  );

  // Recargar cuando cambian los filtros.
  useEffect(() => {
    let active = true;

    Promise.resolve().then(() => {
      if (active) {
        loadAll();
      }
    });

    return () => {
      active = false;
    };
  }, [loadAll]);

  // Aplicar filtros.
  const applyFilters = (newFilters) => {
    setFilters({
      ...EMPTY_FILTERS,
      ...newFilters,
    });
  };

  // Limpiar filtros.
  const clearFilters = () => {
    setFilters({ ...EMPTY_FILTERS });
  };

  // Crear transacción.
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

  // Editar transacción.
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

  // Eliminar transacción.
  const removeTransaction = async (id) => {
    setSaving(true);
    setError("");

    try {
      await deleteTransactionRequest(id);

      setTransactions((previous) =>
        previous.filter((item) => String(item.id) !== String(id)),
      );

      return true;
    } catch (err) {
      setError(err.message || "No se pudo eliminar el movimiento.");
      return false;
    } finally {
      setSaving(false);
    }
  };

  // Resumen de los movimientos obtenidos.
  const summary = useMemo(() => {
    const result = transactions.reduce(
      (acc, item) => {
        const amount = Number(item.amount) || 0;
        const type = String(item.type || "").toLowerCase();

        if (type === "income" || type === "ingreso") {
          acc.income += amount;
        } else {
          acc.expenses += amount;
        }

        acc.count += 1;

        return acc;
      },
      {
        income: 0,
        expenses: 0,
        count: 0,
      },
    );

    return {
      ...result,
      balance: result.income - result.expenses,
    };
  }, [transactions]);

  return {
    transactions,
    categories,
    filters,
    loading,
    saving,
    error,
    summary,
    reload: loadAll,
    applyFilters,
    clearFilters,
    addTransaction,
    editTransaction,
    removeTransaction,
  };
}
