import { Link } from 'react-router-dom'
import { Building2, Shield, User, ArrowRight } from 'lucide-react'
import PublicNavbar from '../../components/public/PublicNavbar'
import PublicFooter from '../../components/public/PublicFooter'
import '../../styles/public.css'

const PORTALS = [
  {
    icon: Shield,
    title: 'System Admin Login',
    desc: 'Manage the EmployeeHub platform, workspaces, owners, shared departments, and audit logs.',
    buttonLabel: 'Admin Login',
    to: '/admin/login',
    demoEmail: 'admin@employeehub.com',
    demoPassword: 'Admin@1234',
  },
  {
    icon: Building2,
    title: 'Workspace Owner Login',
    desc: "Access your company's private employee management workspace, accounts, and CSV reports.",
    buttonLabel: 'Workspace Login',
    to: '/workspace/login',
    demoEmail: 'owner@acmetech.com',
    demoPassword: 'Owner@1234',
  },
  {
    icon: User,
    title: 'Employee Login',
    desc: 'Access your personal employee profile using your registered email or Employee ID (EMP-YYYY-XXXX).',
    buttonLabel: 'Employee Login',
    to: '/employee/login',
    demoEmail: 'rahul.sharma@acmetech.com / EMP-2026-0001',
    demoPassword: 'Employee@1234',
  },
]

export default function LoginSelectorPage() {
  return (
    <div className="pub-page">
      <PublicNavbar />
      <main className="portal-selector">
        <div className="pub-container">
          <div className="section-head">
            <h1>Select Your Login Portal</h1>
            <p>
              EmployeeHub authenticates each role through its dedicated portal. Choose your role below or register a new company workspace.
            </p>
          </div>

          <div className="grid-3">
            {PORTALS.map((portal) => {
              const Icon = portal.icon
              return (
                <article key={portal.to} className="portal-card">
                  <div className="portal-card-icon"><Icon size={26} /></div>
                  <h2>{portal.title}</h2>
                  <p>{portal.desc}</p>
                  <div className="portal-demo-mini">
                    <span>Demo Login: <code>{portal.demoEmail}</code></span>
                    <span>Demo Password: <code>{portal.demoPassword}</code></span>
                  </div>
                  <Link to={portal.to} className="btn btn-primary btn-full">
                    {portal.buttonLabel} <ArrowRight size={16} />
                  </Link>
                </article>
              )
            })}
          </div>

          <div
            className="info-card"
            style={{
              marginTop: '2rem',
              flexDirection: 'row',
              alignItems: 'center',
              justifyContent: 'space-between',
              flexWrap: 'wrap',
              gap: '1rem',
            }}
          >
            <div>
              <h3>New Organization?</h3>
              <p>Register your company to create a private workspace and Workspace Owner account.</p>
            </div>
            <Link to="/workspace/signup" className="btn btn-primary">
              Create Workspace
            </Link>
          </div>
        </div>
      </main>
      <PublicFooter />
    </div>
  )
}
