import { useState } from 'react'
import { Link } from 'react-router-dom'
import { ArrowLeft } from 'lucide-react'
import AuthLayout from '../../components/auth/AuthLayout'
import { forgotPassword } from '../../api/authApi'
import { extractApiError, isValidEmail } from '../../utils/errorUtils'
import toast from 'react-hot-toast'
import '../../styles/auth.css'

export default function ForgotPassword() {
  const [email, setEmail] = useState('')
  const [error, setError] = useState('')
  const [loading, setLoading] = useState(false)
  const [result, setResult] = useState(null)

  const handleSubmit = async (e) => {
    e.preventDefault()
    if (!isValidEmail(email)) {
      setError('Enter a valid email address')
      return
    }
    setLoading(true)
    setError('')
    try {
      const res = await forgotPassword({ email: email.trim().toLowerCase() })
      setResult(res.data)
      toast.success('Reset request processed')
    } catch (err) {
      toast.error(extractApiError(err, 'Unable to process request'))
    } finally {
      setLoading(false)
    }
  }

  return (
    <AuthLayout
      headline="Recover Account Access"
      description="Request a secure, time-limited password reset token for your Workspace Owner or Employee account."
    >
      <Link to="/login" className="demo-guide-link" style={{ marginBottom: '0.75rem' }}>
        <ArrowLeft size={14} /> Back to Login
      </Link>
      <h2 className="auth-title">Forgot Password</h2>
      <p className="auth-subtitle">Enter your registered email address to generate a reset link.</p>

      {result ? (
        <div className="demo-box">
          <p style={{ fontSize: '0.88rem', color: 'var(--text)' }}>{result.message}</p>
          {result.dev_reset_token ? (
            <>
              <p className="demo-note">
                Email delivery is not configured in development mode. Use the generated reset link below:
              </p>
              <Link
                to={`/reset-password?token=${encodeURIComponent(result.dev_reset_token)}`}
                className="btn btn-primary btn-sm btn-full"
              >
                Open Password Reset Page
              </Link>
            </>
          ) : (
            <p className="demo-note">
              Email delivery is not configured in this environment. Contact your Workspace Owner or Administrator for assistance.
            </p>
          )}
        </div>
      ) : (
        <form onSubmit={handleSubmit} noValidate>
          <div className="form-group">
            <label htmlFor="forgot-email" className="form-label">Email Address</label>
            <input
              id="forgot-email"
              type="email"
              className={`form-input ${error ? 'input-error' : ''}`}
              placeholder="you@company.com"
              value={email}
              onChange={(e) => { setEmail(e.target.value); setError('') }}
            />
            {error && <span className="field-error">{error}</span>}
          </div>
          <button type="submit" className="btn btn-primary btn-full" disabled={loading}>
            {loading ? 'Processing...' : 'Request Password Reset'}
          </button>
        </form>
      )}
    </AuthLayout>
  )
}
