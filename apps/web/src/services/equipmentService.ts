import {
  collection,
  doc,
  getDoc,
  addDoc,
  setDoc,
  updateDoc,
  deleteDoc,
  query,
  where,
  orderBy,
  onSnapshot,
  serverTimestamp,
  Unsubscribe,
} from 'firebase/firestore'
import { ref, uploadBytes, getDownloadURL } from 'firebase/storage'
import { db, storage } from '../lib/firebase'
import type { EquipmentDoc } from '../lib/types'

const COL = 'equipment'

/** Pre-generates a Firestore doc id so photos can be uploaded to `equipment/{id}/...` before the doc exists. */
export function newEquipmentId(): string {
  return doc(collection(db, COL)).id
}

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
  const docRef = await addDoc(collection(db, COL), {
    ...data,
    createdAt: serverTimestamp(),
    updatedAt: serverTimestamp(),
  })
  return docRef.id
}

/** Creates the equipment doc at a pre-generated id (see newEquipmentId). */
export async function addEquipmentWithId(
  id: string,
  data: Omit<EquipmentDoc, 'id' | 'createdAt' | 'updatedAt'>
): Promise<void> {
  await setDoc(doc(db, COL, id), {
    ...data,
    createdAt: serverTimestamp(),
    updatedAt: serverTimestamp(),
  })
}

export async function uploadEquipmentPhoto(
  equipmentId: string,
  index: number,
  file: File
): Promise<string> {
  const storageRef = ref(storage, `equipment/${equipmentId}/${index}.jpg`)
  const snapshot = await uploadBytes(storageRef, file)
  return getDownloadURL(snapshot.ref)
}

export async function uploadEquipmentDocument(
  equipmentId: string,
  key: string,
  file: File
): Promise<string> {
  const ext = file.type === 'application/pdf' ? 'pdf' : 'jpg'
  const storageRef = ref(storage, `equipment/${equipmentId}/docs/${key}.${ext}`)
  const snapshot = await uploadBytes(storageRef, file)
  return getDownloadURL(snapshot.ref)
}

export async function updateEquipment(id: string, data: Partial<EquipmentDoc>): Promise<void> {
  await updateDoc(doc(db, COL, id), { ...data, updatedAt: serverTimestamp() })
}

export async function deleteEquipment(id: string): Promise<void> {
  await deleteDoc(doc(db, COL, id))
}
