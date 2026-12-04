import { apiClient } from '../../../shared/services/apiClient.js';
import { mockSummary } from './mockSummary.js';

const USE_MOCK = import.meta.env.VITE_USE_MOCK === 'true';

export async function fetchDashboardSummary(month) {
  if (USE_MOCK) return mockSummary(month);
  return apiClient.get('/api/dashboard/summary', { month });
}
