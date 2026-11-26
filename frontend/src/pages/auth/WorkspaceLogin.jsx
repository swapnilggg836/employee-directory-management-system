import PortalLoginForm from '../../components/auth/PortalLoginForm'
import { useAuth } from '../../context/AuthContext'

export default function WorkspaceLogin() {
  const { signInWorkspace } = useAuth()

  return (
    <PortalLoginForm
      portalTitle="Workspace Owner Login"
      portalSubtitle="Sign in to manage your company's private employee directory and accounts."
      headline="Manage Your Company Workspace"
      description="Add employees with automatic EMP IDs, control login access, and export filtered reports."
      identifierLabel="Owner Email"
      identifierPlaceholder="owner@company.com"
      showForgotPassword
      showCreateWorkspace
      demoCredentials={{
        label: 'Seeded Workspace Owner (Acme)',
        identifierName: 'Email',
        identifier: 'owner@acmetech.com',
        password: 'Owner@1234',
        note: 'Includes 12 pre-seeded employees in Acme Technologies Pvt Ltd.',
      }}
      onAuthenticate={(email, password, remember) => signInWorkspace(email, password, remember)}
      getRedirectPath={() => '/workspace/dashboard'}
    />
  )
}
