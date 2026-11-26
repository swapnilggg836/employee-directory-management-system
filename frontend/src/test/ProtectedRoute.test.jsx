import { describe, it, expect } from 'vitest'
import { render, screen } from '@testing-library/react'
import { MemoryRouter, Route, Routes } from 'react-router-dom'
import { AuthContext } from '../context/AuthContext'
import ProtectedRoute from '../routes/ProtectedRoute'

function renderWithAuth(authValue) {
  return render(
    <MemoryRouter initialEntries={['/']}>
      <AuthContext.Provider value={authValue}>
        <Routes>
          <Route path="/signin" element={<div>Sign In Page</div>} />
          <Route element={<ProtectedRoute />}>
            <Route path="/" element={<div>Protected Dashboard</div>} />
          </Route>
        </Routes>
      </AuthContext.Provider>
    </MemoryRouter>
  )
}

describe('ProtectedRoute', () => {
  it('shows loading spinner while verifying session', () => {
    renderWithAuth({ user: null, loading: true })
    expect(screen.getByRole('status')).toBeInTheDocument()
    expect(screen.queryByText('Protected Dashboard')).not.toBeInTheDocument()
  })

  it('redirects unauthenticated users to /signin', () => {
    renderWithAuth({ user: null, loading: false })
    expect(screen.getByText('Sign In Page')).toBeInTheDocument()
    expect(screen.queryByText('Protected Dashboard')).not.toBeInTheDocument()
  })

  it('renders protected content when authenticated', () => {
    renderWithAuth({ user: { id: 1, full_name: 'Swapnil' }, loading: false })
    expect(screen.getByText('Protected Dashboard')).toBeInTheDocument()
  })
})
