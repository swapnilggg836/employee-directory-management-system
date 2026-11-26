import { createContext, useCallback, useContext, useEffect, useState } from 'react'
import {
  adminLogin as apiAdminLogin,
  employeeLogin as apiEmployeeLogin,
  getCurrentUser,
  workspaceLogin as apiWorkspaceLogin,
} from '../api/authApi'

export const AuthContext = createContext(null)

export function getDashboardPath(user) {
  if (!user) return '/login'
  if (user.role === 'ADMIN') return '/admin/dashboard'
  if (user.role === 'WORKSPACE_OWNER') return '/workspace/dashboard'
  if (user.role === 'EMPLOYEE') {
    return user.must_change_password ? '/employee/change-password' : '/employee/dashboard'
  }
  return '/login'
}

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null)
  const [loading, setLoading] = useState(true)

  const refreshUser = useCallback(async () => {
    const token = localStorage.getItem('token')
    if (!token) {
      setUser(null)
      setLoading(false)
      return null
    }
    try {
      const res = await getCurrentUser()
      setUser(res.data)
      localStorage.setItem('user', JSON.stringify(res.data))
      return res.data
    } catch {
      localStorage.removeItem('token')
      localStorage.removeItem('user')
      setUser(null)
      return null
    } finally {
      setLoading(false)
    }
  }, [])

  useEffect(() => {
    refreshUser()
  }, [refreshUser])

  const _handleAuthSuccess = (data) => {
    localStorage.setItem('token', data.access_token)
    localStorage.setItem('user', JSON.stringify(data.user))
    setUser(data.user)
    return data
  }

  const signInAdmin = async (email, password, rememberMe = false) => {
    const res = await apiAdminLogin({ email, password, remember_me: rememberMe })
    return _handleAuthSuccess(res.data)
  }

  const signInWorkspace = async (email, password, rememberMe = false) => {
    const res = await apiWorkspaceLogin({ email, password, remember_me: rememberMe })
    return _handleAuthSuccess(res.data)
  }

  const signInEmployee = async (identifier, password, rememberMe = false) => {
    const res = await apiEmployeeLogin({ identifier, password, remember_me: rememberMe })
    return _handleAuthSuccess(res.data)
  }

  const signOut = useCallback(() => {
    localStorage.removeItem('token')
    localStorage.removeItem('user')
    setUser(null)
  }, [])

  return (
    <AuthContext.Provider
      value={{
        user,
        loading,
        signInAdmin,
        signInWorkspace,
        signInEmployee,
        signOut,
        refreshUser,
      }}
    >
      {children}
    </AuthContext.Provider>
  )
}

export function useAuth() {
  const ctx = useContext(AuthContext)
  if (!ctx) throw new Error('useAuth must be used within AuthProvider')
  return ctx
}
