import { describe, it, expect, vi, beforeEach } from 'vitest'
import { render, screen, fireEvent, waitFor } from '@testing-library/react'
import { MemoryRouter } from 'react-router-dom'
import SignIn from '../pages/SignIn'
import { AuthContext } from '../context/AuthContext'

const mockSignIn = vi.fn()
const mockNavigate = vi.fn()

vi.mock('react-router-dom', async () => {
  const actual = await vi.importActual('react-router-dom')
  return { ...actual, useNavigate: () => mockNavigate }
})

function renderSignIn() {
  return render(
    <MemoryRouter>
      <AuthContext.Provider value={{ signIn: mockSignIn, user: null, loading: false }}>
        <SignIn />
      </AuthContext.Provider>
    </MemoryRouter>
  )
}

describe('SignIn Form', () => {
  beforeEach(() => {
    mockSignIn.mockReset()
    mockNavigate.mockReset()
  })

  it('renders email, password, and remember me controls', () => {
    renderSignIn()
    expect(screen.getByLabelText(/email address/i)).toBeInTheDocument()
    expect(screen.getByLabelText(/^password$/i)).toBeInTheDocument()
    expect(screen.getByLabelText(/remember me/i)).toBeInTheDocument()
    expect(screen.getByText('demo@example.com')).toBeInTheDocument()
    expect(screen.getByText('Demo@1234')).toBeInTheDocument()
  })

  it('prefills demo credentials when Use Demo Account is clicked', () => {
    renderSignIn()
    fireEvent.click(screen.getByRole('button', { name: /use demo account/i }))
    expect(screen.getByLabelText(/email address/i)).toHaveValue('demo@example.com')
    expect(screen.getByLabelText(/^password$/i)).toHaveValue('Demo@1234')
  })

  it('shows validation errors on empty submit', async () => {
    renderSignIn()
    fireEvent.click(screen.getByRole('button', { name: /sign in/i }))
    await waitFor(() => {
      expect(screen.getByText(/email is required/i)).toBeInTheDocument()
      expect(screen.getByText(/password is required/i)).toBeInTheDocument()
    })
    expect(mockSignIn).not.toHaveBeenCalled()
  })

  it('shows validation error for invalid email format', async () => {
    renderSignIn()
    fireEvent.change(screen.getByLabelText(/email address/i), { target: { value: 'bad-email' } })
    fireEvent.change(screen.getByLabelText(/^password$/i), { target: { value: 'Password1' } })
    fireEvent.click(screen.getByRole('button', { name: /sign in/i }))
    await waitFor(() => {
      expect(screen.getByText(/enter a valid email address/i)).toBeInTheDocument()
    })
  })

  it('calls signIn and displays API error on failure', async () => {
    mockSignIn.mockRejectedValueOnce({ response: { data: { error: 'Invalid email or password' } } })
    renderSignIn()
    fireEvent.change(screen.getByLabelText(/email address/i), { target: { value: 'swapnil@example.com' } })
    fireEvent.change(screen.getByLabelText(/^password$/i), { target: { value: 'Wrong1234' } })
    fireEvent.click(screen.getByRole('button', { name: /sign in/i }))

    await waitFor(() => {
      expect(mockSignIn).toHaveBeenCalledWith('swapnil@example.com', 'Wrong1234', false)
      expect(screen.getByRole('alert')).toHaveTextContent('Invalid email or password')
    })
  })
})
