import { apiRequest } from './apiClient.js';

export function getTransactions({ page = 1, pageSize = 25, search = '', riskLevel = '', status = '' } = {}) {
  const query = new URLSearchParams({ page, pageSize });
  if (search.trim()) query.set('search', search.trim());
  if (riskLevel && riskLevel !== 'All risk') query.set('riskLevel', riskLevel);
  if (status && status !== 'All statuses') query.set('status', status);
  return apiRequest(`/transactions?${query}`);
}

export function getTransaction(displayCode) {
  return apiRequest(`/transactions/${encodeURIComponent(displayCode)}`);
}
