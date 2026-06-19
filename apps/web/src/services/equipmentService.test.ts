/* eslint-disable @typescript-eslint/no-explicit-any */
import { describe, it, expect, vi, beforeEach } from 'vitest'
import { doc, addDoc, updateDoc, deleteDoc, getDoc, where, onSnapshot } from 'firebase/firestore'
import {
  addEquipment,
  updateEquipment,
  deleteEquipment,
  getEquipment,
  subscribeEquipmentList,
  subscribeOwnerEquipment,
} from './equipmentService'

vi.mock('../lib/firebase', () => ({ db: {} }))

vi.mock('firebase/firestore', () => ({
  collection: vi.fn(() => 'col-ref'),
  doc: vi.fn(() => 'doc-ref'),
  addDoc: vi.fn(),
  updateDoc: vi.fn(),
  deleteDoc: vi.fn(),
  getDoc: vi.fn(),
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

describe('addEquipment', () => {
  it('calls addDoc with equipment data plus server timestamps', async () => {
    vi.mocked(addDoc).mockResolvedValue({ id: 'eq-001' } as any)
    const data = {
      name: 'John Deere 5075E',
      category: 'Tractors',
      available: true,
      pricePerDay: 850,
    } as any
    const id = await addEquipment(data)
    expect(vi.mocked(addDoc)).toHaveBeenCalledWith('col-ref', {
      ...data,
      createdAt: '__ts__',
      updatedAt: '__ts__',
    })
    expect(id).toBe('eq-001')
  })
})

describe('updateEquipment', () => {
  it('calls updateDoc with partial data and updatedAt', async () => {
    vi.mocked(updateDoc).mockResolvedValue(undefined)
    await updateEquipment('eq-001', { pricePerDay: 950 })
    expect(vi.mocked(updateDoc)).toHaveBeenCalledWith('doc-ref', {
      pricePerDay: 950,
      updatedAt: '__ts__',
    })
  })
})

describe('deleteEquipment', () => {
  it('calls deleteDoc with the correct document reference', async () => {
    vi.mocked(deleteDoc).mockResolvedValue(undefined)
    await deleteEquipment('eq-001')
    expect(vi.mocked(doc)).toHaveBeenCalledWith({}, 'equipment', 'eq-001')
    expect(vi.mocked(deleteDoc)).toHaveBeenCalledWith('doc-ref')
  })
})

describe('getEquipment', () => {
  it('returns null when document does not exist', async () => {
    vi.mocked(getDoc).mockResolvedValue({ exists: () => false } as any)
    const result = await getEquipment('eq-999')
    expect(result).toBeNull()
  })

  it('returns shaped doc with id when document exists', async () => {
    vi.mocked(getDoc).mockResolvedValue({
      exists: () => true,
      id: 'eq-001',
      data: () => ({ name: 'Tractor', pricePerDay: 850, available: true }),
    } as any)
    const result = await getEquipment('eq-001')
    expect(result).toEqual({ id: 'eq-001', name: 'Tractor', pricePerDay: 850, available: true })
  })
})

describe('subscribeEquipmentList', () => {
  it('maps Firestore docs and passes them to the callback', () => {
    vi.mocked(onSnapshot).mockImplementation((_q: unknown, successCb: any) => {
      successCb({
        docs: [
          { id: 'eq-1', data: () => ({ name: 'Tractor A', available: true }) },
          { id: 'eq-2', data: () => ({ name: 'Harvester B', available: true }) },
        ],
      })
      return mockUnsub
    })
    const cb = vi.fn()
    subscribeEquipmentList({ available: true }, cb)
    expect(cb).toHaveBeenCalledWith([
      { id: 'eq-1', name: 'Tractor A', available: true },
      { id: 'eq-2', name: 'Harvester B', available: true },
    ])
  })

  it('calls callback with empty array on Firestore error', () => {
    vi.mocked(onSnapshot).mockImplementation((_q: unknown, _successCb: any, errorCb: any) => {
      errorCb(new Error('Missing index'))
      return mockUnsub
    })
    const cb = vi.fn()
    subscribeEquipmentList({ available: true }, cb)
    expect(cb).toHaveBeenCalledWith([])
  })

  it('applies category filter via where()', () => {
    vi.mocked(onSnapshot).mockImplementation((_q: unknown, successCb: any) => {
      successCb({ docs: [] })
      return mockUnsub
    })
    subscribeEquipmentList({ available: true, category: 'Tractors' }, vi.fn())
    expect(vi.mocked(where)).toHaveBeenCalledWith('category', '==', 'Tractors')
  })

  it('applies province filter via where()', () => {
    vi.mocked(onSnapshot).mockImplementation((_q: unknown, successCb: any) => {
      successCb({ docs: [] })
      return mockUnsub
    })
    subscribeEquipmentList({ available: true, province: 'Lusaka' }, vi.fn())
    expect(vi.mocked(where)).toHaveBeenCalledWith('province', '==', 'Lusaka')
  })

  it('does not apply category filter for "All Equipment"', () => {
    vi.mocked(onSnapshot).mockImplementation((_q: unknown, successCb: any) => {
      successCb({ docs: [] })
      return mockUnsub
    })
    subscribeEquipmentList({ available: true, category: 'All Equipment' }, vi.fn())
    const whereCalls = vi.mocked(where).mock.calls.map(c => c[0])
    expect(whereCalls).not.toContain('category')
  })

  it('returns the unsubscribe function from onSnapshot', () => {
    vi.mocked(onSnapshot).mockImplementation((_q: unknown, successCb: any) => {
      successCb({ docs: [] })
      return mockUnsub
    })
    const unsub = subscribeEquipmentList({}, vi.fn())
    expect(unsub).toBe(mockUnsub)
  })
})

describe('subscribeOwnerEquipment', () => {
  it('filters by ownerId', () => {
    vi.mocked(onSnapshot).mockImplementation((_q: unknown, successCb: any) => {
      successCb({ docs: [] })
      return mockUnsub
    })
    subscribeOwnerEquipment('owner-1', vi.fn())
    expect(vi.mocked(where)).toHaveBeenCalledWith('ownerId', '==', 'owner-1')
  })

  it('calls callback with empty array on error', () => {
    vi.mocked(onSnapshot).mockImplementation((_q: unknown, _successCb: any, errorCb: any) => {
      errorCb(new Error('permission-denied'))
      return mockUnsub
    })
    const cb = vi.fn()
    subscribeOwnerEquipment('owner-1', cb)
    expect(cb).toHaveBeenCalledWith([])
  })
})
