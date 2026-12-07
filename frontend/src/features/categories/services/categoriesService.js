
import { apiClient } from "../../../shared/services/apiClient.js";

// Obtener las categorías del usuario autenticado.
export async function getCategoriesRequest() {
  const response = await apiClient.get("/api/categories");

  return Array.isArray(response.categories)
    ? response.categories
    : [];
}

// Crear una categoría.
export function createCategoryRequest(categoryData) {
  return apiClient.post("/api/categories", categoryData);
}

// Actualizar una categoría.
export function updateCategoryRequest(id, categoryData) {
  return apiClient.put(`/api/categories/${id}`, categoryData);
}

// Eliminar una categoría.
export function deleteCategoryRequest(id) {
  return apiClient.delete(`/api/categories/${id}`);
}

export function reassignCategoryTransactionsRequest(id, targetCategoryId) {
  return apiClient.patch(`/api/categories/${id}/reassign`, {
    targetCategoryId,
  });
}
