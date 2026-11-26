import { Link } from 'react-router-dom'
import {
  Activity,
  ArrowRight,
  BarChart3,
  Building2,
  Download,
  Filter,
  KeyRound,
  Lock,
  Search,
  Shield,
  ShieldCheck,
  UserCheck,
  Users,
} from 'lucide-react'
import PublicNavbar from '../../components/public/PublicNavbar'
import PublicFooter from '../../components/public/PublicFooter'
import '../../styles/public.css'

const CAPABILITIES = [
  { icon: Users, title: 'Centralized Employee Management', desc: 'Maintain complete personal and job records for every team member in one place.' },
  { icon: Building2, title: 'Private Company Workspaces', desc: 'Each registered organization receives an isolated workspace completely separated from others.' },
  { icon: KeyRound, title: 'Secure Employee Accounts', desc: 'Automatic employee login provisioning with unique EMP IDs and forced first-login password reset.' },
  { icon: Filter, title: 'Department Management', desc: 'Organize teams across 10 shared reference departments with customizable admin oversight.' },
  { icon: UserCheck, title: 'Employee Status Tracking', desc: 'Track active and inactive employment states alongside account login suspension.' },
  { icon: Search, title: 'Search and Filtering', desc: 'Instant search by name, email, employee ID, or mobile plus date and status filters.' },
  { icon: BarChart3, title: 'Workforce Analytics', desc: 'Real-time headcount metrics by status, department, and employment type.' },
  { icon: Download, title: 'Formula-Safe CSV Export', desc: 'Download filtered employee rosters with UTF-8 encoding and spreadsheet injection protection.' },
]

const FEATURES = [
  { icon: Users, title: 'Employee Directory', desc: 'Structured desktop tables and mobile cards with avatars and instant actions.' },
  { icon: Building2, title: 'Workspace Management', desc: 'Self-service company registration with isolated tenant storage.' },
  { icon: Shield, title: 'Role-Based Access Control', desc: 'Dedicated System Admin, Workspace Owner, and Employee portals.' },
  { icon: KeyRound, title: 'Employee Account Generation', desc: 'One-step employee onboarding generates EMP-YYYY-XXXX IDs and temp passwords.' },
  { icon: Filter, title: 'Department Management', desc: 'Consistent organization structure with safe deletion guards.' },
  { icon: Search, title: 'Search and Filters', desc: 'Debounced multi-field search with server-side sorting and pagination.' },
  { icon: Download, title: 'CSV Export', desc: 'Export active, inactive, or filtered employees across all pages.' },
  { icon: BarChart3, title: 'Dashboard Analytics', desc: 'Live KPI cards backed by SQL database aggregations.' },
  { icon: Lock, title: 'Secure Authentication', desc: 'Bcrypt password hashing, JWT tokens, and login rate limiting.' },
]

export default function LandingPage() {
  return (
    <div className="pub-page">
      <PublicNavbar />

      <section className="hero-section">
        <div className="pub-container hero-grid">
          <div>
            <div className="hero-badge">
              <ShieldCheck size={15} /> Multi-Tenant RBAC Workforce Platform
            </div>
            <h1 className="hero-title">
              Manage Your Workforce. <span>Simplify Your Workplace.</span>
            </h1>
            <p className="hero-subtitle">
              EmployeeHub helps businesses organize employee information, manage departments, and maintain a centralized employee directory through a secure, easy-to-use workspace.
            </p>
            <div className="hero-actions">
              <Link to="/workspace/signup" className="btn btn-primary">
                Create Your Workspace <ArrowRight size={16} />
              </Link>
              <Link to="/features" className="btn btn-secondary">
                Explore Features
              </Link>
              <Link to="/login" className="btn btn-ghost">
                Sign In Portals
              </Link>
            </div>
          </div>

          <div className="hero-preview" aria-label="EmployeeHub workspace preview">
            <div className="hero-preview-top">
              <span>EmployeeHub · Workspace Dashboard</span>
              <span>RBAC Protected</span>
            </div>
            <div className="hero-preview-body">
              <div className="hero-kpis">
                <div className="hero-kpi">
                  <strong>120</strong>
                  <span>Employees</span>
                </div>
                <div className="hero-kpi">
                  <strong>10</strong>
                  <span>Departments</span>
                </div>
                <div className="hero-kpi">
                  <strong>3</strong>
                  <span>RBAC Portals</span>
                </div>
              </div>
              <div className="hero-preview-rows">
                <div className="hero-preview-row">
                  <span><strong>EMP-2026-0001</strong> · Rahul Sharma</span>
                  <span className="badge badge-success">ACTIVE</span>
                </div>
                <div className="hero-preview-row">
                  <span><strong>EMP-2026-0002</strong> · Priya Patel</span>
                  <span className="badge badge-success">ACTIVE</span>
                </div>
                <div className="hero-preview-row">
                  <span><strong>EMP-2026-0003</strong> · Amit Verma</span>
                  <span className="dept-badge">Finance</span>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      <section className="pub-section">
        <div className="pub-container">
          <div className="section-head">
            <h2>Everything Your Organization Needs</h2>
            <p>One Platform. Every Employee. Organized. Built for clarity, isolation, and speed.</p>
          </div>
          <div className="grid-4">
            {CAPABILITIES.map((c) => {
              const Icon = c.icon
              return (
                <div key={c.title} className="info-card">
                  <div className="info-card-icon"><Icon size={20} /></div>
                  <h3>{c.title}</h3>
                  <p>{c.desc}</p>
                </div>
              )
            })}
          </div>
        </div>
      </section>

      <section className="pub-section pub-section-white">
        <div className="pub-container">
          <div className="section-head">
            <h2>How It Works</h2>
            <p>Launch a private company directory in three straightforward steps.</p>
          </div>
          <div className="grid-3">
            <div className="info-card">
              <span className="step-num">1</span>
              <h3>Step 1: Create Your Workspace</h3>
              <p>A company registers through Workspace Signup and receives its own isolated workspace and owner account.</p>
            </div>
            <div className="info-card">
              <span className="step-num">2</span>
              <h3>Step 2: Add Your Employees</h3>
              <p>The Workspace Owner adds employee details and the system automatically generates an Employee ID and login account.</p>
            </div>
            <div className="info-card">
              <span className="step-num">3</span>
              <h3>Step 3: Manage Your Workforce</h3>
              <p>Employees sign in to view and update their personal profiles while Workspace Owners manage the directory.</p>
            </div>
          </div>
        </div>
      </section>

      <section className="pub-section">
        <div className="pub-container">
          <div className="section-head">
            <h2>Core Platform Features</h2>
            <p>Purpose-built capabilities across administration, HR operations, and employee self-service.</p>
          </div>
          <div className="grid-3">
            {FEATURES.map((f) => {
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
        </div>
      </section>

      <section className="pub-section pub-section-white">
        <div className="pub-container">
          <div className="section-head">
            <h2>Three Dedicated User Roles</h2>
            <p>Each role authenticates through its dedicated portal with strict backend permission checks.</p>
          </div>
          <div className="grid-3">
            <div className="info-card">
              <div className="info-card-icon"><Shield size={20} /></div>
              <h3>System Admin</h3>
              <p>Controls the entire EmployeeHub platform, activates or suspends workspaces, manages departments, and audits logs.</p>
              <Link to="/admin/login" className="btn btn-secondary btn-sm">Admin Login</Link>
            </div>
            <div className="info-card">
              <div className="info-card-icon"><Building2 size={20} /></div>
              <h3>Workspace Owner</h3>
              <p>Creates and manages the company&apos;s private workspace, employees, accounts, reports, and CSV exports.</p>
              <Link to="/workspace/login" className="btn btn-secondary btn-sm">Workspace Login</Link>
            </div>
            <div className="info-card">
              <div className="info-card-icon"><Users size={20} /></div>
              <h3>Employee</h3>
              <p>Signs in with email or Employee ID to view employment details, update personal info, and manage password security.</p>
              <Link to="/employee/login" className="btn btn-secondary btn-sm">Employee Login</Link>
            </div>
          </div>
        </div>
      </section>

      <section className="pub-section">
        <div className="pub-container">
          <div className="section-head">
            <h2>Security by Architecture</h2>
            <p>Server-side authorization and multi-tenant isolation enforced on every API request.</p>
          </div>
          <div className="grid-3">
            <div className="info-card">
              <div className="info-card-icon"><Lock size={20} /></div>
              <h3>Bcrypt &amp; JWT Security</h3>
              <p>Passwords are never stored in plaintext. JWT tokens carry role and workspace claims verified against active DB state.</p>
            </div>
            <div className="info-card">
              <div className="info-card-icon"><ShieldCheck size={20} /></div>
              <h3>Private Workspace Isolation</h3>
              <p>Workspace IDs are derived exclusively from verified JWTs—cross-company access returns 404 or 403.</p>
            </div>
            <div className="info-card">
              <div className="info-card-icon"><Activity size={20} /></div>
              <h3>Audited Activity &amp; Safe Onboarding</h3>
              <p>Mandatory first-login password updates, expiring temp credentials, rate limiting, and audit logs.</p>
            </div>
          </div>
        </div>
      </section>

      <PublicFooter />
    </div>
  )
}
