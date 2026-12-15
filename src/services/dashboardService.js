import { apiRequest } from './apiClient.js';

export function getDashboardSummary() {
  return apiRequest('/dashboard/summary');
}

export function getRecentTransactions(pageSize = 12) {
  return apiRequest(`/transactions?page=1&pageSize=${pageSize}`);
}
