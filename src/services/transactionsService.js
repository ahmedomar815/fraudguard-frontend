import { apiRequest } from './apiClient.js';

export function getTransactions({ page = 1, pageSize = 25, search = '', riskLevel = '', status = '', provider = '' } = {}) {
  const query = new URLSearchParams({ page, pageSize });
  if (search.trim()) query.set('search', search.trim());
  if (riskLevel && riskLevel !== 'All risk') query.set('riskLevel', riskLevel);
  if (status && status !== 'All statuses') query.set('status', status);
  if (provider && provider !== 'All providers') query.set('provider', provider);
  return apiRequest(`/transactions?${query}`);
}

export function getTransactionProviders() {
  return apiRequest('/providers');
}

export function getTransaction(displayCode) {
  return apiRequest(`/transactions/${encodeURIComponent(displayCode)}`);
}
