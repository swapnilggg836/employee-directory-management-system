import { describe, it, expect, vi, beforeEach } from 'vitest'
import { render, screen, fireEvent, waitFor } from '@testing-library/react'
import { MemoryRouter } from 'react-router-dom'
import EmployeeForm from '../pages/EmployeeForm'
import { AuthContext } from '../context/AuthContext'
import * as departmentApi from '../api/departmentApi'
import * as employeeApi from '../api/employeeApi'

vi.mock('../api/departmentApi', () => ({
  getDepartments: vi.fn(),
}))

vi.mock('../api/employeeApi', () => ({
  createEmployee: vi.fn(),
  updateEmployee: vi.fn(),
  getEmployee: vi.fn(),
}))

function renderForm() {
  return render(
    <MemoryRouter>
      <AuthContext.Provider value={{ user: { id: 1, full_name: 'Demo' }, loading: false, signOut: vi.fn() }}>
        <EmployeeForm mode="create" />
      </AuthContext.Provider>
    </MemoryRouter>
  )
}

describe('EmployeeForm Validation', () => {
  beforeEach(() => {
    vi.clearAllMocks()
    departmentApi.getDepartments.mockResolvedValue({
      data: [{ id: 1, name: 'Engineering' }],
    })
  })

  it('validates required employee fields and rejects future joining dates', async () => {
    renderForm()
    await waitFor(() => expect(screen.getByLabelText(/department/i)).toBeInTheDocument())

    fireEvent.click(screen.getByRole('button', { name: /add employee/i }))

    await waitFor(() => {
      expect(screen.getByText(/employee name must contain at least 2 characters/i)).toBeInTheDocument()
      expect(screen.getByText(/email address is required/i)).toBeInTheDocument()
      expect(screen.getByText(/job title is required/i)).toBeInTheDocument()
      expect(screen.getByText(/please select a department/i)).toBeInTheDocument()
      expect(screen.getByText(/joining date is required/i)).toBeInTheDocument()
    })

    fireEvent.change(screen.getByLabelText(/employee name/i), { target: { value: 'Rahul Sharma' } })
    fireEvent.change(screen.getByLabelText(/email address/i), { target: { value: 'rahul@example.com' } })
    fireEvent.change(screen.getByLabelText(/job title/i), { target: { value: 'Engineer' } })
    fireEvent.change(screen.getByLabelText(/department/i), { target: { value: '1' } })
    fireEvent.change(screen.getByLabelText(/joining date/i), { target: { value: '2099-01-01' } })
    fireEvent.click(screen.getByRole('button', { name: /add employee/i }))

    await waitFor(() => {
      expect(screen.getByText(/joining date cannot be in the future/i)).toBeInTheDocument()
    })
    expect(employeeApi.createEmployee).not.toHaveBeenCalled()
  })
})
