import { useEffect, useState } from 'react'
import { Copy, Check, KeyRound, PauseCircle, PlayCircle, RefreshCw } from 'lucide-react'
import PortalLayout from '../../components/layout/PortalLayout'
import LoadingSpinner from '../../components/common/LoadingSpinner'
import {
  getEmployeeAccounts,
  resendEmployeeActivation,
  resetEmployeeAccountPassword,
  toggleEmployeeAccountStatus,
} from '../../api/workspaceApi'
import { formatDateTime } from '../../utils/dateUtils'
import { extractApiError } from '../../utils/errorUtils'
import toast from 'react-hot-toast'

export default function WorkspaceAccounts() {
  const [accounts, setAccounts] = useState([])
  const [loading, setLoading] = useState(true)
  const [resetModal, setResetModal] = useState(null)
  const [copied, setCopied] = useState(false)

  const load = () => {
    setLoading(true)
    getEmployeeAccounts()
      .then((res) => setAccounts(res.data.items || []))
      .catch((err) => toast.error(extractApiError(err, 'Failed to load accounts')))
      .finally(() => setLoading(false))
  }

  useEffect(() => { load() }, [])

  const handleToggle = async (acc) => {
    try {
      await toggleEmployeeAccountStatus(acc.user_id, !acc.account_active)
      toast.success(`Login ${!acc.account_active ? 'activated' : 'suspended'} for ${acc.employee_code}`)
      load()
    } catch (err) {
      toast.error(extractApiError(err, 'Failed to update account'))
    }
  }

  const handleReset = async (acc, isResend = false) => {
    try {
      const res = isResend
        ? await resendEmployeeActivation(acc.user_id)
        : await resetEmployeeAccountPassword(acc.user_id)
      setResetModal(res.data.onboarding)
      toast.success(res.data.message)
      load()
    } catch (err) {
      toast.error(extractApiError(err, 'Failed to reset credentials'))
    }
  }

  return (
    <PortalLayout title="Employee Account Management">
      <div className="directory-section">
        <div className="directory-header">
          <div>
            <h2 className="section-title">Employee Login Accounts</h2>
            <p className="section-subtitle">
              Manage employee portal access and password resets. Existing passwords are never visible.
            </p>
          </div>
        </div>

        <div className="table-wrapper">
          {loading ? (
            <div style={{ padding: '2rem', textAlign: 'center' }}><LoadingSpinner /></div>
          ) : (
            <table className="emp-table">
              <thead>
                <tr>
                  <th>Employee ID</th>
                  <th>Employee</th>
                  <th>Account Status</th>
                  <th>First Login</th>
                  <th>Last Login</th>
                  <th>Reset Status</th>
                  <th>Actions</th>
                </tr>
              </thead>
              <tbody>
                {accounts.length === 0 ? (
                  <tr><td colSpan={7}><div className="empty-state"><h3>No employee accounts yet</h3></div></td></tr>
                ) : (
                  accounts.map((acc) => (
                    <tr key={acc.user_id} className="emp-row">
                      <td><code>{acc.employee_code}</code></td>
                      <td>
                        <strong>{acc.full_name}</strong>
                        <div className="text-muted" style={{ fontSize: '0.8rem' }}>{acc.login_email}</div>
                      </td>
                      <td>
                        <span className={`badge ${acc.account_active ? 'badge-success' : 'badge-danger'}`}>
                          {acc.account_active ? 'ACTIVE' : 'SUSPENDED'}
                        </span>
                      </td>
                      <td>{acc.first_login_completed ? 'Completed' : 'Pending'}</td>
                      <td className="text-muted">{formatDateTime(acc.last_login_at)}</td>
                      <td>{acc.password_reset_status}</td>
                      <td>
                        <div className="action-buttons">
                          <button
                            type="button"
                            className="btn btn-secondary btn-sm"
                            onClick={() => handleToggle(acc)}
                          >
                            {acc.account_active ? <PauseCircle size={14} /> : <PlayCircle size={14} />}
                            {acc.account_active ? 'Suspend' : 'Activate'}
                          </button>
                          <button
                            type="button"
                            className="btn btn-secondary btn-sm"
                            onClick={() => handleReset(acc, false)}
                          >
                            <KeyRound size={14} /> Reset PW
                          </button>
                          <button
                            type="button"
                            className="btn btn-ghost btn-sm"
                            onClick={() => handleReset(acc, true)}
                          >
                            <RefreshCw size={14} /> Resend
                          </button>
                        </div>
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          )}
        </div>
      </div>

      {resetModal && (
        <div className="modal-overlay" role="dialog" aria-modal="true">
          <div className="modal-box">
            <div className="modal-header">
              <h3>Temporary Credentials Generated</h3>
            </div>
            <div style={{ padding: '1.25rem 1.5rem' }}>
              <p style={{ fontSize: '0.86rem', color: 'var(--muted)', marginBottom: '0.75rem' }}>
                Share this one-time temporary password with {resetModal.login_email}. The employee will be forced to set a new password upon sign-in.
              </p>
              <div className="demo-box" style={{ marginTop: 0 }}>
                <div className="demo-cred-row"><span>Employee ID:</span><code>{resetModal.employee_code}</code></div>
                <div className="demo-cred-row">
                  <span>Temp Password:</span>
                  <div style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
                    <code>{resetModal.temporary_password}</code>
                    <button
                      type="button"
                      className="btn btn-ghost btn-sm"
                      onClick={() => {
                        navigator.clipboard?.writeText(resetModal.temporary_password)
                        setCopied(true)
                        setTimeout(() => setCopied(false), 1500)
                      }}
                    >
                      {copied ? <Check size={14} /> : <Copy size={14} />}
                    </button>
                  </div>
                </div>
              </div>
            </div>
            <div className="modal-actions">
              <button type="button" className="btn btn-primary" onClick={() => setResetModal(null)}>Done</button>
            </div>
          </div>
        </div>
      )}
    </PortalLayout>
  )
}
