import { createContext, useContext, useEffect, useState, ReactNode } from 'react'
import {
  User,
  onAuthStateChanged,
  signOut,
  GoogleAuthProvider,
  signInWithPopup,
  RecaptchaVerifier,
  signInWithPhoneNumber,
  ConfirmationResult,
} from 'firebase/auth'
import { auth } from '../lib/firebase'
import { createUserDoc, getUser } from '../services/userService'
import type { UserDoc } from '../lib/types'

interface AuthUser {
  uid: string
  name: string | null
  email: string | null
  phone: string | null
  photoURL: string | null
  role?: UserDoc['role']
  province?: string
  district?: string
  verified?: boolean
}

interface AuthContextValue {
  user: AuthUser | null
  firebaseUser: User | null
  loading: boolean
  signInWithGoogle: () => Promise<void>
  sendOtp: (phone: string) => Promise<ConfirmationResult>
  verifyOtp: (confirmation: ConfirmationResult, otp: string) => Promise<void>
  logout: () => Promise<void>
}

const AuthContext = createContext<AuthContextValue | null>(null)

export function AuthProvider({ children }: { children: ReactNode }) {
  const [firebaseUser, setFirebaseUser] = useState<User | null>(null)
  const [userDoc, setUserDoc] = useState<UserDoc | null>(null)
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, async fbUser => {
      setFirebaseUser(fbUser)
      if (fbUser) {
        let doc = await getUser(fbUser.uid)
        if (!doc) {
          await createUserDoc(fbUser.uid, {
            name: fbUser.displayName || '',
            email: fbUser.email,
            phone: fbUser.phoneNumber,
            photoURL: fbUser.photoURL,
          })
          doc = await getUser(fbUser.uid)
        }
        setUserDoc(doc)
      } else {
        setUserDoc(null)
      }
      setLoading(false)
    })
    return unsubscribe
  }, [])

  const user: AuthUser | null = firebaseUser
    ? {
        uid: firebaseUser.uid,
        name: firebaseUser.displayName,
        email: firebaseUser.email,
        phone: firebaseUser.phoneNumber,
        photoURL: firebaseUser.photoURL,
        role: userDoc?.role,
        province: userDoc?.province,
        district: userDoc?.district,
        verified: userDoc?.verified,
      }
    : null

  async function signInWithGoogle() {
    const provider = new GoogleAuthProvider()
    await signInWithPopup(auth, provider)
  }

  async function sendOtp(phone: string): Promise<ConfirmationResult> {
    const recaptcha = new RecaptchaVerifier(auth, 'recaptcha-container', {
      size: 'invisible',
    })
    return signInWithPhoneNumber(auth, phone, recaptcha)
  }

  async function verifyOtp(confirmation: ConfirmationResult, otp: string) {
    await confirmation.confirm(otp)
  }

  async function logout() {
    await signOut(auth)
  }

  return (
    <AuthContext.Provider
      value={{ user, firebaseUser, loading, signInWithGoogle, sendOtp, verifyOtp, logout }}
    >
      {children}
      <div id="recaptcha-container" />
    </AuthContext.Provider>
  )
}

export function useAuth() {
  const ctx = useContext(AuthContext)
  if (!ctx) throw new Error('useAuth must be used within AuthProvider')
  return ctx
}
