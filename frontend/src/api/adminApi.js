import api from './axios'

export const getAdminStats = () => api.get('/admin/stats')
export const getWorkspaces = (params) => api.get('/admin/workspaces', { params })
export const getWorkspaceDetails = (id) => api.get(`/admin/workspaces/${id}`)
export const updateWorkspaceStatus = (id, status) =>
  api.patch(`/admin/workspaces/${id}/status`, { status })
export const getWorkspaceOwners = (params) => api.get('/admin/users', { params })
export const updateUserStatus = (id, is_active) =>
  api.patch(`/admin/users/${id}/status`, { is_active })
export const getPlatformEmployees = (params) => api.get('/admin/employees', { params })
export const createDepartment = (data) => api.post('/admin/departments', data)
export const updateDepartment = (id, data) => api.put(`/admin/departments/${id}`, data)
export const deleteDepartment = (id) => api.delete(`/admin/departments/${id}`)
export const getAuditLogs = (params) => api.get('/admin/audit-logs', { params })
export const getAdminSettings = () => api.get('/admin/settings')
export const updateAdminSettings = (data) => api.patch('/admin/settings', data)
