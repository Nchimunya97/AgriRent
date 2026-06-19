import {
  collection,
  doc,
  getDoc,
  addDoc,
  updateDoc,
  deleteDoc,
  query,
  where,
  orderBy,
  onSnapshot,
  serverTimestamp,
  Unsubscribe,
} from 'firebase/firestore'
import { db } from '../lib/firebase'
import type { EquipmentDoc } from '../lib/types'

const COL = 'equipment'

export async function getEquipment(id: string): Promise<EquipmentDoc | null> {
  const snap = await getDoc(doc(db, COL, id))
  if (!snap.exists()) return null
  return { id: snap.id, ...snap.data() } as EquipmentDoc
}

export function subscribeEquipmentList(
  filters: { category?: string; province?: string; available?: boolean },
  cb: (items: EquipmentDoc[]) => void
): Unsubscribe {
  let q = query(collection(db, COL), orderBy('createdAt', 'desc'))
  if (filters.available !== false) q = query(q, where('available', '==', true))
  if (filters.category && filters.category !== 'All Equipment')
    q = query(q, where('category', '==', filters.category))
  if (filters.province) q = query(q, where('province', '==', filters.province))

  return onSnapshot(
    q,
    snap => {
      cb(snap.docs.map(d => ({ id: d.id, ...d.data() }) as EquipmentDoc))
    },
    () => {
      cb([])
    }
  )
}

export function subscribeOwnerEquipment(
  ownerId: string,
  cb: (items: EquipmentDoc[]) => void
): Unsubscribe {
  const q = query(
    collection(db, COL),
    where('ownerId', '==', ownerId),
    orderBy('createdAt', 'desc')
  )
  return onSnapshot(
    q,
    snap => {
      cb(snap.docs.map(d => ({ id: d.id, ...d.data() }) as EquipmentDoc))
    },
    () => {
      cb([])
    }
  )
}

export async function addEquipment(
  data: Omit<EquipmentDoc, 'id' | 'createdAt' | 'updatedAt'>
): Promise<string> {
  const ref = await addDoc(collection(db, COL), {
    ...data,
    createdAt: serverTimestamp(),
    updatedAt: serverTimestamp(),
  })
  return ref.id
}

export async function updateEquipment(id: string, data: Partial<EquipmentDoc>): Promise<void> {
  await updateDoc(doc(db, COL, id), { ...data, updatedAt: serverTimestamp() })
}

export async function deleteEquipment(id: string): Promise<void> {
  await deleteDoc(doc(db, COL, id))
}
