/* eslint-disable @typescript-eslint/no-explicit-any */
import { describe, it, expect, vi, beforeEach } from 'vitest'
import { doc, getDoc, setDoc, updateDoc } from 'firebase/firestore'
import { getUser, createUserDoc, updateUserDoc } from './userService'

vi.mock('../lib/firebase', () => ({ db: {} }))

vi.mock('firebase/firestore', () => ({
  doc: vi.fn(() => 'doc-ref'),
  getDoc: vi.fn(),
  setDoc: vi.fn(),
  updateDoc: vi.fn(),
  serverTimestamp: vi.fn(() => '__ts__'),
}))

beforeEach(() => {
  vi.clearAllMocks()
})

describe('getUser', () => {
  it('returns null when user document does not exist', async () => {
    vi.mocked(getDoc).mockResolvedValue({ exists: () => false } as any)
    const result = await getUser('uid-999')
    expect(result).toBeNull()
  })

  it('returns user data when document exists', async () => {
    const userData = { uid: 'uid-1', name: 'Blessings Mwale', role: 'renter', province: 'Eastern' }
    vi.mocked(getDoc).mockResolvedValue({
      exists: () => true,
      data: () => userData,
    } as any)
    const result = await getUser('uid-1')
    expect(result).toEqual(userData)
  })

  it('references the users collection with the provided uid', async () => {
    vi.mocked(getDoc).mockResolvedValue({ exists: () => false } as any)
    await getUser('uid-1')
    expect(vi.mocked(doc)).toHaveBeenCalledWith({}, 'users', 'uid-1')
  })
})

describe('createUserDoc', () => {
  it('calls setDoc with defaults merged with provided data', async () => {
    vi.mocked(setDoc).mockResolvedValue(undefined)
    await createUserDoc('uid-1', { name: 'Blessings', role: 'owner' })
    expect(vi.mocked(setDoc)).toHaveBeenCalledWith(
      'doc-ref',
      {
        uid: 'uid-1',
        role: 'owner',
        province: '',
        district: '',
        verified: false,
        name: 'Blessings',
        createdAt: '__ts__',
        updatedAt: '__ts__',
      },
      { merge: true }
    )
  })

  it('defaults role to renter when not provided', async () => {
    vi.mocked(setDoc).mockResolvedValue(undefined)
    await createUserDoc('uid-2', { name: 'Grace Tembo' })
    const [[, callData]] = vi.mocked(setDoc).mock.calls as any
    expect(callData.role).toBe('renter')
  })

  it('defaults verified to false', async () => {
    vi.mocked(setDoc).mockResolvedValue(undefined)
    await createUserDoc('uid-3', {})
    const [[, callData]] = vi.mocked(setDoc).mock.calls as any
    expect(callData.verified).toBe(false)
  })

  it('uses merge: true so existing fields are preserved', async () => {
    vi.mocked(setDoc).mockResolvedValue(undefined)
    await createUserDoc('uid-1', {})
    const [[, , options]] = vi.mocked(setDoc).mock.calls as any
    expect(options).toEqual({ merge: true })
  })

  it('stores both createdAt and updatedAt server timestamps', async () => {
    vi.mocked(setDoc).mockResolvedValue(undefined)
    await createUserDoc('uid-1', {})
    const [[, callData]] = vi.mocked(setDoc).mock.calls as any
    expect(callData.createdAt).toBe('__ts__')
    expect(callData.updatedAt).toBe('__ts__')
  })
})

describe('updateUserDoc', () => {
  it('calls updateDoc with provided fields and updatedAt', async () => {
    vi.mocked(updateDoc).mockResolvedValue(undefined)
    await updateUserDoc('uid-1', { province: 'Lusaka', district: 'Kafue' })
    expect(vi.mocked(updateDoc)).toHaveBeenCalledWith('doc-ref', {
      province: 'Lusaka',
      district: 'Kafue',
      updatedAt: '__ts__',
    })
  })

  it('references the correct user document', async () => {
    vi.mocked(updateDoc).mockResolvedValue(undefined)
    await updateUserDoc('uid-42', { name: 'Chanda' })
    expect(vi.mocked(doc)).toHaveBeenCalledWith({}, 'users', 'uid-42')
  })
})
