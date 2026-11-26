import { describe, it, expect, vi, beforeEach } from 'vitest'
import { render, screen, fireEvent, waitFor } from '@testing-library/react'
import { MemoryRouter } from 'react-router-dom'
import { AuthContext } from '../context/AuthContext'
import AdminLogin from '../pages/auth/AdminLogin'
import WorkspaceLogin from '../pages/auth/WorkspaceLogin'
import EmployeeLogin from '../pages/auth/EmployeeLogin'

const mockNavigate = vi.fn()

vi.mock('react-router-dom', async () => {
  const actual = await vi.importActual('react-router-dom')
  return { ...actual, useNavigate: () => mockNavigate }
})

describe('Three-Role Login Portals', () => {
  beforeEach(() => {
    mockNavigate.mockReset()
  })

  it('prefills and submits AdminLogin', async () => {
    const signInAdmin = vi.fn().mockResolvedValue({ user: { full_name: 'Admin' } })
    render(
      <MemoryRouter>
        <AuthContext.Provider value={{ signInAdmin, user: null, loading: false }}>
          <AdminLogin />
        </AuthContext.Provider>
      </MemoryRouter>
    )
    fireEvent.click(screen.getByRole('button', { name: /fill demo credentials/i }))
    expect(screen.getByLabelText(/admin email/i)).toHaveValue('admin@employeehub.com')
    fireEvent.click(screen.getByRole('button', { name: /^sign in$/i }))

    await waitFor(() => {
      expect(signInAdmin).toHaveBeenCalledWith('admin@employeehub.com', 'Admin@1234', false)
      expect(mockNavigate).toHaveBeenCalledWith('/admin/dashboard')
    })
  })

  it('prefills and submits WorkspaceLogin', async () => {
    const signInWorkspace = vi.fn().mockResolvedValue({ user: { full_name: 'Owner' } })
    render(
      <MemoryRouter>
        <AuthContext.Provider value={{ signInWorkspace, user: null, loading: false }}>
          <WorkspaceLogin />
        </AuthContext.Provider>
      </MemoryRouter>
    )
    fireEvent.click(screen.getByRole('button', { name: /fill demo credentials/i }))
    fireEvent.click(screen.getByRole('button', { name: /^sign in$/i }))

    await waitFor(() => {
      expect(signInWorkspace).toHaveBeenCalledWith('owner@acmetech.com', 'Owner@1234', false)
      expect(mockNavigate).toHaveBeenCalledWith('/workspace/dashboard')
    })
  })

  it('redirects EmployeeLogin to mandatory password change when must_change_password is true', async () => {
    const signInEmployee = vi.fn().mockResolvedValue({
      user: { full_name: 'Rahul' },
      must_change_password: true,
    })
    render(
      <MemoryRouter>
        <AuthContext.Provider value={{ signInEmployee, user: null, loading: false }}>
          <EmployeeLogin />
        </AuthContext.Provider>
      </MemoryRouter>
    )
    fireEvent.click(screen.getByRole('button', { name: /fill demo credentials/i }))
    fireEvent.click(screen.getByRole('button', { name: /^sign in$/i }))

    await waitFor(() => {
      expect(signInEmployee).toHaveBeenCalledWith('EMP-2026-0001', 'Employee@1234', false)
      expect(mockNavigate).toHaveBeenCalledWith('/employee/change-password')
    })
  })
})
