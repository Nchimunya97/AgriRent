import { initializeApp, getApps, getApp } from 'firebase/app'
import { getFirestore } from 'firebase/firestore'
import { getStorage } from 'firebase/storage'

const APP_NAME = 'flinki-2-holding'

const firebaseConfig = {
  apiKey: import.meta.env.VITE_HOLDING_FIREBASE_API_KEY,
  authDomain: import.meta.env.VITE_HOLDING_FIREBASE_AUTH_DOMAIN,
  projectId: import.meta.env.VITE_HOLDING_FIREBASE_PROJECT_ID,
  storageBucket: import.meta.env.VITE_HOLDING_FIREBASE_STORAGE_BUCKET,
  messagingSenderId: import.meta.env.VITE_HOLDING_FIREBASE_MESSAGING_SENDER_ID,
  appId: import.meta.env.VITE_HOLDING_FIREBASE_APP_ID,
}

getApps().find(a => a.name === APP_NAME) ?? initializeApp(firebaseConfig, APP_NAME)
const resolvedApp = getApp(APP_NAME)

export const db = getFirestore(resolvedApp)
export const storage = getStorage(resolvedApp)
