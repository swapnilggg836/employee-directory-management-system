import { describe, it, expect, vi, beforeEach } from 'vitest'
import { render, screen, fireEvent, waitFor } from '@testing-library/react'
import { MemoryRouter } from 'react-router-dom'
import { AuthContext } from '../context/AuthContext'
import WorkspaceSignUp from '../pages/workspace/WorkspaceSignUp'
import * as workspaceApi from '../api/workspaceApi'

vi.mock('../api/workspaceApi', () => ({
  registerWorkspace: vi.fn(),
}))

const mockNavigate = vi.fn()
vi.mock('react-router-dom', async () => {
  const actual = await vi.importActual('react-router-dom')
  return { ...actual, useNavigate: () => mockNavigate }
})

describe('WorkspaceSignUp', () => {
  beforeEach(() => {
    vi.clearAllMocks()
  })

  it('validates required company and owner fields', async () => {
    render(
      <MemoryRouter>
        <AuthContext.Provider value={{ user: null, loading: false, signOut: () => {} }}>
          <WorkspaceSignUp />
        </AuthContext.Provider>
      </MemoryRouter>
    )

    fireEvent.click(screen.getByRole('button', { name: /create workspace/i }))
    await waitFor(() => {
      expect(screen.getByText(/company name must be at least 2 characters/i)).toBeInTheDocument()
      expect(screen.getByText(/valid company email is required/i)).toBeInTheDocument()
      expect(screen.getByText(/owner full name is required/i)).toBeInTheDocument()
    })
    expect(workspaceApi.registerWorkspace).not.toHaveBeenCalled()
  })
})
