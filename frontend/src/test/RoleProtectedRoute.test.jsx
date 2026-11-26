import { describe, it, expect } from 'vitest'
import { render, screen } from '@testing-library/react'
import { MemoryRouter, Route, Routes } from 'react-router-dom'
import { AuthContext } from '../context/AuthContext'
import RoleProtectedRoute from '../routes/RoleProtectedRoute'

function renderRoleRoute(authValue, initialPath = '/admin/dashboard', allowedRoles = ['ADMIN']) {
  return render(
    <MemoryRouter initialEntries={[initialPath]}>
      <AuthContext.Provider value={authValue}>
        <Routes>
          <Route path="/login" element={<div>Login Selector</div>} />
          <Route path="/unauthorized" element={<div>Unauthorized Page</div>} />
          <Route path="/suspended" element={<div>Suspended Page</div>} />
          <Route path="/employee/change-password" element={<div>Force Change PW</div>} />
          <Route element={<RoleProtectedRoute allowedRoles={allowedRoles} />}>
            <Route path="/admin/dashboard" element={<div>Admin Panel</div>} />
            <Route path="/employee/dashboard" element={<div>Employee Panel</div>} />
          </Route>
        </Routes>
      </AuthContext.Provider>
    </MemoryRouter>
  )
}

describe('RoleProtectedRoute RBAC Guards', () => {
  it('redirects unauthenticated visitors to /login', () => {
    renderRoleRoute({ user: null, loading: false })
    expect(screen.getByText('Login Selector')).toBeInTheDocument()
  })

  it('blocks EMPLOYEE from accessing ADMIN routes via /unauthorized', () => {
    renderRoleRoute(
      { user: { id: 2, role: 'EMPLOYEE', is_active: true, workspace_status: 'ACTIVE' }, loading: false },
      '/admin/dashboard',
      ['ADMIN']
    )
    expect(screen.getByText('Unauthorized Page')).toBeInTheDocument()
  })

  it('redirects suspended accounts to /suspended', () => {
    renderRoleRoute(
      { user: { id: 2, role: 'WORKSPACE_OWNER', is_active: false, workspace_status: 'ACTIVE' }, loading: false },
      '/admin/dashboard',
      ['WORKSPACE_OWNER']
    )
    expect(screen.getByText('Suspended Page')).toBeInTheDocument()
  })

  it('forces employee with temporary password to /employee/change-password', () => {
    renderRoleRoute(
      {
        user: {
          id: 3,
          role: 'EMPLOYEE',
          is_active: true,
          workspace_status: 'ACTIVE',
          must_change_password: true,
        },
        loading: false,
      },
      '/employee/dashboard',
      ['EMPLOYEE']
    )
    expect(screen.getByText('Force Change PW')).toBeInTheDocument()
  })
})
