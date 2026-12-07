
import { useCallback, useEffect, useState } from "react";

import {
  getBudgetsRequest,
  createBudgetRequest,
  updateBudgetRequest,
  deleteBudgetRequest,
} from "../services/budgetsService.js";

import { getCategoriesRequest } from "../../categories/services/categoriesService.js";
import { currentMonth } from "../../../shared/utils/format.js";

export function useBudgets() {
  const [budgets, setBudgets] = useState([]);
  const [categories, setCategories] = useState([]);
  const [month, setMonth] = useState(currentMonth);

  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);

  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");

  // Cargar presupuestos y categorías de gasto.
  const loadBudgets = useCallback(
    async (monthToLoad = month) => {
      setLoading(true);
      setError("");

      try {
        const [budgetList, categoryList] = await Promise.all([
          getBudgetsRequest(monthToLoad),
          getCategoriesRequest(),
        ]);

        setBudgets(budgetList);

        setCategories(
          categoryList.filter(
            (category) => category.type === "expense",
          ),
        );

        return true;
      } catch (err) {
        setError(
          err.message || "No se pudieron cargar los presupuestos.",
        );

        return false;
      } finally {
        setLoading(false);
      }
    },
    [month],
  );

  // Cargar los presupuestos al montar y cuando cambia el mes.
  useEffect(() => {
    let active = true;

    Promise.resolve().then(() => {
      if (active) {
        loadBudgets(month);
      }
    });

    return () => {
      active = false;
    };
  }, [month, loadBudgets]);

  // Crear presupuesto.
  const addBudget = async (budgetData) => {
    setSaving(true);
    setError("");
    setSuccess("");

    try {
      const response = await createBudgetRequest(budgetData);

      setSuccess(
        response.message || "Presupuesto creado correctamente.",
      );

      await loadBudgets(month);

      return true;
    } catch (err) {
      setError(err.message || "No se pudo crear el presupuesto.");
      return false;
    } finally {
      setSaving(false);
    }
  };

  // Actualizar presupuesto.
  const editBudget = async (id, budgetData) => {
    setSaving(true);
    setError("");
    setSuccess("");

    try {
      const response = await updateBudgetRequest(id, budgetData);

      setSuccess(
        response.message || "Presupuesto actualizado correctamente.",
      );

      await loadBudgets(month);

      return true;
    } catch (err) {
      setError(err.message || "No se pudo actualizar el presupuesto.");
      return false;
    } finally {
      setSaving(false);
    }
  };

  // Eliminar presupuesto.
  const removeBudget = async (id) => {
    setSaving(true);
    setError("");
    setSuccess("");

    try {
      const response = await deleteBudgetRequest(id);

      setBudgets((previous) =>
        previous.filter(
          (budget) => String(budget.id) !== String(id),
        ),
      );

      setSuccess(
        response.message || "Presupuesto eliminado correctamente.",
      );

      return true;
    } catch (err) {
      setError(err.message || "No se pudo eliminar el presupuesto.");
      return false;
    } finally {
      setSaving(false);
    }
  };

  // Limpiar mensajes.
  const clearMessages = () => {
    setError("");
    setSuccess("");
  };

  return {
    budgets,
    categories,
    month,
    setMonth,
    loading,
    saving,
    error,
    success,
    loadBudgets,
    addBudget,
    editBudget,
    removeBudget,
    clearMessages,
  };
}
