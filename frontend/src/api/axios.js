import axios from 'axios'

const api = axios.create({
  baseURL: import.meta.env.VITE_API_BASE_URL || 'http://localhost:5000/api',
  headers: {
    'Content-Type': 'application/json',
  },
})

api.interceptors.request.use(
  (config) => {
    const token = localStorage.getItem('token')
    if (token) {
      config.headers.Authorization = `Bearer ${token}`
    }
    return config
  },
  (error) => Promise.reject(error)
)

api.interceptors.response.use(
  (response) => response,
  (error) => {
    const status = error.response?.status
    const code = error.response?.data?.fields?.code
    const path = window.location.pathname

    if (status === 401) {
      localStorage.removeItem('token')
      localStorage.removeItem('user')
      const isAuthPage =
        path.includes('/login') ||
        path.includes('/signup') ||
        path.includes('/forgot-password') ||
        path.includes('/reset-password')
      if (!isAuthPage) {
        window.location.assign('/login')
      }
    } else if (status === 403 && (code === 'ACCOUNT_SUSPENDED' || code === 'WORKSPACE_SUSPENDED')) {
      if (!path.includes('/suspended') && !path.includes('/login')) {
        window.location.assign('/suspended')
      }
    }
    return Promise.reject(error)
  }
)

export default api
