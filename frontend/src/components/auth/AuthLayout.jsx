import { Shield, Users, BarChart3, Zap } from 'lucide-react'

export default function AuthLayout({ headline, description, children }) {
  return (
    <div className="auth-container">
      <section className="auth-left" aria-label="EmployeeHub overview">
        <div className="auth-brand">
          <div className="auth-logo">EH</div>
          <span className="auth-brand-name">EmployeeHub</span>
        </div>
        <h1 className="auth-headline">{headline}</h1>
        <p className="auth-desc">{description}</p>
        <div className="auth-visual" aria-hidden="true">
          <div className="auth-visual-card">
            <div className="auth-visual-dot" />
            <div>
              <div className="auth-visual-title">Private Team Workspace</div>
              <div className="auth-visual-sub">Isolated per-account employee directory</div>
            </div>
          </div>
          <div className="auth-visual-card">
            <div className="auth-visual-dot" />
            <div>
              <div className="auth-visual-title">10 Core Departments</div>
              <div className="auth-visual-sub">Engineering, HR, Finance, Sales &amp; more</div>
            </div>
          </div>
        </div>
        <ul className="auth-features">
          <li><Shield size={18} /> Private, user-isolated employee records</li>
          <li><Users size={18} /> Full lifecycle and status management</li>
          <li><BarChart3 size={18} /> Real-time stats and CSV export</li>
          <li><Zap size={18} /> Fast search, filtering, and sorting</li>
        </ul>
      </section>
      <main className="auth-right">
        <div className="auth-card">{children}</div>
      </main>
    </div>
  )
}
