import { Link } from 'react-router-dom'
import { BarChart3, Building2, Download, KeyRound, Lock, Search, Shield, Users } from 'lucide-react'
import PublicNavbar from '../../components/public/PublicNavbar'
import PublicFooter from '../../components/public/PublicFooter'
import '../../styles/public.css'

const FEATURE_LIST = [
  { icon: Shield, title: 'Three-Role RBAC Portals', desc: 'Dedicated login flows, dashboards, and backend permissions for System Admin, Workspace Owner, and Employee.' },
  { icon: Building2, title: 'Multi-Tenant Company Workspaces', desc: 'Companies self-register in one atomic transaction with complete isolation between organizations.' },
  { icon: KeyRound, title: 'Auto Employee Account Provisioning', desc: 'Adding an employee automatically generates an EMP-YYYY-XXXX ID and linked login account with temporary password.' },
  { icon: Users, title: 'Complete Directory & Lifecycle', desc: 'View, edit, activate/deactivate, or remove employees while tracking onboarding and login status.' },
  { icon: Search, title: 'Advanced Search & Filtering', desc: 'Filter by name, email, Employee ID, mobile, department, status, and joining date range.' },
  { icon: Download, title: 'Formula-Safe CSV Export', desc: 'Export filtered rosters across all pages with UTF-8 BOM and formula injection protection.' },
  { icon: BarChart3, title: 'Workforce Reports & Platform Analytics', desc: 'Live counts across workspaces, departments, employment types, and active headcount.' },
  { icon: Lock, title: 'Enterprise Authentication Controls', desc: 'Forced first-login password change, expiring reset tokens, rate limiting, and account suspension.' },
]

export default function FeaturesPage() {
  return (
    <div className="pub-page">
      <PublicNavbar />
      <main className="pub-section" style={{ flex: 1 }}>
        <div className="pub-container">
          <div className="section-head">
            <h1>Platform Features</h1>
            <p>Explore how EmployeeHub streamlines multi-tenant workforce management and role-based access control.</p>
          </div>
          <div className="grid-4">
            {FEATURE_LIST.map((f) => {
              const Icon = f.icon
              return (
                <div key={f.title} className="info-card">
                  <div className="info-card-icon"><Icon size={20} /></div>
                  <h3>{f.title}</h3>
                  <p>{f.desc}</p>
                </div>
              )
            })}
          </div>
          <div style={{ textAlign: 'center', marginTop: '2.5rem' }}>
            <Link to="/workspace/signup" className="btn btn-primary">Create Your Workspace</Link>
          </div>
        </div>
      </main>
      <PublicFooter />
    </div>
  )
}
