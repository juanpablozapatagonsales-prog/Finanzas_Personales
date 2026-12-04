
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
