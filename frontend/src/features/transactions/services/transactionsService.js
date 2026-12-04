
const API_URL = "http://localhost:4000/api";

function getToken() {
  return (
    localStorage.getItem("token") ||
    localStorage.getItem("accessToken") ||
    localStorage.getItem("authToken") ||
    ""
  );
}

function getHeaders() {
  const token = getToken();

  return {
    "Content-Type": "application/json",
    ...(token ? { Authorization: `Bearer ${token}` } : {}),
  };
}

async function parseResponse(res) {
  const data = await res.json().catch(() => ({}));

  if (!res.ok) {
    const details = data.errors?.join(", ");

    throw new Error(
      details
        ? `${data.message}: ${details}`
        : data.message || `Error HTTP ${res.status}`
    );
  }

  return data;
}

export async function getCategoriesRequest() {
  const res = await fetch(`${API_URL}/categories`, {
    headers: getHeaders(),
  });

  const data = await parseResponse(res);

  return Array.isArray(data)
    ? data
    : data.categories || data.data || [];
}

export async function getTransactionsRequest({
  page = 1,
  limit = 50,
} = {}) {
  const res = await fetch(
    `${API_URL}/transactions?page=${page}&limit=${limit}`,
    { headers: getHeaders() }
  );

  const data = await parseResponse(res);

  return Array.isArray(data)
    ? data
    : data.transactions || data.data || data.items || [];
}

export async function createTransactionRequest(payload) {
  const res = await fetch(`${API_URL}/transactions`, {
    method: "POST",
    headers: getHeaders(),
    body: JSON.stringify(payload),
  });

  const data = await parseResponse(res);

  return data.transaction || data.data || data;
}

export async function updateTransactionRequest(id, payload) {
  const res = await fetch(`${API_URL}/transactions/${id}`, {
    method: "PUT",
    headers: getHeaders(),
    body: JSON.stringify(payload),
  });

  const data = await parseResponse(res);

  return data.transaction || data.data || data;
}

export async function deleteTransactionRequest(id) {
  const res = await fetch(`${API_URL}/transactions/${id}`, {
    method: "DELETE",
    headers: getHeaders(),
  });

  return parseResponse(res);
}
import { apiClient } from "../../../shared/services/apiClient.js";

const BASE_URL = "/api/transactions";

export const getTransactions = (page = 1, limit = 20) =>
  apiClient.get(BASE_URL, { page, limit });

export const createTransaction = (transaction) =>
  apiClient.post(BASE_URL, transaction);

export const updateTransaction = (id, transaction) =>
  apiClient.put(`${BASE_URL}/${id}`, transaction);

export const deleteTransaction = (id) =>
  apiClient.delete(`${BASE_URL}/${id}`);
