import { useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { ArrowLeft, Check, Copy, KeyRound, ShieldCheck, UserCog, Users } from 'lucide-react'
import '../styles/auth.css'

const DEMO_EMAIL = 'demo@example.com'
const DEMO_PASSWORD = 'Demo@1234'

export default function DemoGuide() {
  const navigate = useNavigate()
  const [copiedField, setCopiedField] = useState('')

  const handleCopy = (label, value) => {
    navigator.clipboard?.writeText(value)
    setCopiedField(label)
    setTimeout(() => setCopiedField(''), 1500)
  }

  return (
    <div className="demo-page">
      <div className="demo-page-card">
        <div className="demo-page-banner">
          <div className="auth-brand" style={{ marginBottom: 0 }}>
            <div className="auth-logo">EH</div>
            <span className="auth-brand-name">EmployeeHub</span>
          </div>
          <h1>Demo Credentials &amp; Access Guide</h1>
          <p>
            Overview of workspace accounts, credentials, and how access isolation works.
          </p>
        </div>

        <div className="demo-page-body">
          <div className="demo-box" style={{ marginTop: 0 }}>
            <div className="demo-box-header">
              <span className="demo-box-title">
                <KeyRound size={16} /> Seeded Demo Account (Directory Workspace)
              </span>
              <span className="badge badge-success">30 Sample Employees</span>
            </div>

            <div className="demo-cred-row">
              <span>Login Email / Username:</span>
              <div style={{ display: 'flex', alignItems: 'center', gap: '0.4rem' }}>
                <code>{DEMO_EMAIL}</code>
                <button
                  type="button"
                  className="btn btn-ghost btn-sm"
                  aria-label="Copy demo email"
                  onClick={() => handleCopy('email', DEMO_EMAIL)}
                >
                  {copiedField === 'email' ? <Check size={14} /> : <Copy size={14} />}
                </button>
              </div>
            </div>

            <div className="demo-cred-row">
              <span>Password:</span>
              <div style={{ display: 'flex', alignItems: 'center', gap: '0.4rem' }}>
                <code>{DEMO_PASSWORD}</code>
                <button
                  type="button"
                  className="btn btn-ghost btn-sm"
                  aria-label="Copy demo password"
                  onClick={() => handleCopy('password', DEMO_PASSWORD)}
                >
                  {copiedField === 'password' ? <Check size={14} /> : <Copy size={14} />}
                </button>
              </div>
            </div>

            <p className="demo-note">
              Created when running <code>python seed.py</code>. Includes 30 realistic employee records across all 10 departments.
            </p>
          </div>

          <div className="demo-role-grid">
            <div className="demo-role-card">
              <h3>
                <UserCog size={16} color="var(--primary)" /> Admin / Workspace Owner
              </h3>
              <p>
                EmployeeHub does not split logins into separate Admin vs. Standard roles. Every registered user (including <strong>demo@example.com</strong>) has full create, view, edit, activate/deactivate, delete, and CSV export access for their own private directory.
              </p>
            </div>

            <div className="demo-role-card">
              <h3>
                <Users size={16} color="var(--primary)" /> Employee Section
              </h3>
              <p>
                Employees are directory records managed inside each workspace rather than separate login accounts. You can also register your own fresh workspace on Sign Up — your employee list will remain completely isolated from other users.
              </p>
            </div>
          </div>

          <div className="demo-role-card" style={{ backgroundColor: 'var(--surface)' }}>
            <h3>
              <ShieldCheck size={16} color="var(--success)" /> Private Data Isolation
            </h3>
            <p>
              User A can only access employees created by User A, and User B can only access employees created by User B. Departments are shared read-only reference data across all accounts.
            </p>
          </div>

          <div className="demo-page-actions">
            <button
              type="button"
              className="btn btn-primary"
              onClick={() => navigate('/signin', { state: { prefillDemo: true } })}
            >
              Sign In with Demo Credentials
            </button>
            <Link to="/signup" className="btn btn-secondary">
              Create New Account
            </Link>
            <Link to="/signin" className="btn btn-ghost">
              <ArrowLeft size={15} /> Back to Sign In
            </Link>
          </div>
        </div>
      </div>
    </div>
  )
}
