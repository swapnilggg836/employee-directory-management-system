import { useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { Eye, EyeOff } from 'lucide-react'
import { useAuth } from '../context/AuthContext'
import AuthLayout from '../components/auth/AuthLayout'
import { extractApiError, isValidEmail } from '../utils/errorUtils'
import toast from 'react-hot-toast'
import '../styles/auth.css'

export default function SignUp() {
  const { signUp } = useAuth()
  const navigate = useNavigate()
  const [form, setForm] = useState({
    full_name: '',
    email: '',
    password: '',
    confirm_password: '',
  })
  const [errors, setErrors] = useState({})
  const [showPw, setShowPw] = useState(false)
  const [showCpw, setShowCpw] = useState(false)
  const [loading, setLoading] = useState(false)

  const validate = () => {
    const errs = {}
    if (!form.full_name || form.full_name.trim().length < 2) {
      errs.full_name = 'Full name must contain at least 2 characters'
    }
    if (!form.email.trim()) {
      errs.email = 'Email is required'
    } else if (!isValidEmail(form.email)) {
      errs.email = 'Enter a valid email address'
    }
    if (!form.password) {
      errs.password = 'Password is required'
    } else if (form.password.length < 8) {
      errs.password = 'Password must be at least 8 characters'
    } else if (!/[a-zA-Z]/.test(form.password)) {
      errs.password = 'Password must contain at least one letter'
    } else if (!/[0-9]/.test(form.password)) {
      errs.password = 'Password must contain at least one number'
    }
    if (!form.confirm_password) {
      errs.confirm_password = 'Please confirm your password'
    } else if (form.password !== form.confirm_password) {
      errs.confirm_password = 'Passwords do not match'
    }
    return errs
  }

  const handleSubmit = async (e) => {
    e.preventDefault()
    const errs = validate()
    if (Object.keys(errs).length > 0) {
      setErrors(errs)
      return
    }
    setLoading(true)
    setErrors({})
    try {
      await signUp(
        form.full_name.trim(),
        form.email.trim().toLowerCase(),
        form.password,
        form.confirm_password
      )
      toast.success('Account created! Please sign in.')
      navigate('/signin')
    } catch (err) {
      const msg = extractApiError(err, 'Registration failed')
      if (err.response?.data?.fields) {
        setErrors(err.response.data.fields)
      } else {
        setErrors({ general: msg })
      }
      toast.error(msg)
    } finally {
      setLoading(false)
    }
  }

  const setField = (key, val) => {
    setForm((prev) => ({ ...prev, [key]: val }))
    setErrors((prev) => ({ ...prev, [key]: '', general: '' }))
  }

  return (
    <AuthLayout
      headline="Build Your Team Directory"
      description="Create an isolated workspace to organize, filter, and export your employee records."
    >
      <h2 className="auth-title">Create Account</h2>
      <p className="auth-subtitle">Start managing your team today</p>
      {errors.general && (
        <div className="alert alert-error" role="alert">
          {errors.general}
        </div>
      )}
      <form onSubmit={handleSubmit} noValidate>
        <div className="form-group">
          <label htmlFor="signup-name" className="form-label">Full Name</label>
          <input
            id="signup-name"
            type="text"
            className={`form-input ${errors.full_name ? 'input-error' : ''}`}
            placeholder="Your full name"
            autoComplete="name"
            value={form.full_name}
            onChange={(e) => setField('full_name', e.target.value)}
          />
          {errors.full_name && <span className="field-error">{errors.full_name}</span>}
        </div>

        <div className="form-group">
          <label htmlFor="signup-email" className="form-label">Email Address</label>
          <input
            id="signup-email"
            type="email"
            className={`form-input ${errors.email ? 'input-error' : ''}`}
            placeholder="you@example.com"
            autoComplete="email"
            value={form.email}
            onChange={(e) => setField('email', e.target.value)}
          />
          {errors.email && <span className="field-error">{errors.email}</span>}
        </div>

        <div className="form-group">
          <label htmlFor="signup-password" className="form-label">Password</label>
          <div className="input-with-icon">
            <input
              id="signup-password"
              type={showPw ? 'text' : 'password'}
              className={`form-input ${errors.password ? 'input-error' : ''}`}
              placeholder="Min 8 chars, 1 letter + 1 number"
              autoComplete="new-password"
              value={form.password}
              onChange={(e) => setField('password', e.target.value)}
            />
            <button
              type="button"
              className="input-icon-btn"
              onClick={() => setShowPw((prev) => !prev)}
              aria-label={showPw ? 'Hide password' : 'Show password'}
            >
              {showPw ? <EyeOff size={18} /> : <Eye size={18} />}
            </button>
          </div>
          {errors.password && <span className="field-error">{errors.password}</span>}
        </div>

        <div className="form-group">
          <label htmlFor="signup-confirm-password" className="form-label">Confirm Password</label>
          <div className="input-with-icon">
            <input
              id="signup-confirm-password"
              type={showCpw ? 'text' : 'password'}
              className={`form-input ${errors.confirm_password ? 'input-error' : ''}`}
              placeholder="Repeat your password"
              autoComplete="new-password"
              value={form.confirm_password}
              onChange={(e) => setField('confirm_password', e.target.value)}
            />
            <button
              type="button"
              className="input-icon-btn"
              onClick={() => setShowCpw((prev) => !prev)}
              aria-label={showCpw ? 'Hide confirm password' : 'Show confirm password'}
            >
              {showCpw ? <EyeOff size={18} /> : <Eye size={18} />}
            </button>
          </div>
          {errors.confirm_password && (
            <span className="field-error">{errors.confirm_password}</span>
          )}
        </div>

        <button type="submit" className="btn btn-primary btn-full" disabled={loading}>
          {loading ? 'Creating account...' : 'Create Account'}
        </button>
      </form>
      <p className="auth-switch">
        Already have an account? <Link to="/signin">Sign in</Link>
      </p>
    </AuthLayout>
  )
}
