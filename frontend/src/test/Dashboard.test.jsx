import { describe, it, expect, vi, beforeEach } from 'vitest'
import { render, screen, fireEvent, waitFor } from '@testing-library/react'
import { MemoryRouter } from 'react-router-dom'
import Dashboard from '../pages/Dashboard'
import { AuthContext } from '../context/AuthContext'
import * as employeeApi from '../api/employeeApi'
import * as departmentApi from '../api/departmentApi'

vi.mock('../api/employeeApi', () => ({
  getEmployees: vi.fn(),
  deleteEmployee: vi.fn(),
  updateEmployeeStatus: vi.fn(),
  exportEmployees: vi.fn(),
}))

vi.mock('../api/departmentApi', () => ({
  getDepartments: vi.fn(),
}))

const mockSignOut = vi.fn()
const mockNavigate = vi.fn()

vi.mock('react-router-dom', async () => {
  const actual = await vi.importActual('react-router-dom')
  return { ...actual, useNavigate: () => mockNavigate }
})

const sampleEmployees = [
  {
    id: 1,
    name: 'Rahul Sharma',
    email: 'rahul@company.com',
    job_title: 'Software Engineer',
    department: { id: 1, name: 'Engineering' },
    joining_date: '2024-01-15',
    is_active: true,
  },
  {
    id: 2,
    name: 'Priya Patel',
    email: 'priya@company.com',
    job_title: 'HR Executive',
    department: { id: 2, name: 'Human Resources' },
    joining_date: '2023-06-20',
    is_active: false,
  },
]

function renderDashboard() {
  return render(
    <MemoryRouter>
      <AuthContext.Provider
        value={{
          user: { id: 1, full_name: 'Demo User', email: 'demo@example.com' },
          loading: false,
          signOut: mockSignOut,
        }}
      >
        <Dashboard />
      </AuthContext.Provider>
    </MemoryRouter>
  )
}

describe('Dashboard', () => {
  beforeEach(() => {
    vi.clearAllMocks()
    departmentApi.getDepartments.mockResolvedValue({
      data: [
        { id: 1, name: 'Engineering' },
        { id: 2, name: 'Human Resources' },
      ],
    })
    employeeApi.getEmployees.mockResolvedValue({
      data: {
        items: sampleEmployees,
        page: 1,
        per_page: 10,
        total: 25,
        total_pages: 3,
      },
    })
  })

  it('renders employee list and summary cards', async () => {
    renderDashboard()
    await waitFor(() => {
      expect(screen.getAllByText('Rahul Sharma').length).toBeGreaterThan(0)
      expect(screen.getAllByText('Priya Patel').length).toBeGreaterThan(0)
    })
    expect(screen.getByText('Total Employees')).toBeInTheDocument()
    expect(screen.getByText('Total Departments')).toBeInTheDocument()
  })

  it('triggers debounced search API request', async () => {
    renderDashboard()
    await waitFor(() => expect(screen.getAllByText('Rahul Sharma').length).toBeGreaterThan(0))

    const searchInput = screen.getByLabelText(/search employees/i)
    fireEvent.change(searchInput, { target: { value: 'rahul' } })

    await waitFor(
      () => {
        expect(employeeApi.getEmployees).toHaveBeenCalledWith(
          expect.objectContaining({ search: 'rahul', page: 1 })
        )
      },
      { timeout: 1500 }
    )
  })

  it('applies department and status filters', async () => {
    renderDashboard()
    await waitFor(() => expect(screen.getAllByText('Rahul Sharma').length).toBeGreaterThan(0))

    fireEvent.change(screen.getByLabelText(/filter by department/i), { target: { value: '1' } })
    fireEvent.change(screen.getByLabelText(/filter by status/i), { target: { value: 'active' } })

    await waitFor(() => {
      expect(employeeApi.getEmployees).toHaveBeenCalledWith(
        expect.objectContaining({ department_id: '1', status: 'active', page: 1 })
      )
    })
  })

  it('handles pagination next button interaction', async () => {
    renderDashboard()
    await waitFor(() => expect(screen.getByLabelText(/next page/i)).toBeInTheDocument())

    fireEvent.click(screen.getByLabelText(/next page/i))
    await waitFor(() => {
      expect(employeeApi.getEmployees).toHaveBeenCalledWith(
        expect.objectContaining({ page: 2 })
      )
    })
  })

  it('displays API error state with retry button', async () => {
    employeeApi.getEmployees.mockRejectedValue({
      response: { data: { error: 'Service unavailable' } },
    })
    renderDashboard()
    await waitFor(() => {
      expect(screen.getByRole('alert')).toHaveTextContent('Service unavailable')
      expect(screen.getByRole('button', { name: /retry/i })).toBeInTheDocument()
    })
  })

  it('logs out when logout button is clicked', async () => {
    renderDashboard()
    await waitFor(() => expect(screen.getAllByText('Rahul Sharma').length).toBeGreaterThan(0))

    fireEvent.click(screen.getAllByRole('button', { name: /^logout$/i })[0])
    expect(mockSignOut).toHaveBeenCalled()
    expect(mockNavigate).toHaveBeenCalledWith('/signin')
  })
})
