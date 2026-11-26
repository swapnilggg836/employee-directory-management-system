import { describe, it, expect, vi, beforeEach } from 'vitest'
import { render, screen, waitFor } from '@testing-library/react'
import { MemoryRouter } from 'react-router-dom'
import { AuthContext } from '../context/AuthContext'
import EmployeeDashboard from '../pages/employee/EmployeeDashboard'
import * as employeePortalApi from '../api/employeePortalApi'

vi.mock('../api/employeePortalApi', () => ({
  getEmployeeDashboard: vi.fn(),
}))

describe('EmployeeDashboard', () => {
  beforeEach(() => {
    vi.clearAllMocks()
    employeePortalApi.getEmployeeDashboard.mockResolvedValue({
      data: {
        employee: {
          employee_code: 'EMP-2026-0001',
          full_name: 'Rahul Sharma',
          job_title: 'Software Engineer',
          joining_date: '2024-01-15',
          employment_status: 'ACTIVE',
        },
        company: { company_name: 'Acme Technologies' },
        department: { name: 'Engineering' },
      },
    })
  })

  it('displays personal employment summary for logged-in employee', async () => {
    render(
      <MemoryRouter>
        <AuthContext.Provider
          value={{
            user: { id: 3, full_name: 'Rahul Sharma', role: 'EMPLOYEE', company_name: 'Acme Technologies' },
            loading: false,
            signOut: vi.fn(),
          }}
        >
          <EmployeeDashboard />
        </AuthContext.Provider>
      </MemoryRouter>
    )

    await waitFor(() => {
      expect(screen.getByText(/welcome, rahul sharma/i)).toBeInTheDocument()
      expect(screen.getAllByText('EMP-2026-0001').length).toBeGreaterThan(0)
      expect(screen.getByText('Engineering')).toBeInTheDocument()
    })
  })
})
