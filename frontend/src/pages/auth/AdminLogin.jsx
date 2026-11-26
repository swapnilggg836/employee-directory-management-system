import PortalLoginForm from '../../components/auth/PortalLoginForm'
import { useAuth } from '../../context/AuthContext'

export default function AdminLogin() {
  const { signInAdmin } = useAuth()

  return (
    <PortalLoginForm
      portalTitle="System Admin Login"
      portalSubtitle="Sign in to oversee workspaces, owners, departments, and platform audit logs."
      headline="Platform Governance & Control"
      description="Monitor multi-tenant workspaces, manage shared departments, and review security audit trails."
      identifierLabel="Admin Email"
      identifierPlaceholder="admin@employeehub.com"
      showForgotPassword={false}
      showCreateWorkspace={false}
      demoCredentials={{
        label: 'Seeded System Admin (Demo)',
        identifierName: 'Email',
        identifier: 'admin@employeehub.com',
        password: 'Admin@1234',
        note: 'Created via seed.py or `flask create-admin`. Public admin signup is disabled.',
      }}
      onAuthenticate={(email, password, remember) => signInAdmin(email, password, remember)}
      getRedirectPath={() => '/admin/dashboard'}
    />
  )
}
