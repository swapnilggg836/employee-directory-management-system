import { useEffect, useState } from 'react'
import { Link, useLocation, useNavigate } from 'react-router-dom'
import { Eye, EyeOff, KeyRound, Info } from 'lucide-react'
import { useAuth } from '../context/AuthContext'
import AuthLayout from '../components/auth/AuthLayout'
import { extractApiError, isValidEmail } from '../utils/errorUtils'
import toast from 'react-hot-toast'
import '../styles/auth.css'

const DEMO_CREDENTIALS = {
  email: 'demo@example.com',
  password: 'Demo@1234',
}

export default function SignIn() {
  const { signIn } = useAuth()
  const navigate = useNavigate()
  const location = useLocation()
  const [form, setForm] = useState({ email: '', password: '', rememberMe: false })
  const [errors, setErrors] = useState({})
  const [showPassword, setShowPassword] = useState(false)
  const [loading, setLoading] = useState(false)

  useEffect(() => {
    if (location.state?.prefillDemo) {
      setForm((prev) => ({
        ...prev,
        email: DEMO_CREDENTIALS.email,
        password: DEMO_CREDENTIALS.password,
      }))
    }
  }, [location.state])

  const handleFillDemo = () => {
    setForm((prev) => ({
      ...prev,
      email: DEMO_CREDENTIALS.email,
      password: DEMO_CREDENTIALS.password,
    }))
    setErrors({})
  }

  const validate = () => {
    const errs = {}
    if (!form.email.trim()) {
      errs.email = 'Email is required'
    } else if (!isValidEmail(form.email)) {
      errs.email = 'Enter a valid email address'
    }
    if (!form.password) {
      errs.password = 'Password is required'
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
      await signIn(form.email.trim().toLowerCase(), form.password, form.rememberMe)
      toast.success('Welcome back!')
      navigate('/')
    } catch (err) {
      const msg = extractApiError(err, 'Invalid email or password')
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
      headline="Manage Your Team Smarter"
      description="The private, modern employee directory built for growing teams and organizations."
    >
      <h2 className="auth-title">Welcome Back</h2>
      <p className="auth-subtitle">Sign in to access your private directory</p>
      {errors.general && (
        <div className="alert alert-error" role="alert">
          {errors.general}
        </div>
      )}
      <form onSubmit={handleSubmit} noValidate>
        <div className="form-group">
          <label htmlFor="signin-email" className="form-label">Email Address</label>
          <input
            id="signin-email"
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
          <label htmlFor="signin-password" className="form-label">Password</label>
          <div className="input-with-icon">
            <input
              id="signin-password"
              type={showPassword ? 'text' : 'password'}
              className={`form-input ${errors.password ? 'input-error' : ''}`}
              placeholder="Your password"
              autoComplete="current-password"
              value={form.password}
              onChange={(e) => setField('password', e.target.value)}
            />
            <button
              type="button"
              className="input-icon-btn"
              onClick={() => setShowPassword((prev) => !prev)}
              aria-label={showPassword ? 'Hide password' : 'Show password'}
            >
              {showPassword ? <EyeOff size={18} /> : <Eye size={18} />}
            </button>
          </div>
          {errors.password && <span className="field-error">{errors.password}</span>}
        </div>

        <div className="auth-options">
          <label className="checkbox-label" htmlFor="remember-me">
            <input
              id="remember-me"
              type="checkbox"
              checked={form.rememberMe}
              onChange={(e) => setField('rememberMe', e.target.checked)}
            />
            <span>Remember me (7-day session)</span>
          </label>
        </div>

        <button type="submit" className="btn btn-primary btn-full" disabled={loading}>
          {loading ? 'Signing in...' : 'Sign In'}
        </button>
      </form>

      <div className="demo-box" aria-label="Demo login credentials">
        <div className="demo-box-header">
          <span className="demo-box-title">
            <KeyRound size={15} /> Demo Workspace Login
          </span>
          <Link to="/demo" className="demo-guide-link">
            <Info size={14} /> Role Guide
          </Link>
        </div>
        <div className="demo-cred-row">
          <span>Email:</span>
          <code>{DEMO_CREDENTIALS.email}</code>
        </div>
        <div className="demo-cred-row">
          <span>Password:</span>
          <code>{DEMO_CREDENTIALS.password}</code>
        </div>
        <p className="demo-note">
          Each user gets a private workspace (no separate Admin or Employee login roles).
        </p>
        <button
          type="button"
          className="btn btn-secondary btn-sm btn-full"
          onClick={handleFillDemo}
        >
          Use Demo Account
        </button>
      </div>

      <p className="auth-switch">
        Don&apos;t have an account? <Link to="/signup">Create one</Link>
      </p>
    </AuthLayout>
  )
}
