import { describe, it, expect, vi, beforeEach } from 'vitest'
import { render, screen, fireEvent, waitFor } from '@testing-library/react'
import { MemoryRouter } from 'react-router-dom'
import { AuthContext } from '../context/AuthContext'
import WorkspaceEmployees from '../pages/workspace/WorkspaceEmployees'
import * as workspaceApi from '../api/workspaceApi'
import * as departmentApi from '../api/departmentApi'

vi.mock('../api/workspaceApi', () => ({
  getEmployees: vi.fn(),
  deleteEmployee: vi.fn(),
  updateEmployeeStatus: vi.fn(),
  exportEmployees: vi.fn(),
}))

vi.mock('../api/departmentApi', () => ({
  getDepartments: vi.fn(),
}))

describe('WorkspaceEmployees Directory', () => {
  beforeEach(() => {
    vi.clearAllMocks()
    departmentApi.getDepartments.mockResolvedValue({ data: [{ id: 1, name: 'Engineering' }] })
    workspaceApi.getEmployees.mockResolvedValue({
      data: {
        items: [
          {
            id: 1,
            employee_code: 'EMP-2026-0001',
            full_name: 'Rahul Sharma',
            email: 'rahul@acmetech.com',
            mobile_number: '+91-9820000001',
            job_title: 'Software Engineer',
            department: { id: 1, name: 'Engineering' },
            joining_date: '2024-01-15',
            employment_status: 'ACTIVE',
            account_active: true,
          },
        ],
        page: 1,
        per_page: 10,
        total: 1,
        total_pages: 1,
      },
    })
  })

  it('renders employees with Employee ID and filters via search', async () => {
    render(
      <MemoryRouter>
        <AuthContext.Provider
          value={{
            user: { id: 1, full_name: 'Owner', role: 'WORKSPACE_OWNER', company_name: 'Acme', workspace_status: 'ACTIVE' },
            loading: false,
            signOut: vi.fn(),
          }}
        >
          <WorkspaceEmployees />
        </AuthContext.Provider>
      </MemoryRouter>
    )

    await waitFor(() => {
      expect(screen.getAllByText('Rahul Sharma').length).toBeGreaterThan(0)
      expect(screen.getByText('EMP-2026-0001')).toBeInTheDocument()
    })

    fireEvent.change(screen.getByLabelText(/search employees/i), { target: { value: 'EMP-2026' } })
    await waitFor(
      () => {
        expect(workspaceApi.getEmployees).toHaveBeenCalledWith(
          expect.objectContaining({ search: 'EMP-2026', page: 1 })
        )
      },
      { timeout: 1500 }
    )
  })
})
