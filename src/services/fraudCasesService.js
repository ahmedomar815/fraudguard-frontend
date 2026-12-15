import { apiRequest } from './apiClient.js';

export function getFraudCases({ page = 1, pageSize = 50, search = '', status = '' } = {}) {
  const query = new URLSearchParams({ page, pageSize });
  if (search.trim()) query.set('search', search.trim());
  if (status && status !== 'All statuses') query.set('status', status);
  return apiRequest(`/fraud-cases?${query}`);
}
