import {
  collection,
  doc,
  addDoc,
  updateDoc,
  writeBatch,
  query,
  where,
  orderBy,
  onSnapshot,
  serverTimestamp,
  getDocs,
  Unsubscribe,
} from 'firebase/firestore'
import { db } from '../lib/firebase'
import type { NotificationDoc } from '../lib/types'

const COL = 'notifications'

export function subscribeNotifications(
  userId: string,
  cb: (items: NotificationDoc[]) => void
): Unsubscribe {
  const q = query(collection(db, COL), where('userId', '==', userId), orderBy('createdAt', 'desc'))
  return onSnapshot(
    q,
    snap => cb(snap.docs.map(d => ({ id: d.id, ...d.data() }) as NotificationDoc)),
    () => cb([])
  )
}

export async function createNotification(
  data: Omit<NotificationDoc, 'id' | 'createdAt'>
): Promise<void> {
  await addDoc(collection(db, COL), {
    ...data,
    createdAt: serverTimestamp(),
  })
}

export async function markNotificationRead(id: string): Promise<void> {
  await updateDoc(doc(db, COL, id), { read: true })
}

export async function markAllNotificationsRead(userId: string): Promise<void> {
  const q = query(collection(db, COL), where('userId', '==', userId), where('read', '==', false))
  const snap = await getDocs(q)
  if (snap.empty) return
  const batch = writeBatch(db)
  snap.docs.forEach(d => batch.update(d.ref, { read: true }))
  await batch.commit()
}
