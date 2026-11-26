import api from './axios'

export const signIn = (data) => api.post('/auth/signin', data)
export const signUp = (data) => api.post('/auth/signup', data)
export const getCurrentUser = () => api.get('/auth/me')
