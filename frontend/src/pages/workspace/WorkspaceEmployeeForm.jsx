import { useEffect, useState } from 'react'
import { useNavigate, useParams } from 'react-router-dom'
import { ArrowLeft, Check, Copy, KeyRound } from 'lucide-react'
import PortalLayout from '../../components/layout/PortalLayout'
import LoadingSpinner from '../../components/common/LoadingSpinner'
import { createEmployee, getEmployee, updateEmployee } from '../../api/workspaceApi'
import { getDepartments } from '../../api/departmentApi'
import { extractApiError, isValidEmail } from '../../utils/errorUtils'
import toast from 'react-hot-toast'

export default function WorkspaceEmployeeForm({ mode = 'create' }) {
  const { id } = useParams()
  const navigate = useNavigate()
  const [departments, setDepartments] = useState([])
  const [form, setForm] = useState({
    full_name: '',
    email: '',
    mobile_number: '',
    date_of_birth: '',
    gender: '',
    address: '',
    job_title: '',
    department_id: '',
    joining_date: '',
    employment_status: 'ACTIVE',
    employee_type: 'Full-Time',
  })
  const [errors, setErrors] = useState({})
  const [loading, setLoading] = useState(mode === 'edit')
  const [saving, setSaving] = useState(false)
  const [onboardingResult, setOnboardingResult] = useState(null)
  const [copied, setCopied] = useState('')

  useEffect(() => {
    getDepartments().then((r) => setDepartments(r.data || [])).catch(() => {})
    if (mode === 'edit' && id) {
      getEmployee(id)
        .then((res) => {
          const e = res.data
          setForm({
            full_name: e.full_name || '',
            email: e.email || '',
            mobile_number: e.mobile_number || '',
            date_of_birth: e.date_of_birth || '',
            gender: e.gender || '',
            address: e.address || '',
            job_title: e.job_title || '',
            department_id: String(e.department?.id || ''),
            joining_date: e.joining_date || '',
            employment_status: e.employment_status || 'ACTIVE',
            employee_type: e.employee_type || 'Full-Time',
          })
        })
        .catch((err) => toast.error(extractApiError(err, 'Failed to load employee')))
        .finally(() => setLoading(false))
    }
  }, [id, mode])

  const today = new Date().toISOString().split('T')[0]

  const validate = () => {
    const errs = {}
    if (!form.full_name.trim() || form.full_name.trim().length < 2) errs.full_name = 'Full name is required'
    if (!isValidEmail(form.email)) errs.email = 'Valid email is required'
    if (!form.mobile_number.trim() || form.mobile_number.trim().length < 7) errs.mobile_number = 'Valid mobile number is required'
    if (!form.job_title.trim()) errs.job_title = 'Job title is required'
    if (!form.department_id) errs.department_id = 'Department is required'
    if (!form.joining_date) errs.joining_date = 'Joining date is required'
    else if (form.joining_date > today) errs.joining_date = 'Joining date cannot be in the future'
    return errs
  }

  const handleSubmit = async (e) => {
    e.preventDefault()
    const errs = validate()
    if (Object.keys(errs).length > 0) {
      setErrors(errs)
      return
    }
    setSaving(true)
    setErrors({})
    const payload = {
      ...form,
      department_id: parseInt(form.department_id, 10),
      date_of_birth: form.date_of_birth || null,
      gender: form.gender || null,
      address: form.address || null,
    }
    try {
      if (mode === 'create') {
        const res = await createEmployee(payload)
        toast.success('Employee & login account created!')
        setOnboardingResult(res.data)
      } else {
        await updateEmployee(id, payload)
        toast.success('Employee updated')
        navigate(`/workspace/employees/${id}`)
      }
    } catch (err) {
      const msg = extractApiError(err, 'Failed to save employee')
      if (err.response?.data?.fields) setErrors(err.response.data.fields)
      toast.error(msg)
    } finally {
      setSaving(false)
    }
  }

  const setField = (k, v) => {
    setForm((p) => ({ ...p, [k]: v }))
    setErrors((p) => ({ ...p, [k]: '' }))
  }

  const copyVal = (label, value) => {
    navigator.clipboard?.writeText(value)
    setCopied(label)
    setTimeout(() => setCopied(''), 1500)
  }

  if (loading) return <PortalLayout title="Edit Employee"><LoadingSpinner fullPage /></PortalLayout>

  return (
    <PortalLayout title={mode === 'edit' ? 'Edit Employee' : 'Add Employee & Provision Account'}>
      <div className="form-page" style={{ maxWidth: 820 }}>
        <div className="form-header">
          <button type="button" onClick={() => navigate(-1)} className="btn btn-ghost">
            <ArrowLeft size={16} /> Back
          </button>
          <h2>{mode === 'edit' ? 'Update Employee Record' : 'Add New Employee'}</h2>
        </div>

        <div className="form-card">
          <form onSubmit={handleSubmit} noValidate>
            <h3 style={{ fontSize: '1rem', color: 'var(--primary-dark)' }}>Personal Information</h3>
            <div className="form-row">
              <div className="form-group">
                <label htmlFor="e-name" className="form-label">Full Name *</label>
                <input id="e-name" className={`form-input ${errors.full_name ? 'input-error' : ''}`} value={form.full_name} onChange={(e) => setField('full_name', e.target.value)} placeholder="Rahul Sharma" />
                {errors.full_name && <span className="field-error">{errors.full_name}</span>}
              </div>
              <div className="form-group">
                <label htmlFor="e-email" className="form-label">Email Address (Login Username) *</label>
                <input id="e-email" type="email" className={`form-input ${errors.email ? 'input-error' : ''}`} value={form.email} onChange={(e) => setField('email', e.target.value)} placeholder="rahul@company.com" />
                {errors.email && <span className="field-error">{errors.email}</span>}
              </div>
            </div>

            <div className="form-row">
              <div className="form-group">
                <label htmlFor="e-mobile" className="form-label">Mobile Number *</label>
                <input id="e-mobile" className={`form-input ${errors.mobile_number ? 'input-error' : ''}`} value={form.mobile_number} onChange={(e) => setField('mobile_number', e.target.value)} placeholder="+91-9800000000" />
                {errors.mobile_number && <span className="field-error">{errors.mobile_number}</span>}
              </div>
              <div className="form-group">
                <label htmlFor="e-dob" className="form-label">Date of Birth (optional)</label>
                <input id="e-dob" type="date" max={today} className="form-input" value={form.date_of_birth} onChange={(e) => setField('date_of_birth', e.target.value)} />
              </div>
            </div>

            <div className="form-row">
              <div className="form-group">
                <label htmlFor="e-gender" className="form-label">Gender (optional)</label>
                <select id="e-gender" className="form-input" value={form.gender} onChange={(e) => setField('gender', e.target.value)}>
                  <option value="">Prefer not to say</option>
                  <option value="Male">Male</option>
                  <option value="Female">Female</option>
                  <option value="Non-Binary">Non-Binary</option>
                </select>
              </div>
              <div className="form-group">
                <label htmlFor="e-address" className="form-label">Address (optional)</label>
                <input id="e-address" className="form-input" value={form.address} onChange={(e) => setField('address', e.target.value)} placeholder="City, State" />
              </div>
            </div>

            <h3 style={{ fontSize: '1rem', color: 'var(--primary-dark)', marginTop: '0.5rem' }}>Professional Information</h3>
            <div className="form-row">
              <div className="form-group">
                <label htmlFor="e-title" className="form-label">Job Title *</label>
                <input id="e-title" className={`form-input ${errors.job_title ? 'input-error' : ''}`} value={form.job_title} onChange={(e) => setField('job_title', e.target.value)} placeholder="Software Engineer" />
                {errors.job_title && <span className="field-error">{errors.job_title}</span>}
              </div>
              <div className="form-group">
                <label htmlFor="e-dept" className="form-label">Department *</label>
                <select id="e-dept" className={`form-input ${errors.department_id ? 'input-error' : ''}`} value={form.department_id} onChange={(e) => setField('department_id', e.target.value)}>
                  <option value="">Select department</option>
                  {departments.map((d) => <option key={d.id} value={d.id}>{d.name}</option>)}
                </select>
                {errors.department_id && <span className="field-error">{errors.department_id}</span>}
              </div>
            </div>

            <div className="form-row">
              <div className="form-group">
                <label htmlFor="e-joining" className="form-label">Joining Date *</label>
                <input id="e-joining" type="date" max={today} className={`form-input ${errors.joining_date ? 'input-error' : ''}`} value={form.joining_date} onChange={(e) => setField('joining_date', e.target.value)} />
                {errors.joining_date && <span className="field-error">{errors.joining_date}</span>}
              </div>
              <div className="form-group">
                <label htmlFor="e-type" className="form-label">Employee Type</label>
                <select id="e-type" className="form-input" value={form.employee_type} onChange={(e) => setField('employee_type', e.target.value)}>
                  <option value="Full-Time">Full-Time</option>
                  <option value="Part-Time">Part-Time</option>
                  <option value="Contract">Contract</option>
                </select>
              </div>
            </div>

            <div className="form-group">
              <label htmlFor="e-status" className="form-label">Employment Status</label>
              <select id="e-status" className="form-input" value={form.employment_status} onChange={(e) => setField('employment_status', e.target.value)}>
                <option value="ACTIVE">ACTIVE</option>
                <option value="INACTIVE">INACTIVE</option>
              </select>
            </div>

            {mode === 'create' && (
              <div className="demo-box" style={{ marginTop: 0 }}>
                <div className="demo-box-title"><KeyRound size={15} /> Automatic Account Generation</div>
                <p className="demo-note" style={{ margin: 0 }}>
                  Saving creates both the employee directory record and a linked EMPLOYEE login account with an auto-generated Employee ID (e.g. EMP-2026-0001) and a one-time temporary password.
                </p>
              </div>
            )}

            <div className="form-actions">
              <button type="button" onClick={() => navigate(-1)} className="btn btn-secondary" disabled={saving}>Cancel</button>
              <button type="submit" className="btn btn-primary" disabled={saving}>
                {saving ? 'Saving...' : (mode === 'edit' ? 'Update Employee' : 'Create Employee & Account')}
              </button>
            </div>
          </form>
        </div>
      </div>

      {onboardingResult && (
        <div className="modal-overlay" role="dialog" aria-modal="true">
          <div className="modal-box modal-box-wide">
            <div className="modal-header">
              <h3>Employee Login Credentials Provisioned</h3>
            </div>
            <div style={{ padding: '1.25rem 1.5rem', display: 'flex', flexDirection: 'column', gap: '0.75rem' }}>
              <p style={{ fontSize: '0.88rem', color: 'var(--muted)' }}>
                Save and share these onboarding credentials securely. Because email delivery is not configured in development, this temporary password is shown <strong>only once</strong>. The employee must change it on first login at <code>/employee/login</code>.
              </p>
              <div className="demo-box" style={{ marginTop: 0 }}>
                <div className="demo-cred-row">
                  <span>Employee ID:</span>
                  <div style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
                    <code>{onboardingResult.onboarding.employee_code}</code>
                    <button type="button" className="btn btn-ghost btn-sm" onClick={() => copyVal('code', onboardingResult.onboarding.employee_code)}>
                      {copied === 'code' ? <Check size={14} /> : <Copy size={14} />}
                    </button>
                  </div>
                </div>
                <div className="demo-cred-row">
                  <span>Login Email:</span>
                  <code>{onboardingResult.onboarding.login_email}</code>
                </div>
                <div className="demo-cred-row">
                  <span>Temporary Password:</span>
                  <div style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
                    <code>{onboardingResult.onboarding.temporary_password}</code>
                    <button type="button" className="btn btn-ghost btn-sm" onClick={() => copyVal('pw', onboardingResult.onboarding.temporary_password)}>
                      {copied === 'pw' ? <Check size={14} /> : <Copy size={14} />}
                    </button>
                  </div>
                </div>
              </div>
            </div>
            <div className="modal-actions">
              <button
                type="button"
                className="btn btn-primary"
                onClick={() => navigate(`/workspace/employees/${onboardingResult.employee.id}`)}
              >
                View Employee Profile
              </button>
            </div>
          </div>
        </div>
      )}
    </PortalLayout>
  )
}
