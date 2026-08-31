import { describe, it, expect, vi, beforeEach } from 'vitest'
import { render, screen } from '@testing-library/react'
import { App } from './App'
import { subscribeEquipmentList } from './services/equipmentService'

vi.mock('./services/equipmentService', () => ({
  subscribeEquipmentList: vi.fn(),
}))

vi.mock('./context/AuthContext', () => ({
  AuthProvider: ({ children }: { children: React.ReactNode }) => children,
  useAuth: () => ({ user: null, loading: false }),
}))

const mockUnsub = vi.fn()

beforeEach(() => {
  vi.clearAllMocks()
  vi.mocked(subscribeEquipmentList).mockImplementation((_filters, cb) => {
    cb([])
    return mockUnsub
  })
})

describe('App', () => {
  it('renders the Landing page at the root route', () => {
    render(<App />)
    expect(screen.getByText(/Rent Farm Equipment/i)).toBeInTheDocument()
  })

  it('renders the AgriRent brand in the nav', () => {
    render(<App />)
    expect(screen.getAllByText('AgriRent').length).toBeGreaterThan(0)
  })

  it('shows a Sign In link when logged out', () => {
    render(<App />)
    expect(screen.getByText('Sign In')).toBeInTheDocument()
  })
})
