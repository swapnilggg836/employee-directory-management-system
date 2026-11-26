import { createContext, useCallback, useContext, useEffect, useState } from 'react'
import { getCurrentUser, signIn as apiSignIn, signUp as apiSignUp } from '../api/authApi'

export const AuthContext = createContext(null)

/**
 * AuthProvider stores the JWT in localStorage for this development-oriented build.
 * Production note: localStorage is accessible to JavaScript (XSS risk); migrate to
 * HttpOnly, Secure, SameSite cookies in production deployments.
 */
export function AuthProvider({ children }) {
  const [user, setUser] = useState(null)
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    const token = localStorage.getItem('token')
    if (!token) {
      setLoading(false)
      return
    }

    let isMounted = true
    getCurrentUser()
      .then((res) => {
        if (isMounted) {
          setUser(res.data)
          localStorage.setItem('user', JSON.stringify(res.data))
        }
      })
      .catch(() => {
        localStorage.removeItem('token')
        localStorage.removeItem('user')
        if (isMounted) setUser(null)
      })
      .finally(() => {
        if (isMounted) setLoading(false)
      })

    return () => {
      isMounted = false
    }
  }, [])

  const signIn = async (email, password, rememberMe = false) => {
    const res = await apiSignIn({ email, password, remember_me: rememberMe })
    localStorage.setItem('token', res.data.access_token)
    localStorage.setItem('user', JSON.stringify(res.data.user))
    setUser(res.data.user)
    return res.data
  }

  const signUp = async (full_name, email, password, confirm_password) => {
    const res = await apiSignUp({ full_name, email, password, confirm_password })
    return res.data
  }

  const signOut = useCallback(() => {
    localStorage.removeItem('token')
    localStorage.removeItem('user')
    setUser(null)
  }, [])

  return (
    <AuthContext.Provider value={{ user, loading, signIn, signUp, signOut }}>
      {children}
    </AuthContext.Provider>
  )
}

export function useAuth() {
  const ctx = useContext(AuthContext)
  if (!ctx) {
    throw new Error('useAuth must be used within AuthProvider')
  }
  return ctx
}
