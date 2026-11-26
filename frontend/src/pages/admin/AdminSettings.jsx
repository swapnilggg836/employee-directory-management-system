import { useEffect, useState } from 'react'
import PortalLayout from '../../components/layout/PortalLayout'
import LoadingSpinner from '../../components/common/LoadingSpinner'
import { getAdminSettings, updateAdminSettings } from '../../api/adminApi'
import { extractApiError } from '../../utils/errorUtils'
import toast from 'react-hot-toast'

export default function AdminSettings() {
  const [settings, setSettings] = useState(null)
  const [policy, setPolicy] = useState('ACTIVE')
  const [saving, setSaving] = useState(false)

  useEffect(() => {
    getAdminSettings()
      .then((res) => {
        setSettings(res.data)
        setPolicy(res.data.workspace_approval_policy)
      })
      .catch((err) => toast.error(extractApiError(err, 'Failed to load settings')))
  }, [])

  const handleSave = async (e) => {
    e.preventDefault()
    setSaving(true)
    try {
      const res = await updateAdminSettings({ workspace_approval_policy: policy })
      setSettings(res.data)
      toast.success('Platform policy updated')
    } catch (err) {
      toast.error(extractApiError(err, 'Failed to update settings'))
    } finally {
      setSaving(false)
    }
  }

  if (!settings) return <PortalLayout title="Admin Settings"><LoadingSpinner fullPage /></PortalLayout>

  return (
    <PortalLayout title="Platform Settings">
      <div className="form-page">
        <div className="form-card">
          <h2 className="section-title" style={{ marginBottom: '1rem' }}>Workspace Registration Policy</h2>
          <form onSubmit={handleSave}>
            <div className="form-group">
              <label htmlFor="approval-policy" className="form-label">New Company Approval Policy</label>
              <select
                id="approval-policy"
                className="form-input"
                value={policy}
                onChange={(e) => setPolicy(e.target.value)}
              >
                <option value="ACTIVE">Auto-Approve (ACTIVE immediately)</option>
                <option value="PENDING_APPROVAL">Manual Approval Required (PENDING_APPROVAL)</option>
              </select>
            </div>
            <div className="detail-grid" style={{ border: '1px solid var(--border)', borderRadius: 'var(--radius-sm)' }}>
              <div className="detail-item"><div><span className="detail-label">Temp Password TTL</span><span className="detail-value">{settings.temp_password_ttl_hours} hours</span></div></div>
              <div className="detail-item"><div><span className="detail-label">Reset Token TTL</span><span className="detail-value">{settings.reset_token_ttl_minutes} minutes</span></div></div>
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
