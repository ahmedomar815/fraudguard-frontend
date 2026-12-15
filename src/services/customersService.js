import { apiRequest } from './apiClient.js';

export function getCustomers({ page = 1, pageSize = 50, search = '' } = {}) {
  const query = new URLSearchParams({ page, pageSize });
  if (search.trim()) query.set('search', search.trim());
  return apiRequest(`/customers?${query}`);
}
