import { useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { Eye, EyeOff } from 'lucide-react'
import PublicNavbar from '../../components/public/PublicNavbar'
import PublicFooter from '../../components/public/PublicFooter'
import { registerWorkspace } from '../../api/workspaceApi'
import { extractApiError, isValidEmail } from '../../utils/errorUtils'
import toast from 'react-hot-toast'
import '../../styles/public.css'
import '../../styles/auth.css'

const INDUSTRIES = [
  'Information Technology',
  'Software & SaaS',
  'Finance & Banking',
  'Healthcare',
  'Manufacturing',
  'Retail & E-Commerce',
  'Education',
  'Consulting',
  'Other',
]

export default function WorkspaceSignUp() {
  const navigate = useNavigate()
  const [form, setForm] = useState({
    company_name: '',
    company_email: '',
    company_phone: '',
    industry: '',
    website: '',
    address: '',
    logo: '',
    owner_full_name: '',
    owner_email: '',
    owner_mobile: '',
    password: '',
    confirm_password: '',
  })
  const [errors, setErrors] = useState({})
  const [showPw, setShowPw] = useState(false)
  const [showCpw, setShowCpw] = useState(false)
  const [loading, setLoading] = useState(false)

  const validate = () => {
    const errs = {}
    if (!form.company_name.trim() || form.company_name.trim().length < 2) {
      errs.company_name = 'Company name must be at least 2 characters'
    }
    if (!isValidEmail(form.company_email)) errs.company_email = 'Valid company email is required'
    if (!form.company_phone.trim() || form.company_phone.trim().length < 7) {
      errs.company_phone = 'Valid company phone is required'
    }
    if (!form.industry.trim()) errs.industry = 'Please select an industry'
    if (!form.address.trim() || form.address.trim().length < 5) {
      errs.address = 'Company address must be at least 5 characters'
    }
    if (!form.owner_full_name.trim() || form.owner_full_name.trim().length < 2) {
      errs.owner_full_name = 'Owner full name is required'
    }
    if (!isValidEmail(form.owner_email)) errs.owner_email = 'Valid owner email is required'
    if (!form.owner_mobile.trim() || form.owner_mobile.trim().length < 7) {
      errs.owner_mobile = 'Valid owner mobile number is required'
    }
    if (!form.password || form.password.length < 8) {
      errs.password = 'Password must be at least 8 characters'
    } else if (!/[a-zA-Z]/.test(form.password) || !/[0-9]/.test(form.password)) {
      errs.password = 'Password must contain letters and numbers'
    }
    if (form.password !== form.confirm_password) {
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
      const res = await registerWorkspace(form)
      toast.success(res.data.message || 'Workspace created! Please sign in.')
      navigate('/workspace/login')
    } catch (err) {
      const msg = extractApiError(err, 'Workspace registration failed')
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
    <div className="pub-page">
      <PublicNavbar />
      <main className="pub-section" style={{ flex: 1 }}>
        <div className="pub-container" style={{ maxWidth: 820 }}>
          <div className="section-head" style={{ marginBottom: '1.75rem' }}>
            <h1>Register Your Company Workspace</h1>
            <p>Create a private, isolated EmployeeHub workspace and your Workspace Owner account.</p>
          </div>

          <div className="form-card">
            {errors.general && (
              <div className="alert alert-error" role="alert">
                {errors.general}
              </div>
            )}

            <form onSubmit={handleSubmit} noValidate>
              <h3 style={{ fontSize: '1.05rem', color: 'var(--primary-dark)' }}>
                Company Information
              </h3>
              <div className="form-row">
                <div className="form-group">
                  <label htmlFor="ws-company-name" className="form-label">Company Name *</label>
                  <input
                    id="ws-company-name"
                    className={`form-input ${errors.company_name ? 'input-error' : ''}`}
                    placeholder="Acme Technologies Pvt Ltd"
                    value={form.company_name}
                    onChange={(e) => setField('company_name', e.target.value)}
                  />
                  {errors.company_name && <span className="field-error">{errors.company_name}</span>}
                </div>
                <div className="form-group">
                  <label htmlFor="ws-company-email" className="form-label">Company Email *</label>
                  <input
                    id="ws-company-email"
                    type="email"
                    className={`form-input ${errors.company_email ? 'input-error' : ''}`}
                    placeholder="contact@company.com"
                    value={form.company_email}
                    onChange={(e) => setField('company_email', e.target.value)}
                  />
                  {errors.company_email && <span className="field-error">{errors.company_email}</span>}
                </div>
              </div>

              <div className="form-row">
                <div className="form-group">
                  <label htmlFor="ws-company-phone" className="form-label">Company Phone *</label>
                  <input
                    id="ws-company-phone"
                    className={`form-input ${errors.company_phone ? 'input-error' : ''}`}
                    placeholder="+91-20-5555-0100"
                    value={form.company_phone}
                    onChange={(e) => setField('company_phone', e.target.value)}
                  />
                  {errors.company_phone && <span className="field-error">{errors.company_phone}</span>}
                </div>
                <div className="form-group">
                  <label htmlFor="ws-industry" className="form-label">Industry *</label>
                  <select
                    id="ws-industry"
                    className={`form-input ${errors.industry ? 'input-error' : ''}`}
                    value={form.industry}
                    onChange={(e) => setField('industry', e.target.value)}
                  >
                    <option value="">Select industry</option>
                    {INDUSTRIES.map((ind) => (
                      <option key={ind} value={ind}>{ind}</option>
                    ))}
                  </select>
                  {errors.industry && <span className="field-error">{errors.industry}</span>}
                </div>
              </div>

              <div className="form-row">
                <div className="form-group">
                  <label htmlFor="ws-website" className="form-label">Company Website (optional)</label>
                  <input
                    id="ws-website"
                    className="form-input"
                    placeholder="https://company.com"
                    value={form.website}
                    onChange={(e) => setField('website', e.target.value)}
                  />
                </div>
                <div className="form-group">
                  <label htmlFor="ws-logo" className="form-label">Company Logo URL (optional)</label>
                  <input
                    id="ws-logo"
                    className="form-input"
                    placeholder="https://company.com/logo.png"
                    value={form.logo}
                    onChange={(e) => setField('logo', e.target.value)}
                  />
                </div>
              </div>

              <div className="form-group">
                <label htmlFor="ws-address" className="form-label">Company Address *</label>
                <input
                  id="ws-address"
                  className={`form-input ${errors.address ? 'input-error' : ''}`}
                  placeholder="Street, City, State, Postal Code"
                  value={form.address}
                  onChange={(e) => setField('address', e.target.value)}
                />
                {errors.address && <span className="field-error">{errors.address}</span>}
              </div>

              <h3 style={{ fontSize: '1.05rem', color: 'var(--primary-dark)', marginTop: '0.5rem' }}>
                Workspace Owner Information
              </h3>
              <div className="form-row">
                <div className="form-group">
                  <label htmlFor="ws-owner-name" className="form-label">Owner Full Name *</label>
                  <input
                    id="ws-owner-name"
                    className={`form-input ${errors.owner_full_name ? 'input-error' : ''}`}
                    placeholder="Your full name"
                    value={form.owner_full_name}
                    onChange={(e) => setField('owner_full_name', e.target.value)}
                  />
                  {errors.owner_full_name && <span className="field-error">{errors.owner_full_name}</span>}
                </div>
                <div className="form-group">
                  <label htmlFor="ws-owner-email" className="form-label">Owner Email *</label>
                  <input
                    id="ws-owner-email"
                    type="email"
                    className={`form-input ${errors.owner_email ? 'input-error' : ''}`}
                    placeholder="owner@company.com"
                    value={form.owner_email}
                    onChange={(e) => setField('owner_email', e.target.value)}
                  />
                  {errors.owner_email && <span className="field-error">{errors.owner_email}</span>}
                </div>
              </div>

              <div className="form-group">
                <label htmlFor="ws-owner-mobile" className="form-label">Owner Mobile Number *</label>
                <input
                  id="ws-owner-mobile"
                  className={`form-input ${errors.owner_mobile ? 'input-error' : ''}`}
                  placeholder="+91-9800000000"
                  value={form.owner_mobile}
                  onChange={(e) => setField('owner_mobile', e.target.value)}
                />
                {errors.owner_mobile && <span className="field-error">{errors.owner_mobile}</span>}
              </div>

              <div className="form-row">
                <div className="form-group">
                  <label htmlFor="ws-password" className="form-label">Password *</label>
                  <div className="input-with-icon">
                    <input
                      id="ws-password"
                      type={showPw ? 'text' : 'password'}
                      className={`form-input ${errors.password ? 'input-error' : ''}`}
                      placeholder="Min 8 chars, letters + numbers"
                      value={form.password}
                      onChange={(e) => setField('password', e.target.value)}
                    />
                    <button
                      type="button"
                      className="input-icon-btn"
                      onClick={() => setShowPw((p) => !p)}
                      aria-label="Toggle password"
                    >
                      {showPw ? <EyeOff size={18} /> : <Eye size={18} />}
                    </button>
                  </div>
                  {errors.password && <span className="field-error">{errors.password}</span>}
                </div>
                <div className="form-group">
                  <label htmlFor="ws-confirm-password" className="form-label">Confirm Password *</label>
                  <div className="input-with-icon">
                    <input
                      id="ws-confirm-password"
                      type={showCpw ? 'text' : 'password'}
                      className={`form-input ${errors.confirm_password ? 'input-error' : ''}`}
                      placeholder="Repeat password"
                      value={form.confirm_password}
                      onChange={(e) => setField('confirm_password', e.target.value)}
                    />
                    <button
                      type="button"
                      className="input-icon-btn"
                      onClick={() => setShowCpw((p) => !p)}
                      aria-label="Toggle confirm password"
                    >
                      {showCpw ? <EyeOff size={18} /> : <Eye size={18} />}
                    </button>
                  </div>
                  {errors.confirm_password && (
                    <span className="field-error">{errors.confirm_password}</span>
                  )}
                </div>
              </div>

              <div className="form-actions">
                <Link to="/workspace/login" className="btn btn-secondary">
                  Already Registered? Sign In
                </Link>
                <button type="submit" className="btn btn-primary" disabled={loading}>
                  {loading ? 'Creating Workspace...' : 'Create Workspace'}
                </button>
              </div>
            </form>
          </div>
        </div>
      </main>
      <PublicFooter />
    </div>
  )
}
