import {
  collection,
  doc,
  query,
  where,
  orderBy,
  getDocs,
  onSnapshot,
  runTransaction,
  serverTimestamp,
  limit,
  Unsubscribe,
} from 'firebase/firestore'
import { db } from '../lib/firebase'
import type { ReviewDoc } from '../lib/types'

const COL = 'reviews'

export function subscribeEquipmentReviews(
  equipmentId: string,
  cb: (items: ReviewDoc[]) => void
): Unsubscribe {
  const q = query(
    collection(db, COL),
    where('equipmentId', '==', equipmentId),
    orderBy('createdAt', 'desc')
  )
  return onSnapshot(
    q,
    snap => cb(snap.docs.map(d => ({ id: d.id, ...d.data() }) as ReviewDoc)),
    () => cb([])
  )
}

export async function getReviewByBooking(bookingId: string): Promise<ReviewDoc | null> {
  const q = query(collection(db, COL), where('bookingId', '==', bookingId), limit(1))
  const snap = await getDocs(q)
  if (snap.empty) return null
  return { id: snap.docs[0].id, ...snap.docs[0].data() } as ReviewDoc
}

export async function submitReview(data: Omit<ReviewDoc, 'id' | 'createdAt'>): Promise<void> {
  const equipmentRef = doc(db, 'equipment', data.equipmentId)
  await runTransaction(db, async tx => {
    const equipSnap = await tx.get(equipmentRef)
    if (!equipSnap.exists()) return
    const { rating = 0, reviewCount = 0 } = equipSnap.data() as {
      rating: number
      reviewCount: number
    }
    const newCount = reviewCount + 1
    const newRating = parseFloat(((rating * reviewCount + data.rating) / newCount).toFixed(2))
    tx.update(equipmentRef, { rating: newRating, reviewCount: newCount })
    const reviewRef = doc(collection(db, COL))
    tx.set(reviewRef, { ...data, createdAt: serverTimestamp() })
  })
}
