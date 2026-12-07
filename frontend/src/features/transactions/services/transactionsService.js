
import { apiClient } from "../../../shared/services/apiClient.js";

const TRANSACTIONS_URL = "/api/transactions";
const CATEGORIES_URL = "/api/categories";

// Obtener categorías del usuario autenticado
export async function getCategoriesRequest() {
  const data = await apiClient.get(CATEGORIES_URL);

  return Array.isArray(data)
    ? data
    : data.categories || data.data || [];
}

// Listar transacciones con paginación y filtros
export async function getTransactionsRequest({
  page = 1,
  limit = 50,
  startDate,
  endDate,
  type,
  categoryId,
  search,
} = {}) {
  const params = Object.fromEntries(
    Object.entries({
      page,
      limit,
      startDate,
      endDate,
      type,
      categoryId,
      search,
    }).filter(
      ([, value]) =>
        value !== undefined &&
        value !== null &&
        value !== "",
    ),
  );

  const data = await apiClient.get(TRANSACTIONS_URL, params);

  return Array.isArray(data)
    ? data
    : data.transactions || data.data || data.items || [];
}

// Registrar una transacción
export async function createTransactionRequest(payload) {
  const data = await apiClient.post(TRANSACTIONS_URL, payload);

  return data.transaction || data.data || data;
}

// Actualizar una transacción
export async function updateTransactionRequest(id, payload) {
  const data = await apiClient.put(
    `${TRANSACTIONS_URL}/${id}`,
    payload,
  );

  return data.transaction || data.data || data;
}

// Eliminar una transacción
export async function deleteTransactionRequest(id) {
  return apiClient.delete(`${TRANSACTIONS_URL}/${id}`);
}
