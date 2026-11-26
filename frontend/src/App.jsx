import { Navigate, Route, Routes } from 'react-router-dom'
import { Toaster } from 'react-hot-toast'
import PublicRoute from './routes/PublicRoute'
import RoleProtectedRoute from './routes/RoleProtectedRoute'

import LandingPage from './pages/public/LandingPage'
import FeaturesPage from './pages/public/FeaturesPage'
import AboutPage from './pages/public/AboutPage'
import ContactPage from './pages/public/ContactPage'
import LoginSelectorPage from './pages/public/LoginSelectorPage'

import AdminLogin from './pages/auth/AdminLogin'
import WorkspaceLogin from './pages/auth/WorkspaceLogin'
import EmployeeLogin from './pages/auth/EmployeeLogin'
import WorkspaceSignUp from './pages/workspace/WorkspaceSignUp'

import AdminDashboard from './pages/admin/AdminDashboard'
import AdminWorkspaces from './pages/admin/AdminWorkspaces'
import AdminWorkspaceDetails from './pages/admin/AdminWorkspaceDetails'
import AdminUsers from './pages/admin/AdminUsers'
import AdminEmployees from './pages/admin/AdminEmployees'
import AdminDepartments from './pages/admin/AdminDepartments'
import AdminAuditLogs from './pages/admin/AdminAuditLogs'
import AdminSettings from './pages/admin/AdminSettings'

import WorkspaceDashboard from './pages/workspace/WorkspaceDashboard'
import WorkspaceEmployees from './pages/workspace/WorkspaceEmployees'
import WorkspaceEmployeeForm from './pages/workspace/WorkspaceEmployeeForm'
import WorkspaceEmployeeDetails from './pages/workspace/WorkspaceEmployeeDetails'
import WorkspaceDepartments from './pages/workspace/WorkspaceDepartments'
import WorkspaceAccounts from './pages/workspace/WorkspaceAccounts'
import WorkspaceReports from './pages/workspace/WorkspaceReports'
import WorkspaceSettings from './pages/workspace/WorkspaceSettings'
import WorkspaceProfile from './pages/workspace/WorkspaceProfile'

import EmployeeDashboard from './pages/employee/EmployeeDashboard'
import EmployeeProfile from './pages/employee/EmployeeProfile'
import EmployeeDepartment from './pages/employee/EmployeeDepartment'
import EmployeeChangePassword from './pages/employee/EmployeeChangePassword'

import ForgotPassword from './pages/common/ForgotPassword'
import ResetPassword from './pages/common/ResetPassword'
import Unauthorized from './pages/common/Unauthorized'
import AccountSuspended from './pages/common/AccountSuspended'
import NotFound from './pages/NotFound'

export default function App() {
  return (
    <>
      <Toaster position="top-right" toastOptions={{ duration: 3500 }} />
      <Routes>
        {/* Public Marketing & Info Pages */}
        <Route path="/" element={<LandingPage />} />
        <Route path="/features" element={<FeaturesPage />} />
        <Route path="/about" element={<AboutPage />} />
        <Route path="/contact" element={<ContactPage />} />

        {/* Public Auth Portals (redirect authenticated users to their role dashboard) */}
        <Route element={<PublicRoute />}>
          <Route path="/login" element={<LoginSelectorPage />} />
          <Route path="/admin/login" element={<AdminLogin />} />
          <Route path="/workspace/login" element={<WorkspaceLogin />} />
          <Route path="/employee/login" element={<EmployeeLogin />} />
          <Route path="/workspace/signup" element={<WorkspaceSignUp />} />
          <Route path="/signin" element={<Navigate to="/login" replace />} />
          <Route path="/signup" element={<Navigate to="/workspace/signup" replace />} />
        </Route>

        {/* Password Recovery & Status Pages */}
        <Route path="/forgot-password" element={<ForgotPassword />} />
        <Route path="/reset-password" element={<ResetPassword />} />
        <Route path="/unauthorized" element={<Unauthorized />} />
        <Route path="/suspended" element={<AccountSuspended />} />

        {/* System Admin Portal */}
        <Route element={<RoleProtectedRoute allowedRoles={['ADMIN']} />}>
          <Route path="/admin/dashboard" element={<AdminDashboard />} />
          <Route path="/admin/workspaces" element={<AdminWorkspaces />} />
          <Route path="/admin/workspaces/:id" element={<AdminWorkspaceDetails />} />
          <Route path="/admin/users" element={<AdminUsers />} />
          <Route path="/admin/employees" element={<AdminEmployees />} />
          <Route path="/admin/departments" element={<AdminDepartments />} />
          <Route path="/admin/audit-logs" element={<AdminAuditLogs />} />
          <Route path="/admin/settings" element={<AdminSettings />} />
        </Route>

        {/* Workspace Owner Portal */}
        <Route element={<RoleProtectedRoute allowedRoles={['WORKSPACE_OWNER']} />}>
          <Route path="/workspace/dashboard" element={<WorkspaceDashboard />} />
          <Route path="/workspace/employees" element={<WorkspaceEmployees />} />
          <Route path="/workspace/employees/new" element={<WorkspaceEmployeeForm mode="create" />} />
          <Route path="/workspace/employees/:id" element={<WorkspaceEmployeeDetails />} />
          <Route path="/workspace/employees/:id/edit" element={<WorkspaceEmployeeForm mode="edit" />} />
          <Route path="/workspace/departments" element={<WorkspaceDepartments />} />
          <Route path="/workspace/accounts" element={<WorkspaceAccounts />} />
          <Route path="/workspace/reports" element={<WorkspaceReports />} />
          <Route path="/workspace/settings" element={<WorkspaceSettings />} />
          <Route path="/workspace/profile" element={<WorkspaceProfile />} />
        </Route>

        {/* Employee Portal */}
        <Route element={<RoleProtectedRoute allowedRoles={['EMPLOYEE']} />}>
          <Route path="/employee/dashboard" element={<EmployeeDashboard />} />
          <Route path="/employee/profile" element={<EmployeeProfile />} />
          <Route path="/employee/department" element={<EmployeeDepartment />} />
          <Route path="/employee/change-password" element={<EmployeeChangePassword />} />
        </Route>

        <Route path="*" element={<NotFound />} />
      </Routes>
    </>
  )
}
