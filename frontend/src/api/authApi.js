import api from './axios'

export const adminLogin = (data) => api.post('/auth/admin/login', data)
export const workspaceLogin = (data) => api.post('/auth/workspace/login', data)
export const employeeLogin = (data) => api.post('/auth/employee/login', data)
export const getCurrentUser = () => api.get('/auth/me')
export const changePassword = (data) => api.post('/auth/change-password', data)
export const forgotPassword = (data) => api.post('/auth/forgot-password', data)
export const resetPassword = (data) => api.post('/auth/reset-password', data)
