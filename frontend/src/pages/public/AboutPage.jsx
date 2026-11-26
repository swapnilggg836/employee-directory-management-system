import { Link } from 'react-router-dom'
import { Building2, Shield, Users } from 'lucide-react'
import PublicNavbar from '../../components/public/PublicNavbar'
import PublicFooter from '../../components/public/PublicFooter'
import '../../styles/public.css'

export default function AboutPage() {
  return (
    <div className="pub-page">
      <PublicNavbar />
      <main className="pub-section" style={{ flex: 1 }}>
        <div className="pub-container">
          <div className="section-head">
            <h1>About EmployeeHub</h1>
            <p>
              EmployeeHub is built to give growing companies a clean, isolated, and secure system of record for their workforce—without spreadsheet sprawl or complex enterprise overhead.
            </p>
          </div>
          <div className="grid-3">
            <div className="info-card">
              <div className="info-card-icon"><Shield size={20} /></div>
              <h3>Platform Governance</h3>
              <p>System Administrators oversee workspace status, reference departments, and audit logs without altering private company records arbitrarily.</p>
            </div>
            <div className="info-card">
              <div className="info-card-icon"><Building2 size={20} /></div>
              <h3>Workspace Autonomy</h3>
              <p>Every company receives its own private tenant boundary, department reports, employee account controls, and CSV exports.</p>
            </div>
            <div className="info-card">
              <div className="info-card-icon"><Users size={20} /></div>
              <h3>Employee Self-Service</h3>
              <p>Employees log in safely with their generated Employee ID or email to inspect job details and update permitted personal contact info.</p>
            </div>
          </div>
          <div style={{ textAlign: 'center', marginTop: '2.5rem' }}>
            <Link to="/login" className="btn btn-primary">Choose Your Login Portal</Link>
          </div>
        </div>
      </main>
      <PublicFooter />
    </div>
  )
}
