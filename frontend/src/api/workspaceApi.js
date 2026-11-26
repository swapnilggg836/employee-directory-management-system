import api from './axios'

export const registerWorkspace = (data) => api.post('/workspace/signup', data)
export const getWorkspaceStats = () => api.get('/workspace/stats')
export const getWorkspaceReports = () => api.get('/workspace/reports')
export const getWorkspaceSettings = () => api.get('/workspace/settings')
export const updateWorkspaceSettings = (data) => api.put('/workspace/settings', data)
export const getOwnerProfile = () => api.get('/workspace/profile')
export const updateOwnerProfile = (data) => api.put('/workspace/profile', data)

export const getEmployees = (params) => api.get('/workspace/employees', { params })
export const getEmployee = (id) => api.get(`/workspace/employees/${id}`)
export const createEmployee = (data) => api.post('/workspace/employees', data)
export const updateEmployee = (id, data) => api.put(`/workspace/employees/${id}`, data)
export const updateEmployeeStatus = (id, employment_status) =>
  api.patch(`/workspace/employees/${id}/status`, { employment_status })
export const deleteEmployee = (id) => api.delete(`/workspace/employees/${id}`)
export const exportEmployees = (params) =>
  api.get('/workspace/employees/export', { params, responseType: 'blob' })

export const getEmployeeAccounts = () => api.get('/workspace/accounts')
export const toggleEmployeeAccountStatus = (userId, is_active) =>
  api.patch(`/workspace/accounts/${userId}/status`, { is_active })
export const resetEmployeeAccountPassword = (userId) =>
  api.post(`/workspace/accounts/${userId}/reset-password`)
export const resendEmployeeActivation = (userId) =>
  api.post(`/workspace/accounts/${userId}/resend-activation`)
