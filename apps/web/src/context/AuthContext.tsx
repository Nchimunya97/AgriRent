import { createContext, useContext, useEffect, useRef, useState, ReactNode } from 'react'
import {
  User,
  onAuthStateChanged,
  signOut,
  GoogleAuthProvider,
  signInWithPopup,
  getAdditionalUserInfo,
  RecaptchaVerifier,
  signInWithPhoneNumber,
  signInWithEmailAndPassword,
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
  bio?: string
  language?: string
  farmSize?: string
}

interface AuthContextValue {
  user: AuthUser | null
  firebaseUser: User | null
  loading: boolean
  signInWithGoogle: () => Promise<{ isNewUser: boolean }>
  signInWithEmail: (email: string, password: string) => Promise<void>
  sendOtp: (phone: string) => Promise<ConfirmationResult>
  verifyOtp: (confirmation: ConfirmationResult, otp: string) => Promise<void>
  logout: () => Promise<void>
  refreshUserDoc: () => Promise<void>
}

const AuthContext = createContext<AuthContextValue | null>(null)

export function AuthProvider({ children }: { children: ReactNode }) {
  const [firebaseUser, setFirebaseUser] = useState<User | null>(null)
  const [userDoc, setUserDoc] = useState<UserDoc | null>(null)
  const [loading, setLoading] = useState(true)
  const recaptchaRef = useRef<RecaptchaVerifier | null>(null)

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
        name: userDoc?.name || firebaseUser.displayName || null,
        email: firebaseUser.email,
        phone: userDoc?.phone || firebaseUser.phoneNumber,
        photoURL: userDoc?.photoURL || firebaseUser.photoURL,
        role: userDoc?.role,
        province: userDoc?.province,
        district: userDoc?.district,
        verified: userDoc?.verified,
        bio: userDoc?.bio,
        language: userDoc?.language,
        farmSize: userDoc?.farmSize,
      }
    : null

  async function refreshUserDoc(): Promise<void> {
    if (!firebaseUser) return
    const d = await getUser(firebaseUser.uid)
    setUserDoc(d)
  }

  async function signInWithGoogle(): Promise<{ isNewUser: boolean }> {
    const provider = new GoogleAuthProvider()
    const result = await signInWithPopup(auth, provider)
    const info = getAdditionalUserInfo(result)
    return { isNewUser: info?.isNewUser ?? false }
  }

  async function signInWithEmail(email: string, password: string): Promise<void> {
    await signInWithEmailAndPassword(auth, email, password)
  }

  async function sendOtp(phone: string): Promise<ConfirmationResult> {
    if (recaptchaRef.current) {
      recaptchaRef.current.clear()
      recaptchaRef.current = null
    }
    const recaptcha = new RecaptchaVerifier(auth, 'recaptcha-container', {
      size: 'invisible',
    })
    recaptchaRef.current = recaptcha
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
      value={{
        user,
        firebaseUser,
        loading,
        signInWithGoogle,
        signInWithEmail,
        sendOtp,
        verifyOtp,
        logout,
        refreshUserDoc,
      }}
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
