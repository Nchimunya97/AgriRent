/* eslint-disable @typescript-eslint/no-explicit-any */
import { describe, it, expect, vi, beforeEach } from 'vitest'
import { render, screen, fireEvent } from '@testing-library/react'
import { MemoryRouter } from 'react-router-dom'
import { Landing } from './Landing'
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
    rating: 4.9,
    reviewCount: 12,
    createdAt: null as any,
    updatedAt: null as any,
    ...overrides,
  }
}

const renderLanding = () =>
  render(
    <MemoryRouter>
      <Landing />
    </MemoryRouter>
  )

beforeEach(() => {
  vi.clearAllMocks()
  vi.mocked(useAuth).mockReturnValue({ user: null } as any)
  vi.mocked(subscribeEquipmentList).mockImplementation((_filters, cb) => {
    cb([])
    return mockUnsub
  })
})

describe('Landing — hero section', () => {
  it('renders the main headline', () => {
    renderLanding()
    expect(screen.getByText(/Rent Farm Equipment/i)).toBeInTheDocument()
  })

  it('renders the live indicator badge', () => {
    renderLanding()
    expect(screen.getByText(/Connecting Zambian Farmers/i)).toBeInTheDocument()
  })

  it('renders Browse Equipment and List Your Equipment CTAs', () => {
    renderLanding()
    expect(screen.getByRole('button', { name: 'Browse Equipment' })).toBeInTheDocument()
    expect(screen.getByRole('button', { name: 'List Your Equipment' })).toBeInTheDocument()
  })

  it('renders stats: provinces, farmers, equipment count', () => {
    renderLanding()
    expect(screen.getByText('10+')).toBeInTheDocument()
    expect(screen.getByText('500+')).toBeInTheDocument()
    expect(screen.getByText('100+')).toBeInTheDocument()
  })
})

describe('Landing — How It Works tabs', () => {
  it('shows renter steps by default', () => {
    renderLanding()
    expect(screen.getByText('Search & Discover')).toBeInTheDocument()
    expect(screen.getByText('Book & Pay Securely')).toBeInTheDocument()
    expect(screen.getByText('Pick Up & Get Working')).toBeInTheDocument()
  })

  it('switches to owner steps when clicking "I want to List"', () => {
    renderLanding()
    fireEvent.click(screen.getByRole('button', { name: 'I want to List' }))
    expect(screen.getByText('Accept Bookings')).toBeInTheDocument()
    expect(screen.getByText('Get Paid in ZMW')).toBeInTheDocument()
  })

  it('switches back to renter steps when clicking "I want to Rent"', () => {
    renderLanding()
    fireEvent.click(screen.getByRole('button', { name: 'I want to List' }))
    fireEvent.click(screen.getByRole('button', { name: 'I want to Rent' }))
    expect(screen.getByText('Search & Discover')).toBeInTheDocument()
  })

  it('owner tab shows ZMW payment info', () => {
    renderLanding()
    fireEvent.click(screen.getByRole('button', { name: 'I want to List' }))
    expect(screen.getByText(/Airtel Money/i)).toBeInTheDocument()
  })
})

describe('Landing — featured equipment', () => {
  it('shows loading skeletons before data arrives', () => {
    vi.mocked(subscribeEquipmentList).mockImplementation(() => mockUnsub)
    renderLanding()
    const skeletons = document.querySelectorAll('.animate-pulse')
    expect(skeletons.length).toBeGreaterThanOrEqual(1)
  })

  it('shows empty state when no equipment is listed', () => {
    renderLanding()
    expect(screen.getByText(/No equipment listed yet/i)).toBeInTheDocument()
    expect(screen.getByRole('button', { name: /Be the first to list/i })).toBeInTheDocument()
  })

  it('renders equipment cards when listings are available', () => {
    vi.mocked(subscribeEquipmentList).mockImplementation((_filters, cb) => {
      cb([makeEquipment(), makeEquipment({ id: 'eq-2', name: 'Massey Ferguson 385' })])
      return mockUnsub
    })
    renderLanding()
    expect(screen.getByText('John Deere 5075E')).toBeInTheDocument()
    expect(screen.getByText('Massey Ferguson 385')).toBeInTheDocument()
  })

  it('shows price in ZMW on equipment cards', () => {
    vi.mocked(subscribeEquipmentList).mockImplementation((_filters, cb) => {
      cb([makeEquipment({ pricePerDay: 850 })])
      return mockUnsub
    })
    renderLanding()
    expect(screen.getByText(/K850/)).toBeInTheDocument()
  })

  it('unsubscribes from Firestore on unmount', () => {
    const { unmount } = renderLanding()
    unmount()
    expect(mockUnsub).toHaveBeenCalled()
  })
})

describe('Landing — testimonials section', () => {
  it('renders all three testimonial names', () => {
    renderLanding()
    expect(screen.getByText('Blessings Mwale')).toBeInTheDocument()
    expect(screen.getByText('Chanda Phiri')).toBeInTheDocument()
    expect(screen.getByText('Grace Tembo')).toBeInTheDocument()
  })

  it('renders section heading', () => {
    renderLanding()
    expect(screen.getByText('Trusted by Zambian Farmers')).toBeInTheDocument()
  })
})
