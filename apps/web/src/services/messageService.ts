import {
  collection,
  doc,
  addDoc,
  updateDoc,
  query,
  where,
  orderBy,
  onSnapshot,
  serverTimestamp,
  Unsubscribe,
  setDoc,
} from 'firebase/firestore'
import { db } from '../lib/firebase'
import type { ConversationDoc, MessageDoc } from '../lib/types'

export function subscribeConversations(
  userId: string,
  cb: (items: ConversationDoc[]) => void
): Unsubscribe {
  const q = query(
    collection(db, 'conversations'),
    where('participants', 'array-contains', userId),
    orderBy('lastMessageAt', 'desc')
  )
  return onSnapshot(
    q,
    snap => {
      cb(snap.docs.map(d => ({ id: d.id, ...d.data() }) as ConversationDoc))
    },
    () => {
      cb([])
    }
  )
}

export function subscribeMessages(
  conversationId: string,
  cb: (items: MessageDoc[]) => void
): Unsubscribe {
  const q = query(
    collection(db, 'conversations', conversationId, 'messages'),
    orderBy('createdAt', 'asc')
  )
  return onSnapshot(
    q,
    snap => {
      cb(snap.docs.map(d => ({ id: d.id, ...d.data() }) as MessageDoc))
    },
    () => {
      cb([])
    }
  )
}

export async function sendMessage(
  conversationId: string,
  senderId: string,
  senderName: string,
  text: string
): Promise<void> {
  await addDoc(collection(db, 'conversations', conversationId, 'messages'), {
    conversationId,
    senderId,
    senderName,
    text,
    read: false,
    createdAt: serverTimestamp(),
  })
  await updateDoc(doc(db, 'conversations', conversationId), {
    lastMessage: text,
    lastMessageAt: serverTimestamp(),
    [`unreadCount.${senderId}`]: 0,
  })
}

export async function getOrCreateConversation(
  userA: { uid: string; name: string },
  userB: { uid: string; name: string },
  equipmentId?: string,
  equipmentName?: string
): Promise<string> {
  const convId = [userA.uid, userB.uid].sort().join('_')
  await setDoc(
    doc(db, 'conversations', convId),
    {
      participants: [userA.uid, userB.uid],
      participantNames: { [userA.uid]: userA.name, [userB.uid]: userB.name },
      equipmentId: equipmentId || null,
      equipmentName: equipmentName || null,
      lastMessage: '',
      lastMessageAt: serverTimestamp(),
      unreadCount: { [userA.uid]: 0, [userB.uid]: 0 },
    },
    { merge: true }
  )
  return convId
}

export async function markConversationRead(conversationId: string, userId: string): Promise<void> {
  await updateDoc(doc(db, 'conversations', conversationId), {
    [`unreadCount.${userId}`]: 0,
  })
}
