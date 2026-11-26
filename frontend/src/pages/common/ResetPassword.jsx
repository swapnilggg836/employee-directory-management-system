import { useState } from 'react'
import { Link, useNavigate, useSearchParams } from 'react-router-dom'
import AuthLayout from '../../components/auth/AuthLayout'
import { resetPassword } from '../../api/authApi'
import { extractApiError } from '../../utils/errorUtils'
import toast from 'react-hot-toast'
import '../../styles/auth.css'

export default function ResetPassword() {
  const [searchParams] = useSearchParams()
  const navigate = useNavigate()
  const [form, setForm] = useState({
    token: searchParams.get('token') || '',
    new_password: '',
    confirm_password: '',
  })
  const [errors, setErrors] = useState({})
  const [loading, setLoading] = useState(false)

  const handleSubmit = async (e) => {
    e.preventDefault()
    const errs = {}
    if (!form.token.trim()) errs.token = 'Reset token is required'
    if (form.new_password.length < 8 || !/[a-zA-Z]/.test(form.new_password) || !/[0-9]/.test(form.new_password)) {
      errs.new_password = 'Password must be at least 8 characters with letters and numbers'
    }
    if (form.new_password !== form.confirm_password) {
      errs.confirm_password = 'Passwords do not match'
    }
    if (Object.keys(errs).length > 0) {
      setErrors(errs)
      return
    }
    setLoading(true)
    try {
      await resetPassword(form)
      toast.success('Password reset successfully! Please sign in.')
      navigate('/login')
    } catch (err) {
      const msg = extractApiError(err, 'Unable to reset password')
      setErrors({ general: msg })
      toast.error(msg)
    } finally {
      setLoading(false)
    }
  }

  return (
    <AuthLayout
      headline="Set a New Password"
      description="Create a strong password with at least 8 characters including letters and numbers."
    >
      <h2 className="auth-title">Reset Password</h2>
      <p className="auth-subtitle">Complete your password reset using your one-time token.</p>
      {errors.general && <div className="alert alert-error">{errors.general}</div>}

      <form onSubmit={handleSubmit} noValidate>
        <div className="form-group">
          <label htmlFor="reset-token" className="form-label">Reset Token</label>
          <input
            id="reset-token"
            className={`form-input ${errors.token ? 'input-error' : ''}`}
            value={form.token}
            onChange={(e) => setForm({ ...form, token: e.target.value })}
          />
          {errors.token && <span className="field-error">{errors.token}</span>}
        </div>
        <div className="form-group">
          <label htmlFor="reset-pw" className="form-label">New Password</label>
          <input
            id="reset-pw"
            type="password"
            className={`form-input ${errors.new_password ? 'input-error' : ''}`}
            value={form.new_password}
            onChange={(e) => setForm({ ...form, new_password: e.target.value })}
          />
          {errors.new_password && <span className="field-error">{errors.new_password}</span>}
        </div>
        <div className="form-group">
          <label htmlFor="reset-cpw" className="form-label">Confirm New Password</label>
          <input
            id="reset-cpw"
            type="password"
            className={`form-input ${errors.confirm_password ? 'input-error' : ''}`}
            value={form.confirm_password}
            onChange={(e) => setForm({ ...form, confirm_password: e.target.value })}
          />
          {errors.confirm_password && <span className="field-error">{errors.confirm_password}</span>}
        </div>
        <button type="submit" className="btn btn-primary btn-full" disabled={loading}>
          {loading ? 'Resetting...' : 'Reset Password'}
        </button>
      </form>
      <p className="auth-switch">
        Remembered your password? <Link to="/login">Sign in</Link>
      </p>
    </AuthLayout>
  )
}
