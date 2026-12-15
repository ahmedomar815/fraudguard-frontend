import { apiRequest } from './apiClient.js';

export function getReportsSummary() {
  return apiRequest('/reports/summary');
}
