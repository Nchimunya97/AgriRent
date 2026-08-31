import {
  collection,
  query,
  where,
  orderBy,
  onSnapshot,
  getCountFromServer,
  getAggregateFromServer,
  sum,
  Unsubscribe,
} from 'firebase/firestore'
import { db } from '../lib/firebase'
import type { UserDoc } from '../lib/types'

export function subscribeUnverifiedUsers(cb: (users: UserDoc[]) => void): Unsubscribe {
  const q = query(
    collection(db, 'users'),
    where('verified', '==', false),
    orderBy('createdAt', 'desc')
  )
  return onSnapshot(
    q,
    snap => cb(snap.docs.map(d => d.data() as UserDoc)),
    () => cb([])
  )
}

export interface AdminStats {
  totalUsers: number
  totalEquipment: number
  pendingVerification: number
  activeBookings: number
  pendingBookings: number
  completedRevenue: number
}

/** Uses Firestore count/sum aggregation queries — each costs a single read regardless of match size, so this is cheap on the free plan. */
export async function getAdminStats(): Promise<AdminStats> {
  const usersCol = collection(db, 'users')
  const equipmentCol = collection(db, 'equipment')
  const bookingsCol = collection(db, 'bookings')

  const [totalUsers, totalEquipment, pendingVerification, activeBookings, pendingBookings, revenue] =
    await Promise.all([
      getCountFromServer(usersCol),
      getCountFromServer(equipmentCol),
      getCountFromServer(query(usersCol, where('verified', '==', false))),
      getCountFromServer(query(bookingsCol, where('status', 'in', ['confirmed', 'active']))),
      getCountFromServer(query(bookingsCol, where('status', '==', 'pending'))),
      getAggregateFromServer(query(bookingsCol, where('status', '==', 'completed')), {
        total: sum('totalAmount'),
      }),
    ])

  return {
    totalUsers: totalUsers.data().count,
    totalEquipment: totalEquipment.data().count,
    pendingVerification: pendingVerification.data().count,
    activeBookings: activeBookings.data().count,
    pendingBookings: pendingBookings.data().count,
    completedRevenue: revenue.data().total ?? 0,
  }
}
