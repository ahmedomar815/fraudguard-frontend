import { apiRequest } from './apiClient.js';

export function getStaffUsers({ page = 1, pageSize = 100, search = '' } = {}) {
  const query = new URLSearchParams({ page, pageSize });
  if (search.trim()) query.set('search', search.trim());
  return apiRequest(`/staff?${query}`);
}

export const getPermissionCatalog = () => apiRequest('/staff/permissions');
export const getStaffRoles = () => apiRequest('/staff/roles');
export const createStaffAccount = payload => apiRequest('/staff', { method: 'POST', body: JSON.stringify(payload) });
export const updateStaffAccount = (id, payload) => apiRequest(`/staff/${id}`, { method: 'PUT', body: JSON.stringify(payload) });
export const updateStaffRoles = (id, roleNames) => apiRequest(`/staff/${id}/roles`, { method: 'PUT', body: JSON.stringify({ roleNames }) });
export const updateStaffStatus = (id, status) => apiRequest(`/staff/${id}/status`, { method: 'PATCH', body: JSON.stringify({ status }) });
export const createStaffRole = payload => apiRequest('/staff/roles', { method: 'POST', body: JSON.stringify(payload) });
export const updateRolePermissions = (name, permissions) => apiRequest(`/staff/roles/${encodeURIComponent(name)}/permissions`, { method: 'PUT', body: JSON.stringify({ permissions }) });
export const deleteStaffRole = name => apiRequest(`/staff/roles/${encodeURIComponent(name)}`, { method: 'DELETE' });
