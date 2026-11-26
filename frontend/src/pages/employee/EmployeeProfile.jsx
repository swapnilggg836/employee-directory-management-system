import { useEffect, useState } from 'react'
import PortalLayout from '../../components/layout/PortalLayout'
import LoadingSpinner from '../../components/common/LoadingSpinner'
import { getEmployeeProfile, updateEmployeeProfile } from '../../api/employeePortalApi'
import { formatDate } from '../../utils/dateUtils'
import { extractApiError } from '../../utils/errorUtils'
import toast from 'react-hot-toast'

export default function EmployeeProfile() {
  const [emp, setEmp] = useState(null)
  const [form, setForm] = useState({
    mobile_number: '',
    date_of_birth: '',
    gender: '',
    address: '',
  })
  const [loading, setLoading] = useState(true)
  const [saving, setSaving] = useState(false)

  useEffect(() => {
    getEmployeeProfile()
      .then((res) => {
        const e = res.data
        setEmp(e)
        setForm({
          mobile_number: e.mobile_number || '',
          date_of_birth: e.date_of_birth || '',
          gender: e.gender || '',
          address: e.address || '',
        })
      })
      .catch((err) => toast.error(extractApiError(err, 'Failed to load profile')))
      .finally(() => setLoading(false))
  }, [])

  const handleSave = async (e) => {
    e.preventDefault()
    setSaving(true)
    try {
      const res = await updateEmployeeProfile({
        mobile_number: form.mobile_number,
        date_of_birth: form.date_of_birth || null,
        gender: form.gender || null,
        address: form.address || null,
      })
      setEmp(res.data)
      toast.success('Personal information updated')
    } catch (err) {
      toast.error(extractApiError(err, 'Unable to update profile'))
    } finally {
      setSaving(false)
    }
  }

  if (loading) return <PortalLayout title="My Profile"><LoadingSpinner fullPage /></PortalLayout>

  return (
    <PortalLayout title="My Profile">
      <div className="grid-2">
        <div className="detail-card">
          <div className="directory-header">
            <h2 className="section-title">Employment Record (Read-Only)</h2>
          </div>
          <div className="detail-grid" style={{ gridTemplateColumns: '1fr' }}>
            <div className="detail-item"><div><span className="detail-label">Employee ID</span><span className="detail-value"><code>{emp?.employee_code}</code></span></div></div>
            <div className="detail-item"><div><span className="detail-label">Full Name</span><span className="detail-value">{emp?.full_name}</span></div></div>
            <div className="detail-item"><div><span className="detail-label">Email</span><span className="detail-value">{emp?.email}</span></div></div>
            <div className="detail-item"><div><span className="detail-label">Job Title</span><span className="detail-value">{emp?.job_title}</span></div></div>
            <div className="detail-item"><div><span className="detail-label">Department</span><span className="detail-value">{emp?.department?.name}</span></div></div>
            <div className="detail-item"><div><span className="detail-label">Joining Date</span><span className="detail-value">{formatDate(emp?.joining_date)}</span></div></div>
          </div>
        </div>

        <div className="form-card">
          <h2 className="section-title" style={{ marginBottom: '1rem' }}>Update Permitted Personal Details</h2>
          <form onSubmit={handleSave}>
            <div className="form-group">
              <label htmlFor="ep-mobile" className="form-label">Mobile Number</label>
              <input id="ep-mobile" className="form-input" value={form.mobile_number} onChange={(e) => setForm({ ...form, mobile_number: e.target.value })} />
            </div>
            <div className="form-group">
              <label htmlFor="ep-dob" className="form-label">Date of Birth</label>
              <input id="ep-dob" type="date" className="form-input" value={form.date_of_birth} onChange={(e) => setForm({ ...form, date_of_birth: e.target.value })} />
            </div>
            <div className="form-group">
              <label htmlFor="ep-gender" className="form-label">Gender</label>
              <select id="ep-gender" className="form-input" value={form.gender} onChange={(e) => setForm({ ...form, gender: e.target.value })}>
                <option value="">Prefer not to say</option>
                <option value="Male">Male</option>
                <option value="Female">Female</option>
                <option value="Non-Binary">Non-Binary</option>
              </select>
            </div>
            <div className="form-group">
              <label htmlFor="ep-address" className="form-label">Address</label>
              <input id="ep-address" className="form-input" value={form.address} onChange={(e) => setForm({ ...form, address: e.target.value })} />
            </div>
            <button type="submit" className="btn btn-primary" disabled={saving}>
              {saving ? 'Saving...' : 'Save Personal Info'}
            </button>
          </form>
        </div>
      </div>
    </PortalLayout>
  )
}
