/* eslint-disable @typescript-eslint/no-explicit-any */
import { describe, it, expect, vi, beforeEach } from 'vitest'
import { addDoc, updateDoc, setDoc, where, onSnapshot } from 'firebase/firestore'
import {
  sendMessage,
  getOrCreateConversation,
  markConversationRead,
  subscribeConversations,
  subscribeMessages,
} from './messageService'

vi.mock('../lib/firebase', () => ({ db: {} }))

vi.mock('firebase/firestore', () => ({
  collection: vi.fn(() => 'col-ref'),
  doc: vi.fn(() => 'doc-ref'),
  addDoc: vi.fn(),
  updateDoc: vi.fn(),
  setDoc: vi.fn(),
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

describe('sendMessage', () => {
  it('creates a message doc in the messages subcollection', async () => {
    vi.mocked(addDoc).mockResolvedValue({ id: 'msg-1' } as any)
    vi.mocked(updateDoc).mockResolvedValue(undefined)
    await sendMessage('conv-1', 'u1', 'Blessings', 'Hello!')
    expect(vi.mocked(addDoc)).toHaveBeenCalledWith('col-ref', {
      conversationId: 'conv-1',
      senderId: 'u1',
      senderName: 'Blessings',
      text: 'Hello!',
      read: false,
      createdAt: '__ts__',
    })
  })

  it('updates the conversation with lastMessage and resets sender unread count', async () => {
    vi.mocked(addDoc).mockResolvedValue({ id: 'msg-1' } as any)
    vi.mocked(updateDoc).mockResolvedValue(undefined)
    await sendMessage('conv-1', 'u1', 'Blessings', 'Hello!')
    expect(vi.mocked(updateDoc)).toHaveBeenCalledWith('doc-ref', {
      lastMessage: 'Hello!',
      lastMessageAt: '__ts__',
      'unreadCount.u1': 0,
    })
  })
})

describe('getOrCreateConversation', () => {
  it('returns uids joined in sorted order as the conversation id', async () => {
    vi.mocked(setDoc).mockResolvedValue(undefined)
    const id = await getOrCreateConversation(
      { uid: 'zzz-user', name: 'Chanda' },
      { uid: 'aaa-user', name: 'Grace' }
    )
    expect(id).toBe('aaa-user_zzz-user')
  })

  it('calls setDoc with both participants and their names', async () => {
    vi.mocked(setDoc).mockResolvedValue(undefined)
    await getOrCreateConversation({ uid: 'u1', name: 'Blessings' }, { uid: 'u2', name: 'Grace' })
    const [[, callData]] = vi.mocked(setDoc).mock.calls as any
    expect(callData.participants).toEqual(['u1', 'u2'])
    expect(callData.participantNames).toEqual({ u1: 'Blessings', u2: 'Grace' })
  })

  it('uses merge: true to preserve existing conversation data', async () => {
    vi.mocked(setDoc).mockResolvedValue(undefined)
    await getOrCreateConversation({ uid: 'u1', name: 'A' }, { uid: 'u2', name: 'B' })
    const [[, , options]] = vi.mocked(setDoc).mock.calls as any
    expect(options).toEqual({ merge: true })
  })

  it('initialises unreadCount to zero for both participants', async () => {
    vi.mocked(setDoc).mockResolvedValue(undefined)
    await getOrCreateConversation({ uid: 'u1', name: 'A' }, { uid: 'u2', name: 'B' })
    const [[, callData]] = vi.mocked(setDoc).mock.calls as any
    expect(callData.unreadCount).toEqual({ u1: 0, u2: 0 })
  })
})

describe('markConversationRead', () => {
  it('sets the sender unread count to zero', async () => {
    vi.mocked(updateDoc).mockResolvedValue(undefined)
    await markConversationRead('conv-1', 'u1')
    expect(vi.mocked(updateDoc)).toHaveBeenCalledWith('doc-ref', { 'unreadCount.u1': 0 })
  })
})

describe('subscribeConversations', () => {
  it('maps docs and passes them to the callback', () => {
    vi.mocked(onSnapshot).mockImplementation((_q: unknown, successCb: any) => {
      successCb({
        docs: [{ id: 'conv-1', data: () => ({ lastMessage: 'Hi', participants: ['u1', 'u2'] }) }],
      })
      return mockUnsub
    })
    const cb = vi.fn()
    subscribeConversations('u1', cb)
    expect(cb).toHaveBeenCalledWith([
      { id: 'conv-1', lastMessage: 'Hi', participants: ['u1', 'u2'] },
    ])
  })

  it('filters by participants array-contains', () => {
    vi.mocked(onSnapshot).mockImplementation((_q: unknown, successCb: any) => {
      successCb({ docs: [] })
      return mockUnsub
    })
    subscribeConversations('u42', vi.fn())
    expect(vi.mocked(where)).toHaveBeenCalledWith('participants', 'array-contains', 'u42')
  })

  it('calls callback with empty array on Firestore error', () => {
    vi.mocked(onSnapshot).mockImplementation((_q: unknown, _successCb: any, errorCb: any) => {
      errorCb(new Error('Missing index'))
      return mockUnsub
    })
    const cb = vi.fn()
    subscribeConversations('u1', cb)
    expect(cb).toHaveBeenCalledWith([])
  })
})

describe('subscribeMessages', () => {
  it('maps message docs and passes them to the callback', () => {
    vi.mocked(onSnapshot).mockImplementation((_q: unknown, successCb: any) => {
      successCb({
        docs: [{ id: 'msg-1', data: () => ({ text: 'Hello', senderId: 'u1', read: false }) }],
      })
      return mockUnsub
    })
    const cb = vi.fn()
    subscribeMessages('conv-1', cb)
    expect(cb).toHaveBeenCalledWith([{ id: 'msg-1', text: 'Hello', senderId: 'u1', read: false }])
  })

  it('calls callback with empty array on error', () => {
    vi.mocked(onSnapshot).mockImplementation((_q: unknown, _successCb: any, errorCb: any) => {
      errorCb(new Error('permission-denied'))
      return mockUnsub
    })
    const cb = vi.fn()
    subscribeMessages('conv-1', cb)
    expect(cb).toHaveBeenCalledWith([])
  })
})
