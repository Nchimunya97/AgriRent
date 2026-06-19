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
} from 'firebase/firestore'
import { db } from '../lib/firebase'
import type { BookingDoc } from '../lib/types'

const COL = 'bookings'

export function subscribeRenterBookings(
  renterId: string,
  cb: (items: BookingDoc[]) => void
): Unsubscribe {
  const q = query(
    collection(db, COL),
    where('renterId', '==', renterId),
    orderBy('createdAt', 'desc')
  )
  return onSnapshot(
    q,
    snap => {
      cb(snap.docs.map(d => ({ id: d.id, ...d.data() }) as BookingDoc))
    },
    () => {
      cb([])
    }
  )
}

export function subscribeOwnerBookings(
  ownerId: string,
  cb: (items: BookingDoc[]) => void
): Unsubscribe {
  const q = query(
    collection(db, COL),
    where('ownerId', '==', ownerId),
    orderBy('createdAt', 'desc')
  )
  return onSnapshot(
    q,
    snap => {
      cb(snap.docs.map(d => ({ id: d.id, ...d.data() }) as BookingDoc))
    },
    () => {
      cb([])
    }
  )
}

export async function createBooking(
  data: Omit<BookingDoc, 'id' | 'createdAt' | 'updatedAt'>
): Promise<string> {
  const ref = await addDoc(collection(db, COL), {
    ...data,
    createdAt: serverTimestamp(),
    updatedAt: serverTimestamp(),
  })
  return ref.id
}

export async function updateBookingStatus(id: string, status: BookingDoc['status']): Promise<void> {
  await updateDoc(doc(db, COL, id), { status, updatedAt: serverTimestamp() })
}
