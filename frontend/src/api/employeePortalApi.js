import api from './axios'

export const getEmployeeDashboard = () => api.get('/employee/dashboard')
export const getEmployeeProfile = () => api.get('/employee/profile')
export const updateEmployeeProfile = (data) => api.put('/employee/profile', data)
export const getEmployeeDepartment = () => api.get('/employee/department')
