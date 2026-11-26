import { describe, it, expect, vi, beforeEach } from 'vitest'
import { render, screen, fireEvent } from '@testing-library/react'
import { MemoryRouter } from 'react-router-dom'
import DemoGuide from '../pages/DemoGuide'

const mockNavigate = vi.fn()

vi.mock('react-router-dom', async () => {
  const actual = await vi.importActual('react-router-dom')
  return { ...actual, useNavigate: () => mockNavigate }
})

describe('DemoGuide', () => {
  beforeEach(() => {
    mockNavigate.mockReset()
  })

  it('displays demo credentials and role explanation', () => {
    render(
      <MemoryRouter>
        <DemoGuide />
      </MemoryRouter>
    )
    expect(screen.getAllByText('demo@example.com').length).toBeGreaterThan(0)
    expect(screen.getByText('Demo@1234')).toBeInTheDocument()
    expect(screen.getByText(/admin \/ workspace owner/i)).toBeInTheDocument()
    expect(screen.getByText(/employee section/i)).toBeInTheDocument()
  })

  it('navigates to /signin with prefillDemo state on button click', () => {
    render(
      <MemoryRouter>
        <DemoGuide />
      </MemoryRouter>
    )
    fireEvent.click(screen.getByRole('button', { name: /sign in with demo credentials/i }))
    expect(mockNavigate).toHaveBeenCalledWith('/signin', { state: { prefillDemo: true } })
  })
})
