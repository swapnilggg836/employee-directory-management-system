import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { Eye, EyeOff, KeyRound } from 'lucide-react'
import PortalLayout from '../../components/layout/PortalLayout'
import { useAuth } from '../../context/AuthContext'
import { changePassword } from '../../api/authApi'
import { extractApiError } from '../../utils/errorUtils'
import toast from 'react-hot-toast'

export default function EmployeeChangePassword() {
  const { user, refreshUser } = useAuth()
  const navigate = useNavigate()
  const [form, setForm] = useState({
    current_password: '',
    new_password: '',
    confirm_password: '',
  })
  const [errors, setErrors] = useState({})
  const [showPw, setShowPw] = useState(false)
  const [saving, setSaving] = useState(false)

  const handleSubmit = async (e) => {
    e.preventDefault()
    const errs = {}
    if (!form.current_password) errs.current_password = 'Current password is required'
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
    setSaving(true)
    try {
      await changePassword(form)
      await refreshUser()
      toast.success('Password updated successfully!')
      navigate('/employee/dashboard')
    } catch (err) {
      const msg = extractApiError(err, 'Failed to change password')
      if (err.response?.data?.fields) setErrors(err.response.data.fields)
      else setErrors({ general: msg })
      toast.error(msg)
    } finally {
      setSaving(false)
    }
  }

  return (
    <PortalLayout title="Change Password">
      <div className="form-page" style={{ maxWidth: 520 }}>
        {user?.must_change_password && (
          <div className="alert alert-error" style={{ background: '#fef3c7', color: '#92400e', borderColor: '#fde68a' }}>
            <strong>First Login Required:</strong> You signed in with a temporary password. Please set a new permanent password to unlock your employee dashboard.
          </div>
        )}

        <div className="form-card">
          <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', marginBottom: '1rem' }}>
            <KeyRound size={18} color="var(--primary)" />
            <h2 className="section-title">Update Account Password</h2>
          </div>

          {errors.general && <div className="alert alert-error">{errors.general}</div>}

          <form onSubmit={handleSubmit} noValidate>
            <div className="form-group">
              <label htmlFor="cp-current" className="form-label">Current / Temporary Password *</label>
              <input
                id="cp-current"
                type={showPw ? 'text' : 'password'}
                className={`form-input ${errors.current_password ? 'input-error' : ''}`}
                value={form.current_password}
                onChange={(e) => { setForm({ ...form, current_password: e.target.value }); setErrors({ ...errors, current_password: '' }) }}
              />
              {errors.current_password && <span className="field-error">{errors.current_password}</span>}
            </div>

            <div className="form-group">
              <label htmlFor="cp-new" className="form-label">New Password *</label>
              <div className="input-with-icon">
                <input
                  id="cp-new"
                  type={showPw ? 'text' : 'password'}
                  className={`form-input ${errors.new_password ? 'input-error' : ''}`}
                  value={form.new_password}
                  onChange={(e) => { setForm({ ...form, new_password: e.target.value }); setErrors({ ...errors, new_password: '' }) }}
                />
                <button type="button" className="input-icon-btn" onClick={() => setShowPw((p) => !p)}>
                  {showPw ? <EyeOff size={17} /> : <Eye size={17} />}
                </button>
              </div>
              {errors.new_password && <span className="field-error">{errors.new_password}</span>}
            </div>

            <div className="form-group">
              <label htmlFor="cp-confirm" className="form-label">Confirm New Password *</label>
              <input
                id="cp-confirm"
                type={showPw ? 'text' : 'password'}
                className={`form-input ${errors.confirm_password ? 'input-error' : ''}`}
                value={form.confirm_password}
                onChange={(e) => { setForm({ ...form, confirm_password: e.target.value }); setErrors({ ...errors, confirm_password: '' }) }}
              />
              {errors.confirm_password && <span className="field-error">{errors.confirm_password}</span>}
            </div>

            <div className="form-actions">
              <button type="submit" className="btn btn-primary" disabled={saving}>
                {saving ? 'Updating...' : 'Save New Password'}
              </button>
            </div>
          </form>
        </div>
      </div>
    </PortalLayout>
  )
}
