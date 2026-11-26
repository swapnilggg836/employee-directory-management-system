import { describe, it, expect, vi, beforeEach } from 'vitest'
import { render, screen, fireEvent, waitFor } from '@testing-library/react'
import { MemoryRouter } from 'react-router-dom'
import SignUp from '../pages/SignUp'
import { AuthContext } from '../context/AuthContext'

const mockSignUp = vi.fn()
const mockNavigate = vi.fn()

vi.mock('react-router-dom', async () => {
  const actual = await vi.importActual('react-router-dom')
  return { ...actual, useNavigate: () => mockNavigate }
})

function renderSignUp() {
  return render(
    <MemoryRouter>
      <AuthContext.Provider value={{ signUp: mockSignUp, user: null, loading: false }}>
        <SignUp />
      </AuthContext.Provider>
    </MemoryRouter>
  )
}

describe('SignUp Form', () => {
  beforeEach(() => {
    mockSignUp.mockReset()
    mockNavigate.mockReset()
  })

  it('validates required fields, password strength, and password confirmation', async () => {
    renderSignUp()
    fireEvent.click(screen.getByRole('button', { name: /create account/i }))

    await waitFor(() => {
      expect(screen.getByText(/full name must contain at least 2 characters/i)).toBeInTheDocument()
      expect(screen.getByText(/email is required/i)).toBeInTheDocument()
      expect(screen.getByText(/password is required/i)).toBeInTheDocument()
    })

    fireEvent.change(screen.getByLabelText(/full name/i), { target: { value: 'Swapnil Gaikwad' } })
    fireEvent.change(screen.getByLabelText(/email address/i), { target: { value: 'swapnil@example.com' } })
    fireEvent.change(screen.getByLabelText(/^password$/i), { target: { value: 'weak' } })
    fireEvent.change(screen.getByLabelText(/^confirm password$/i), { target: { value: 'different' } })
    fireEvent.click(screen.getByRole('button', { name: /create account/i }))

    await waitFor(() => {
      expect(screen.getByText(/at least 8 characters/i)).toBeInTheDocument()
      expect(screen.getByText(/passwords do not match/i)).toBeInTheDocument()
    })
  })

  it('submits valid registration and redirects to /signin', async () => {
    mockSignUp.mockResolvedValueOnce({ message: 'Account created' })
    renderSignUp()

    fireEvent.change(screen.getByLabelText(/full name/i), { target: { value: 'Swapnil Gaikwad' } })
    fireEvent.change(screen.getByLabelText(/email address/i), { target: { value: 'swapnil@example.com' } })
    fireEvent.change(screen.getByLabelText(/^password$/i), { target: { value: 'Swapnil@123' } })
    fireEvent.change(screen.getByLabelText(/^confirm password$/i), { target: { value: 'Swapnil@123' } })
    fireEvent.click(screen.getByRole('button', { name: /create account/i }))

    await waitFor(() => {
      expect(mockSignUp).toHaveBeenCalledWith(
        'Swapnil Gaikwad',
        'swapnil@example.com',
        'Swapnil@123',
        'Swapnil@123'
      )
      expect(mockNavigate).toHaveBeenCalledWith('/signin')
    })
  })
})
