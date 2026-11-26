import { useEffect, useState } from 'react'
import PortalLayout from '../../components/layout/PortalLayout'
import LoadingSpinner from '../../components/common/LoadingSpinner'
import { getWorkspaceSettings, updateWorkspaceSettings } from '../../api/workspaceApi'
import { extractApiError } from '../../utils/errorUtils'
import toast from 'react-hot-toast'

export default function WorkspaceSettings() {
  const [form, setForm] = useState(null)
  const [saving, setSaving] = useState(false)

  useEffect(() => {
    getWorkspaceSettings()
      .then((res) => setForm(res.data))
      .catch((err) => toast.error(extractApiError(err, 'Failed to load workspace settings')))
  }, [])

  const handleSave = async (e) => {
    e.preventDefault()
    setSaving(true)
    try {
      const res = await updateWorkspaceSettings({
        company_name: form.company_name,
        company_phone: form.company_phone,
        industry: form.industry,
        website: form.website || null,
        address: form.address,
        logo: form.logo || null,
      })
      setForm(res.data)
      toast.success('Workspace settings saved')
    } catch (err) {
      toast.error(extractApiError(err, 'Failed to update settings'))
    } finally {
      setSaving(false)
    }
  }

  if (!form) return <PortalLayout title="Workspace Settings"><LoadingSpinner fullPage /></PortalLayout>

  return (
    <PortalLayout title="Workspace Settings">
      <div className="form-page">
        <div className="form-card">
          <h2 className="section-title" style={{ marginBottom: '1rem' }}>Company Profile</h2>
          <form onSubmit={handleSave}>
            <div className="form-row">
              <div className="form-group">
                <label className="form-label">Company Name</label>
                <input className="form-input" value={form.company_name || ''} onChange={(e) => setForm({ ...form, company_name: e.target.value })} />
              </div>
              <div className="form-group">
                <label className="form-label">Company Email</label>
                <input className="form-input" disabled value={form.company_email || ''} />
              </div>
            </div>
            <div className="form-row">
              <div className="form-group">
                <label className="form-label">Company Phone</label>
                <input className="form-input" value={form.company_phone || ''} onChange={(e) => setForm({ ...form, company_phone: e.target.value })} />
              </div>
              <div className="form-group">
                <label className="form-label">Industry</label>
                <input className="form-input" value={form.industry || ''} onChange={(e) => setForm({ ...form, industry: e.target.value })} />
              </div>
            </div>
            <div className="form-row">
              <div className="form-group">
                <label className="form-label">Website</label>
                <input className="form-input" value={form.website || ''} onChange={(e) => setForm({ ...form, website: e.target.value })} />
              </div>
              <div className="form-group">
                <label className="form-label">Logo URL</label>
                <input className="form-input" value={form.logo || ''} onChange={(e) => setForm({ ...form, logo: e.target.value })} />
              </div>
            </div>
            <div className="form-group">
              <label className="form-label">Address</label>
              <input className="form-input" value={form.address || ''} onChange={(e) => setForm({ ...form, address: e.target.value })} />
            </div>
            <div className="form-actions">
              <button type="submit" className="btn btn-primary" disabled={saving}>
                {saving ? 'Saving...' : 'Save Settings'}
              </button>
            </div>
          </form>
        </div>
      </div>
    </PortalLayout>
  )
}
