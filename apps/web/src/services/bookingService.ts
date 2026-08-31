import {
  collection,
  doc,
  addDoc,
  getDoc,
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

/** Marks the equipment as returned. No real payment gateway exists yet, so "paid" here just
 * records that the owner confirms payment was received (e.g. via mobile money) outside the app. */
export async function completeBooking(id: string): Promise<void> {
  await updateDoc(doc(db, COL, id), {
    status: 'completed',
    paymentStatus: 'paid',
    updatedAt: serverTimestamp(),
  })
}

export function subscribeEquipmentBookings(
  equipmentId: string,
  cb: (items: BookingDoc[]) => void
): Unsubscribe {
  const q = query(
    collection(db, COL),
    where('equipmentId', '==', equipmentId),
    where('status', 'in', ['pending', 'confirmed', 'active'])
  )
  return onSnapshot(
    q,
    snap => cb(snap.docs.map(d => ({ id: d.id, ...d.data() }) as BookingDoc)),
    () => cb([])
  )
}

export async function getBooking(id: string): Promise<BookingDoc | null> {
  const snap = await getDoc(doc(db, COL, id))
  if (!snap.exists()) return null
  return { id: snap.id, ...snap.data() } as BookingDoc
}
