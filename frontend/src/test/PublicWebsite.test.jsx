import { describe, it, expect } from 'vitest'
import { render, screen } from '@testing-library/react'
import { MemoryRouter } from 'react-router-dom'
import { AuthContext } from '../context/AuthContext'
import LandingPage from '../pages/public/LandingPage'
import LoginSelectorPage from '../pages/public/LoginSelectorPage'

describe('Public Website & Role Login Selector', () => {
  it('renders LandingPage with sticky navbar Sign In and Create Workspace buttons', () => {
    render(
      <MemoryRouter>
        <AuthContext.Provider value={{ user: null, loading: false, signOut: () => {} }}>
          <LandingPage />
        </AuthContext.Provider>
      </MemoryRouter>
    )
    expect(screen.getByText(/simplify your workplace/i)).toBeInTheDocument()
    expect(screen.getAllByRole('link', { name: /sign in/i }).length).toBeGreaterThan(0)
    expect(screen.getAllByRole('link', { name: /create workspace|create your workspace/i }).length).toBeGreaterThan(0)
  })

  it('renders all three login portal cards and demo credentials on /login', () => {
    render(
      <MemoryRouter>
        <AuthContext.Provider value={{ user: null, loading: false, signOut: () => {} }}>
          <LoginSelectorPage />
        </AuthContext.Provider>
      </MemoryRouter>
    )
    expect(screen.getByRole('heading', { name: 'System Admin Login' })).toBeInTheDocument()
    expect(screen.getByRole('heading', { name: 'Workspace Owner Login' })).toBeInTheDocument()
    expect(screen.getByRole('heading', { name: 'Employee Login' })).toBeInTheDocument()
    expect(screen.getByText('admin@employeehub.com')).toBeInTheDocument()
    expect(screen.getByText('owner@acmetech.com')).toBeInTheDocument()
    expect(screen.getByText(/EMP-2026-0001/)).toBeInTheDocument()
  })
})
