
import { useCallback, useEffect, useState } from "react";

import {
  getCategoriesRequest,
  createCategoryRequest,
  updateCategoryRequest,
  deleteCategoryRequest,
  reassignCategoryTransactionsRequest,
} from "../services/categoriesService.js";

// Ordenar categorías por tipo y nombre.
function sortCategories(categories) {
  return [...categories].sort(
    (a, b) =>
      String(a.type).localeCompare(String(b.type)) ||
      String(a.name).localeCompare(String(b.name), "es"),
  );
}

export function useCategories() {
  const [categories, setCategories] = useState([]);

  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);

  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");

  // Consultar categorías del usuario.
  const loadCategories = useCallback(async () => {
    setLoading(true);
    setError("");

    try {
      const result = await getCategoriesRequest();

      setCategories(sortCategories(result));

      return true;
    } catch (err) {
      setError(err.message || "No se pudieron cargar las categorías.");

      return false;
    } finally {
      setLoading(false);
    }
  }, []);

  // Cargar categorías al montar el componente.
  useEffect(() => {
    let active = true;

    Promise.resolve().then(() => {
      if (active) {
        loadCategories();
      }
    });

    return () => {
      active = false;
    };
  }, [loadCategories]);

  // Crear categoría.
  const addCategory = async (categoryData) => {
    setSaving(true);
    setError("");
    setSuccess("");

    try {
      const response = await createCategoryRequest(categoryData);

      if (response.category) {
        setCategories((previous) =>
          sortCategories([...previous, response.category]),
        );
      } else {
        await loadCategories();
      }

      setSuccess(
        response.message || "Categoría creada correctamente.",
      );

      return true;
    } catch (err) {
      setError(err.message || "No se pudo crear la categoría.");

      return false;
    } finally {
      setSaving(false);
    }
  };

  // Actualizar categoría.
  const editCategory = async (id, categoryData) => {
    setSaving(true);
    setError("");
    setSuccess("");

    try {
      const response = await updateCategoryRequest(id, categoryData);

      if (response.category) {
        setCategories((previous) =>
          sortCategories(
            previous.map((category) =>
              String(category.id) === String(id)
                ? response.category
                : category,
            ),
          ),
        );
      } else {
        await loadCategories();
      }

      setSuccess(
        response.message || "Categoría actualizada correctamente.",
      );

      return true;
    } catch (err) {
      setError(err.message || "No se pudo actualizar la categoría.");

      return false;
    } finally {
      setSaving(false);
    }
  };

  // Eliminar categoría.
  const removeCategory = async (id) => {
    setSaving(true);
    setError("");
    setSuccess("");

    try {
      const response = await deleteCategoryRequest(id);

      setCategories((previous) =>
        previous.filter(
          (category) => String(category.id) !== String(id),
        ),
      );

      setSuccess(
        response.message || "Categoría eliminada correctamente.",
      );

      return true;
    } catch (err) {
      if (err.status === 409 && Number.isInteger(err.transactionsCount)) {
        return {
          conflict: true,
          transactionsCount: err.transactionsCount,
        };
      }

      setError(err.message || "No se pudo eliminar la categoría.");

      return false;
    } finally {
      setSaving(false);
    }
  };

  const reassignCategoryTransactions = async (id, targetCategoryId) => {
    setSaving(true);
    setError("");
    setSuccess("");

    try {
      return await reassignCategoryTransactionsRequest(id, targetCategoryId);
    } catch (err) {
      setError(err.message || "No se pudieron mover los movimientos.");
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
    categories,
    loading,
    saving,
    error,
    success,
    loadCategories,
    addCategory,
    editCategory,
    removeCategory,
    reassignCategoryTransactions,
    clearMessages,
  };
}
