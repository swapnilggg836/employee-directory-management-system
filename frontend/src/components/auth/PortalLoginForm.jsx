import { useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { ArrowLeft, Eye, EyeOff, KeyRound } from 'lucide-react'
import AuthLayout from './AuthLayout'
import { extractApiError, isValidEmail } from '../../utils/errorUtils'
import toast from 'react-hot-toast'
import '../../styles/auth.css'

export default function PortalLoginForm({
  portalTitle,
  portalSubtitle,
  headline,
  description,
  identifierLabel = 'Email Address',
  identifierPlaceholder = 'you@company.com',
  identifierType = 'email',
  validateAsEmail = true,
  demoCredentials,
  showForgotPassword = true,
  showCreateWorkspace = false,
  onAuthenticate,
  getRedirectPath,
}) {
  const navigate = useNavigate()
  const [form, setForm] = useState({ identifier: '', password: '', rememberMe: false })
  const [errors, setErrors] = useState({})
  const [showPassword, setShowPassword] = useState(false)
  const [loading, setLoading] = useState(false)

  const validate = () => {
    const errs = {}
    if (!form.identifier.trim()) {
      errs.identifier = `${identifierLabel} is required`
    } else if (validateAsEmail && !isValidEmail(form.identifier)) {
      errs.identifier = 'Enter a valid email address'
    }
    if (!form.password) {
      errs.password = 'Password is required'
    }
    return errs
  }

  const handleFillDemo = () => {
    if (!demoCredentials) return
    setForm((prev) => ({
      ...prev,
      identifier: demoCredentials.identifier,
      password: demoCredentials.password,
    }))
    setErrors({})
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
      const data = await onAuthenticate(
        form.identifier.trim(),
        form.password,
        form.rememberMe
      )
      toast.success(`Signed in as ${data.user.full_name}`)
      navigate(getRedirectPath(data))
    } catch (err) {
      const code = err.response?.data?.fields?.code
      if (code === 'ACCOUNT_SUSPENDED' || code === 'WORKSPACE_SUSPENDED') {
        setErrors({ general: extractApiError(err, 'Account or workspace suspended') })
        toast.error(extractApiError(err))
        return
      }
      const msg = extractApiError(err, 'Sign in failed')
      if (err.response?.data?.fields && !err.response.data.fields.code) {
        setErrors(err.response.data.fields)
      } else {
        setErrors({ general: msg })
      }
      toast.error(msg)
    } finally {
      setLoading(false)
    }
  }

  const setField = (key, value) => {
    setForm((prev) => ({ ...prev, [key]: value }))
    setErrors((prev) => ({ ...prev, [key]: '', general: '' }))
  }

  return (
    <AuthLayout headline={headline} description={description}>
      <div style={{ marginBottom: '0.85rem' }}>
        <Link to="/login" className="demo-guide-link" style={{ fontSize: '0.82rem' }}>
          <ArrowLeft size={14} /> All Login Portals
        </Link>
      </div>

      <h2 className="auth-title">{portalTitle}</h2>
      <p className="auth-subtitle">{portalSubtitle}</p>

      {errors.general && (
        <div className="alert alert-error" role="alert">
          {errors.general}
        </div>
      )}

      <form onSubmit={handleSubmit} noValidate>
        <div className="form-group">
          <label htmlFor="portal-identifier" className="form-label">
            {identifierLabel}
          </label>
          <input
            id="portal-identifier"
            type={identifierType}
            className={`form-input ${errors.identifier || errors.email ? 'input-error' : ''}`}
            placeholder={identifierPlaceholder}
            value={form.identifier}
            onChange={(e) => setField('identifier', e.target.value)}
          />
          {(errors.identifier || errors.email) && (
            <span className="field-error">{errors.identifier || errors.email}</span>
          )}
        </div>

        <div className="form-group">
          <label htmlFor="portal-password" className="form-label">
            Password
          </label>
          <div className="input-with-icon">
            <input
              id="portal-password"
              type={showPassword ? 'text' : 'password'}
              className={`form-input ${errors.password ? 'input-error' : ''}`}
              placeholder="Enter your password"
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
          <label className="checkbox-label" htmlFor="portal-remember">
            <input
              id="portal-remember"
              type="checkbox"
              checked={form.rememberMe}
              onChange={(e) => setField('rememberMe', e.target.checked)}
            />
            <span>Remember me (7-day session)</span>
          </label>
          {showForgotPassword && (
            <Link to="/forgot-password" className="demo-guide-link">
              Forgot password?
            </Link>
          )}
        </div>

        <button type="submit" className="btn btn-primary btn-full" disabled={loading}>
          {loading ? 'Signing in...' : 'Sign In'}
        </button>
      </form>

      {demoCredentials && (
        <div className="demo-box" aria-label="Demo credentials">
          <div className="demo-box-header">
            <span className="demo-box-title">
              <KeyRound size={15} /> {demoCredentials.label}
            </span>
          </div>
          <div className="demo-cred-row">
            <span>{demoCredentials.identifierName || 'Email'}:</span>
            <code>{demoCredentials.identifier}</code>
          </div>
          <div className="demo-cred-row">
            <span>Password:</span>
            <code>{demoCredentials.password}</code>
          </div>
          {demoCredentials.note && <p className="demo-note">{demoCredentials.note}</p>}
          <button
            type="button"
            className="btn btn-secondary btn-sm btn-full"
            onClick={handleFillDemo}
          >
            Fill Demo Credentials
          </button>
        </div>
      )}

      {showCreateWorkspace && (
        <p className="auth-switch">
          New company? <Link to="/workspace/signup">Create Workspace</Link>
        </p>
      )}
    </AuthLayout>
  )
}
