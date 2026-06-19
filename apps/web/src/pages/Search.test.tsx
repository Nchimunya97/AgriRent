/* eslint-disable @typescript-eslint/no-explicit-any */
import { describe, it, expect, vi, beforeEach } from 'vitest'
import { render, screen, fireEvent } from '@testing-library/react'
import { MemoryRouter } from 'react-router-dom'
import { Search } from './Search'
import { subscribeEquipmentList } from '../services/equipmentService'
import { useAuth } from '../context/AuthContext'

vi.mock('../services/equipmentService', () => ({
  subscribeEquipmentList: vi.fn(),
}))

vi.mock('../context/AuthContext', () => ({
  useAuth: vi.fn(),
}))

const mockUnsub = vi.fn()

function makeEquipment(
  overrides: Partial<import('../lib/types').EquipmentDoc> = {}
): import('../lib/types').EquipmentDoc {
  return {
    id: 'eq-1',
    ownerId: 'owner-1',
    ownerName: 'Test Owner',
    ownerRating: 4.5,
    ownerSince: '2024',
    name: 'John Deere 5075E',
    category: 'Tractors',
    type: 'Utility Tractor',
    brand: 'John Deere',
    model: '5075E',
    year: 2020,
    hp: 75,
    hours: 500,
    fuel: 'Diesel',
    drive: '4WD',
    condition: 'Good',
    description: 'Reliable utility tractor',
    pricePerDay: 850,
    deposit: 2000,
    surgeRate: 1.0,
    province: 'Lusaka',
    district: 'Kafue',
    photos: [],
    gradient: 'linear-gradient(135deg, #122A1C, #2D6B45)',
    available: true,
    rating: 4.5,
    reviewCount: 8,
    createdAt: null as any,
    updatedAt: null as any,
    ...overrides,
  }
}

const renderSearch = () =>
  render(
    <MemoryRouter>
      <Search />
    </MemoryRouter>
  )

beforeEach(() => {
  vi.clearAllMocks()
  vi.mocked(useAuth).mockReturnValue({
    user: { uid: 'u1', name: 'Test User', province: 'Lusaka', role: 'renter' },
  } as any)
  vi.mocked(subscribeEquipmentList).mockImplementation((_filters, cb) => {
    cb([])
    return mockUnsub
  })
})

describe('Search — layout', () => {
  it('renders the search input', () => {
    renderSearch()
    expect(screen.getByPlaceholderText(/Search equipment/i)).toBeInTheDocument()
  })

  it('renders category filter buttons', () => {
    renderSearch()
    expect(screen.getByRole('button', { name: 'All Equipment' })).toBeInTheDocument()
    expect(screen.getByRole('button', { name: 'Tractors' })).toBeInTheDocument()
  })

  it('renders the sort dropdown', () => {
    renderSearch()
    expect(screen.getByRole('combobox')).toBeInTheDocument()
  })

  it('shows user province in location badge', () => {
    renderSearch()
    expect(screen.getByText('Lusaka')).toBeInTheDocument()
  })

  it('shows Sign In link when no user is logged in', () => {
    vi.mocked(useAuth).mockReturnValue({ user: null } as any)
    renderSearch()
    expect(screen.getByText('Sign In')).toBeInTheDocument()
  })
})

describe('Search — loading state', () => {
  it('shows a spinner while equipment is loading', () => {
    vi.mocked(subscribeEquipmentList).mockImplementation(() => mockUnsub)
    renderSearch()
    expect(document.querySelector('.animate-spin')).toBeInTheDocument()
  })
})

describe('Search — results', () => {
  it('shows result count after data loads', () => {
    vi.mocked(subscribeEquipmentList).mockImplementation((_filters, cb) => {
      cb([makeEquipment(), makeEquipment({ id: 'eq-2', name: 'Massey Ferguson 385' })])
      return mockUnsub
    })
    renderSearch()
    expect(screen.getByText(/2 results/i)).toBeInTheDocument()
  })

  it('renders equipment card names', () => {
    vi.mocked(subscribeEquipmentList).mockImplementation((_filters, cb) => {
      cb([makeEquipment()])
      return mockUnsub
    })
    renderSearch()
    expect(screen.getByText('John Deere 5075E')).toBeInTheDocument()
  })

  it('shows price in ZMW on each card', () => {
    vi.mocked(subscribeEquipmentList).mockImplementation((_filters, cb) => {
      cb([makeEquipment({ pricePerDay: 850 })])
      return mockUnsub
    })
    renderSearch()
    expect(screen.getByText(/K850/)).toBeInTheDocument()
  })

  it('shows 0 results when search term matches nothing', () => {
    vi.mocked(subscribeEquipmentList).mockImplementation((_filters, cb) => {
      cb([
        makeEquipment({ name: 'John Deere 5075E', type: 'Utility Tractor', brand: 'John Deere' }),
      ])
      return mockUnsub
    })
    renderSearch()
    fireEvent.change(screen.getByPlaceholderText(/Search equipment/i), {
      target: { value: 'zzz-no-match' },
    })
    expect(screen.getByText(/0 results/i)).toBeInTheDocument()
  })
})

describe('Search — empty state', () => {
  it('shows no equipment found message when results are empty', () => {
    renderSearch()
    expect(screen.getByText('No equipment found')).toBeInTheDocument()
  })

  it('shows List Your Equipment button for owner role', () => {
    vi.mocked(useAuth).mockReturnValue({
      user: { uid: 'u1', name: 'Owner', province: 'Lusaka', role: 'owner' },
    } as any)
    renderSearch()
    expect(screen.getByRole('button', { name: 'List Your Equipment' })).toBeInTheDocument()
  })

  it('does not show List Your Equipment button for renter role', () => {
    renderSearch()
    expect(screen.queryByRole('button', { name: 'List Your Equipment' })).not.toBeInTheDocument()
  })
})

describe('Search — category filter', () => {
  it('highlights the selected category', () => {
    renderSearch()
    const tractorsBtn = screen.getByRole('button', { name: 'Tractors' })
    fireEvent.click(tractorsBtn)
    expect(tractorsBtn).toHaveClass('bg-agri-green')
  })

  it('filters out equipment from other categories', () => {
    vi.mocked(subscribeEquipmentList).mockImplementation((_filters, cb) => {
      cb([
        makeEquipment({ id: 'eq-1', name: 'Big Tractor', category: 'Tractors' }),
        makeEquipment({ id: 'eq-2', name: 'Big Harvester', category: 'Combine Harvesters' }),
      ])
      return mockUnsub
    })
    renderSearch()
    fireEvent.click(screen.getByRole('button', { name: 'Tractors' }))
    expect(screen.getByText('Big Tractor')).toBeInTheDocument()
    expect(screen.queryByText('Big Harvester')).not.toBeInTheDocument()
  })
})

describe('Search — text search', () => {
  it('filters by equipment name', () => {
    vi.mocked(subscribeEquipmentList).mockImplementation((_filters, cb) => {
      cb([
        makeEquipment({
          id: 'eq-1',
          name: 'John Deere 5075E',
          brand: 'John Deere',
          type: 'Utility Tractor',
        }),
        makeEquipment({
          id: 'eq-2',
          name: 'Massey Ferguson 385',
          brand: 'Massey Ferguson',
          type: 'Row Crop Tractor',
        }),
      ])
      return mockUnsub
    })
    renderSearch()
    fireEvent.change(screen.getByPlaceholderText(/Search equipment/i), {
      target: { value: 'Massey' },
    })
    expect(screen.queryByText('John Deere 5075E')).not.toBeInTheDocument()
    expect(screen.getByText('Massey Ferguson 385')).toBeInTheDocument()
  })

  it('unsubscribes on unmount', () => {
    const { unmount } = renderSearch()
    unmount()
    expect(mockUnsub).toHaveBeenCalled()
  })
})
