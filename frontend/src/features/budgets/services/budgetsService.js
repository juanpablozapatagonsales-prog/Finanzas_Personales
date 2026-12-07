
import { apiClient } from "../../../shared/services/apiClient.js";

// Consultar todos los presupuestos o filtrar por mes.
export async function getBudgetsRequest(month = "") {
  const params = month ? { month } : undefined;

  const response = await apiClient.get("/api/budgets", params);

  return Array.isArray(response.budgets)
    ? response.budgets
    : [];
}

// Crear un presupuesto mensual.
export function createBudgetRequest(budgetData) {
  return apiClient.post("/api/budgets", budgetData);
}

// Actualizar el monto de un presupuesto.
export function updateBudgetRequest(id, budgetData) {
  return apiClient.put(`/api/budgets/${id}`, budgetData);
}

// Eliminar un presupuesto.
export function deleteBudgetRequest(id) {
  return apiClient.delete(`/api/budgets/${id}`);
}
