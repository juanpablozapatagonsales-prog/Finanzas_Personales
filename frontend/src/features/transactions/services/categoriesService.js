import { apiClient } from "../../../shared/services/apiClient.js";

export const getCategories = () => apiClient.get("/api/categories");
