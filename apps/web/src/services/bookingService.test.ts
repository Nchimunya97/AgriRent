/* eslint-disable @typescript-eslint/no-explicit-any */
import { describe, it, expect, vi, beforeEach } from 'vitest'
import { doc, addDoc, updateDoc, where, onSnapshot } from 'firebase/firestore'
import {
  createBooking,
  updateBookingStatus,
  subscribeRenterBookings,
  subscribeOwnerBookings,
} from './bookingService'

vi.mock('../lib/firebase', () => ({ db: {} }))

vi.mock('firebase/firestore', () => ({
  collection: vi.fn(() => 'col-ref'),
  doc: vi.fn(() => 'doc-ref'),
  addDoc: vi.fn(),
  updateDoc: vi.fn(),
  query: vi.fn(() => 'query-ref'),
  where: vi.fn(() => 'where-clause'),
  orderBy: vi.fn(() => 'orderBy-clause'),
  onSnapshot: vi.fn(),
  serverTimestamp: vi.fn(() => '__ts__'),
}))

const mockUnsub = vi.fn()

beforeEach(() => {
  vi.clearAllMocks()
})

describe('createBooking', () => {
  it('calls addDoc with booking data and both timestamps, returns new id', async () => {
    vi.mocked(addDoc).mockResolvedValue({ id: 'bk-001' } as any)
    const data = {
      renterId: 'u1',
      ownerId: 'u2',
      equipmentId: 'eq-1',
      equipmentName: 'Tractor',
      startDate: '2026-07-01',
      endDate: '2026-07-03',
      totalCost: 2400,
      status: 'pending',
    } as any
    const id = await createBooking(data)
    expect(vi.mocked(addDoc)).toHaveBeenCalledWith('col-ref', {
      ...data,
      createdAt: '__ts__',
      updatedAt: '__ts__',
    })
    expect(id).toBe('bk-001')
  })
})

describe('updateBookingStatus', () => {
  it('calls updateDoc with the new status and updatedAt', async () => {
    vi.mocked(updateDoc).mockResolvedValue(undefined)
    await updateBookingStatus('bk-001', 'confirmed')
    expect(vi.mocked(doc)).toHaveBeenCalledWith({}, 'bookings', 'bk-001')
    expect(vi.mocked(updateDoc)).toHaveBeenCalledWith('doc-ref', {
      status: 'confirmed',
      updatedAt: '__ts__',
    })
  })

  it('can set status to cancelled', async () => {
    vi.mocked(updateDoc).mockResolvedValue(undefined)
    await updateBookingStatus('bk-002', 'cancelled')
    const [[, callData]] = vi.mocked(updateDoc).mock.calls as any
    expect(callData.status).toBe('cancelled')
  })
})

describe('subscribeRenterBookings', () => {
  it('maps Firestore docs and passes them to the callback', () => {
    vi.mocked(onSnapshot).mockImplementation((_q: unknown, successCb: any) => {
      successCb({
        docs: [
          { id: 'bk-1', data: () => ({ renterId: 'u1', status: 'confirmed', totalCost: 1200 }) },
        ],
      })
      return mockUnsub
    })
    const cb = vi.fn()
    subscribeRenterBookings('u1', cb)
    expect(cb).toHaveBeenCalledWith([
      { id: 'bk-1', renterId: 'u1', status: 'confirmed', totalCost: 1200 },
    ])
  })

  it('filters by renterId', () => {
    vi.mocked(onSnapshot).mockImplementation((_q: unknown, successCb: any) => {
      successCb({ docs: [] })
      return mockUnsub
    })
    subscribeRenterBookings('renter-42', vi.fn())
    expect(vi.mocked(where)).toHaveBeenCalledWith('renterId', '==', 'renter-42')
  })

  it('calls callback with empty array on Firestore error', () => {
    vi.mocked(onSnapshot).mockImplementation((_q: unknown, _successCb: any, errorCb: any) => {
      errorCb(new Error('Missing index'))
      return mockUnsub
    })
    const cb = vi.fn()
    subscribeRenterBookings('u1', cb)
    expect(cb).toHaveBeenCalledWith([])
  })

  it('returns the unsubscribe function', () => {
    vi.mocked(onSnapshot).mockImplementation((_q: unknown, successCb: any) => {
      successCb({ docs: [] })
      return mockUnsub
    })
    const unsub = subscribeRenterBookings('u1', vi.fn())
    expect(unsub).toBe(mockUnsub)
  })
})

describe('subscribeOwnerBookings', () => {
  it('filters by ownerId', () => {
    vi.mocked(onSnapshot).mockImplementation((_q: unknown, successCb: any) => {
      successCb({ docs: [] })
      return mockUnsub
    })
    subscribeOwnerBookings('owner-7', vi.fn())
    expect(vi.mocked(where)).toHaveBeenCalledWith('ownerId', '==', 'owner-7')
  })

  it('calls callback with empty array on error', () => {
    vi.mocked(onSnapshot).mockImplementation((_q: unknown, _successCb: any, errorCb: any) => {
      errorCb(new Error('permission-denied'))
      return mockUnsub
    })
    const cb = vi.fn()
    subscribeOwnerBookings('owner-7', cb)
    expect(cb).toHaveBeenCalledWith([])
  })
})
