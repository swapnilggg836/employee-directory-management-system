import { useState } from 'react'
import { isValidEmail } from '../../utils/errorUtils'

export default function EmployeeFormComponent({
  initialValues = {
    name: '',
    email: '',
    job_title: '',
    department_id: '',
    joining_date: '',
    is_active: true,
  },
  departments = [],
  serverErrors = {},
  saving = false,
  submitLabel = 'Save Employee',
  onSubmit,
  onCancel,
}) {
  const [form, setForm] = useState(initialValues)
  const [errors, setErrors] = useState({})

  const today = new Date().toISOString().split('T')[0]

  const mergedErrors = { ...serverErrors, ...errors }

  const validate = () => {
    const errs = {}
    if (!form.name || form.name.trim().length < 2) {
      errs.name = 'Employee name must contain at least 2 characters'
    }
    if (!form.email || !form.email.trim()) {
      errs.email = 'Email address is required'
    } else if (!isValidEmail(form.email)) {
      errs.email = 'Enter a valid email address'
    }
    if (!form.job_title || form.job_title.trim().length < 2) {
      errs.job_title = 'Job title is required'
    }
    if (!form.department_id) {
      errs.department_id = 'Please select a department'
    }
    if (!form.joining_date) {
      errs.joining_date = 'Joining date is required'
    } else if (form.joining_date > today) {
      errs.joining_date = 'Joining date cannot be in the future'
    }
    return errs
  }

  const handleFieldChange = (field, value) => {
    setForm((prev) => ({ ...prev, [field]: value }))
    setErrors((prev) => ({ ...prev, [field]: '' }))
  }

  const handleSubmit = (e) => {
    e.preventDefault()
    const errs = validate()
    if (Object.keys(errs).length > 0) {
      setErrors(errs)
      return
    }
    onSubmit({
      name: form.name.trim(),
      email: form.email.trim().toLowerCase(),
      job_title: form.job_title.trim(),
      department_id: parseInt(form.department_id, 10),
      joining_date: form.joining_date,
      is_active: Boolean(form.is_active),
    })
  }

  return (
    <form onSubmit={handleSubmit} noValidate>
      <div className="form-row">
        <div className="form-group">
          <label htmlFor="emp-name" className="form-label">Employee Name *</label>
          <input
            id="emp-name"
            type="text"
            className={`form-input ${mergedErrors.name ? 'input-error' : ''}`}
            placeholder="e.g. Rahul Sharma"
            value={form.name}
            onChange={(e) => handleFieldChange('name', e.target.value)}
          />
          {mergedErrors.name && <span className="field-error">{mergedErrors.name}</span>}
        </div>
        <div className="form-group">
          <label htmlFor="emp-email" className="form-label">Email Address *</label>
          <input
            id="emp-email"
            type="email"
            className={`form-input ${mergedErrors.email ? 'input-error' : ''}`}
            placeholder="e.g. rahul@example.com"
            value={form.email}
            onChange={(e) => handleFieldChange('email', e.target.value)}
          />
          {mergedErrors.email && <span className="field-error">{mergedErrors.email}</span>}
        </div>
      </div>

      <div className="form-row">
        <div className="form-group">
          <label htmlFor="emp-job-title" className="form-label">Job Title *</label>
          <input
            id="emp-job-title"
            type="text"
            className={`form-input ${mergedErrors.job_title ? 'input-error' : ''}`}
            placeholder="e.g. Software Engineer"
            value={form.job_title}
            onChange={(e) => handleFieldChange('job_title', e.target.value)}
          />
          {mergedErrors.job_title && <span className="field-error">{mergedErrors.job_title}</span>}
        </div>
        <div className="form-group">
          <label htmlFor="emp-department" className="form-label">Department *</label>
          <select
            id="emp-department"
            className={`form-input ${mergedErrors.department_id ? 'input-error' : ''}`}
            value={form.department_id}
            onChange={(e) => handleFieldChange('department_id', e.target.value)}
          >
            <option value="">Select department</option>
            {departments.map((d) => (
              <option key={d.id} value={d.id}>{d.name}</option>
            ))}
          </select>
          {mergedErrors.department_id && (
            <span className="field-error">{mergedErrors.department_id}</span>
          )}
        </div>
      </div>

      <div className="form-row">
        <div className="form-group">
          <label htmlFor="emp-joining-date" className="form-label">Joining Date *</label>
          <input
            id="emp-joining-date"
            type="date"
            className={`form-input ${mergedErrors.joining_date ? 'input-error' : ''}`}
            max={today}
            value={form.joining_date}
            onChange={(e) => handleFieldChange('joining_date', e.target.value)}
          />
          {mergedErrors.joining_date && (
            <span className="field-error">{mergedErrors.joining_date}</span>
          )}
        </div>
        <div className="form-group">
          <span className="form-label">Employment Status</span>
          <label className="toggle-label" htmlFor="emp-status">
            <input
              id="emp-status"
              type="checkbox"
              checked={form.is_active}
              onChange={(e) => handleFieldChange('is_active', e.target.checked)}
            />
            <span className="toggle-slider" />
            <span>{form.is_active ? 'Active' : 'Inactive'}</span>
          </label>
        </div>
      </div>

      <div className="form-actions">
        <button type="button" onClick={onCancel} className="btn btn-secondary" disabled={saving}>
          Cancel
        </button>
        <button type="submit" className="btn btn-primary" disabled={saving}>
          {saving ? 'Saving...' : submitLabel}
        </button>
      </div>
    </form>
  )
}
