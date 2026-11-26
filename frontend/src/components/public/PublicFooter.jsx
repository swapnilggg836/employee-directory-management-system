import { useState } from 'react'
import { Link } from 'react-router-dom'
import ConfirmModal from '../common/ConfirmModal'

export default function PublicFooter() {
  const [policyModal, setPolicyModal] = useState(null)

  return (
    <footer className="pub-footer">
      <div className="pub-container">
        <div className="pub-footer-grid">
          <div>
            <div className="pub-brand" style={{ color: '#ffffff', marginBottom: '0.75rem' }}>
              <span className="logo-icon">EH</span>
              <span>EmployeeHub</span>
            </div>
            <p style={{ fontSize: '0.88rem', color: '#9ca3af', maxWidth: 340 }}>
              One Platform. Every Employee. Organized. Multi-tenant workforce management with strict role-based security.
            </p>
          </div>
          <div className="pub-footer-links">
            <strong style={{ color: '#ffffff', marginBottom: '0.25rem' }}>Platform</strong>
            <Link to="/about">About</Link>
            <Link to="/features">Features</Link>
            <Link to="/contact">Contact</Link>
            <Link to="/login">Sign In Portals</Link>
          </div>
          <div className="pub-footer-links">
            <strong style={{ color: '#ffffff', marginBottom: '0.25rem' }}>Legal</strong>
            <button type="button" onClick={() => setPolicyModal('privacy')}>
              Privacy Policy
            </button>
            <button type="button" onClick={() => setPolicyModal('terms')}>
              Terms &amp; Conditions
            </button>
            <Link to="/workspace/signup">Create Workspace</Link>
          </div>
        </div>

        <div className="pub-footer-bottom">
          <span>&copy; {new Date().getFullYear()} EmployeeHub. All rights reserved.</span>
          <span>Built with React 18, Flask, and MySQL 8</span>
        </div>
      </div>

      <ConfirmModal
        isOpen={Boolean(policyModal)}
        onClose={() => setPolicyModal(null)}
        onConfirm={() => setPolicyModal(null)}
        title={policyModal === 'privacy' ? 'Privacy Policy' : 'Terms & Conditions'}
        message={
          policyModal === 'privacy'
            ? 'Each company workspace is logically isolated at the database and service layer. Passwords are stored exclusively as bcrypt hashes, and employee credentials are never shared across organizations.'
            : 'Workspace Owners are responsible for managing employee access within their organization. System Administrators maintain platform health and compliance via audited administrative actions.'
        }
        confirmLabel="Close"
        isDanger={false}
      />
    </footer>
  )
}
