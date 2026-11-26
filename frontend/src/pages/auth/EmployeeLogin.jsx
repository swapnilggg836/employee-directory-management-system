import PortalLoginForm from '../../components/auth/PortalLoginForm'
import { useAuth } from '../../context/AuthContext'

export default function EmployeeLogin() {
  const { signInEmployee } = useAuth()

  return (
    <PortalLoginForm
      portalTitle="Employee Login"
      portalSubtitle="Sign in with your registered email or Employee ID (e.g. EMP-2026-0001)."
      headline="Employee Self-Service Portal"
      description="View your employment details, department information, and manage your personal contact profile."
      identifierLabel="Registered Email or Employee ID"
      identifierPlaceholder="rahul.sharma@acmetech.com or EMP-2026-0001"
      identifierType="text"
      validateAsEmail={false}
      showForgotPassword
      showCreateWorkspace={false}
      demoCredentials={{
        label: 'Seeded Employee (Acme)',
        identifierName: 'Email / ID',
        identifier: 'EMP-2026-0001',
        password: 'Employee@1234',
        note: 'Also accepts rahul.sharma@acmetech.com. New employees must change temporary password on first login.',
      }}
      onAuthenticate={(identifier, password, remember) =>
        signInEmployee(identifier, password, remember)
      }
      getRedirectPath={(data) =>
        data.must_change_password ? '/employee/change-password' : '/employee/dashboard'
      }
    />
  )
}
