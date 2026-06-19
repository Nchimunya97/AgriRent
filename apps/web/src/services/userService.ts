import { doc, getDoc, setDoc, updateDoc, serverTimestamp } from 'firebase/firestore'
import { ref, uploadBytes, getDownloadURL } from 'firebase/storage'
import { db, storage } from '../lib/firebase'
import type { UserDoc } from '../lib/types'

const COL = 'users'

export async function getUser(uid: string): Promise<UserDoc | null> {
  const snap = await getDoc(doc(db, COL, uid))
  if (!snap.exists()) return null
  return snap.data() as UserDoc
}

export async function createUserDoc(uid: string, data: Partial<UserDoc>): Promise<void> {
  await setDoc(
    doc(db, COL, uid),
    {
      uid,
      role: 'renter',
      province: '',
      district: '',
      verified: false,
      ...data,
      createdAt: serverTimestamp(),
      updatedAt: serverTimestamp(),
    },
    { merge: true }
  )
}

export async function updateUserDoc(uid: string, data: Partial<UserDoc>): Promise<void> {
  await updateDoc(doc(db, COL, uid), { ...data, updatedAt: serverTimestamp() })
}

export async function uploadProfilePhoto(uid: string, file: File): Promise<string> {
  const ext = file.name.split('.').pop() || 'jpg'
  const storageRef = ref(storage, `users/${uid}/avatar.${ext}`)
  const snapshot = await uploadBytes(storageRef, file)
  return getDownloadURL(snapshot.ref)
}
