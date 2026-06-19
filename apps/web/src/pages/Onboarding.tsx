import { useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { useAuth } from '../context/AuthContext'
import { createUserDoc } from '../services/userService'
import { Spinner } from '../components/Spinner'

type Role = 'renter' | 'owner' | 'both'
type Step = 1 | 2 | 3

const ROLES: { key: Role; label: string; desc: string }[] = [
  { key: 'renter', label: 'Renter', desc: 'Find and rent farm equipment near me' },
  { key: 'owner', label: 'Equipment Owner', desc: 'List my equipment and earn income' },
  { key: 'both', label: 'Both', desc: 'Rent out and also rent from others' },
]

const PROVINCES = [
  'Lusaka',
  'Copperbelt',
  'Eastern',
  'Southern',
  'Central',
  'Northern',
  'Western',
  'Northwestern',
  'Muchinga',
  'Luapula',
]

const inputCls =
  'w-full px-3.5 py-[11px] border border-agri-muted-border rounded-xl bg-white text-[14px] text-agri-text-primary placeholder-agri-text-muted focus:border-agri-green focus:outline-none transition-colors'
const selectCls =
  'w-full px-3.5 py-[11px] border border-agri-muted-border rounded-xl bg-white text-[14px] text-agri-text-primary focus:border-agri-green focus:outline-none transition-colors'

export function Onboarding() {
  const { user, signInWithGoogle } = useAuth()
  const navigate = useNavigate()

  const [step, setStep] = useState<Step>(1)
  const [role, setRole] = useState<Role>('renter')
  const [name, setName] = useState(user?.name ?? '')
  const [phone, setPhone] = useState('')
  const [province, setProvince] = useState('')
  const [district, setDistrict] = useState('')
  const [loading, setLoading] = useState(false)
  const [locating, setLocating] = useState(false)
  const [error, setError] = useState('')

  async function detectLocation() {
    if (!navigator.geolocation) return
    setLocating(true)
    navigator.geolocation.getCurrentPosition(
      async pos => {
        try {
          const { latitude, longitude } = pos.coords
          const res = await fetch(
            `https://nominatim.openstreetmap.org/reverse?lat=${latitude}&lon=${longitude}&format=json`
          )
          const data = await res.json()
          const addr = data.address ?? {}
          const detected = addr.state_district || addr.county || addr.state || ''
          const matched = PROVINCES.find(p => detected.toLowerCase().includes(p.toLowerCase()))
          if (matched) setProvince(matched)
          if (addr.city || addr.town || addr.village) {
            setDistrict(addr.city || addr.town || addr.village)
          }
        } catch {
          // silent — user can select manually
        } finally {
          setLocating(false)
        }
      },
      () => setLocating(false),
      { timeout: 8000 }
    )
  }

  async function handleGoogleSignIn() {
    setLoading(true)
    setError('')
    try {
      await signInWithGoogle()
      setStep(3)
    } catch {
      setError('Sign-in failed. Please try again.')
    } finally {
      setLoading(false)
    }
  }

  async function handleFinish() {
    if (!province) {
      setError('Please select your province')
      return
    }
    if (!user) {
      setError('Please sign in first')
      return
    }
    setLoading(true)
    setError('')
    try {
      await createUserDoc(user.uid, {
        uid: user.uid,
        name: name || user.name || 'User',
        email: user.email,
        phone: phone ? `+260${phone}` : null,
        photoURL: user.photoURL,
        role,
        province,
        district,
        verified: false,
      })
      navigate('/search')
    } catch {
      setError('Failed to save profile. Please try again.')
    } finally {
      setLoading(false)
    }
  }

  const STEPS = ['Choose Role', 'Sign In', 'Your Details']

  return (
    <div className="min-h-screen bg-agri-canvas flex items-center justify-center px-4 py-12 page-enter">
      <div className="w-full max-w-[480px]">
        <div className="flex items-center justify-between mb-8">
          <Link
            to="/"
            className="inline-flex items-center gap-1.5 text-agri-text-muted hover:text-agri-green text-[13px] font-medium no-underline transition-colors"
          >
            <svg
              width="14"
              height="14"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="2.5"
              strokeLinecap="round"
            >
              <path d="M19 12H5M12 19l-7-7 7-7" />
            </svg>
            Back
          </Link>
          <Link
            to="/signin"
            className="text-[13px] text-agri-text-secondary hover:text-agri-green no-underline transition-colors font-medium"
          >
            Already have an account? <span className="text-agri-green font-semibold">Sign in</span>
          </Link>
        </div>
        <Link to="/" className="flex items-center gap-2 no-underline justify-center mb-8">
          <div className="w-8 h-8 rounded-lg bg-agri-green flex items-center justify-center">
            <span className="text-white font-sora font-bold text-sm">AR</span>
          </div>
          <span className="font-sora font-bold text-agri-text-primary text-lg">AgriRent</span>
        </Link>

        <div className="flex items-center justify-center mb-8">
          {STEPS.map((label, i) => {
            const n = (i + 1) as Step
            const done = step > n
            const active = step === n
            return (
              <div key={label} className="flex items-center">
                <div className="flex flex-col items-center gap-1">
                  <div
                    className={`w-8 h-8 rounded-full flex items-center justify-center text-[13px] font-bold transition-colors
                    ${done ? 'bg-agri-green text-white' : active ? 'bg-agri-green text-white' : 'bg-agri-canvas border-2 border-agri-card-border text-agri-text-muted'}`}
                  >
                    {done ? '✓' : n}
                  </div>
                  <span
                    className={`text-[11px] font-medium ${active ? 'text-agri-green' : 'text-agri-text-muted'}`}
                  >
                    {label}
                  </span>
                </div>
                {i < STEPS.length - 1 && (
                  <div
                    className={`w-16 h-0.5 mx-2 mb-5 ${step > n ? 'bg-agri-green' : 'bg-agri-card-border'}`}
                  />
                )}
              </div>
            )
          })}
        </div>

        <div className="bg-white rounded-2xl border border-agri-card-border p-7">
          {error && (
            <div className="bg-red-50 border border-red-200 text-red-700 text-[13px] px-4 py-2.5 rounded-xl mb-5">
              {error}
            </div>
          )}

          {step === 1 && (
            <div>
              <h2 className="font-sora font-bold text-[22px] text-agri-text-primary mb-1">
                How will you use AgriRent?
              </h2>
              <p className="text-agri-text-secondary text-[14px] mb-6">
                Choose your primary role — you can change this later
              </p>
              <div className="space-y-3">
                {ROLES.map(r => (
                  <button
                    key={r.key}
                    onClick={() => setRole(r.key)}
                    className={`w-full flex items-center gap-4 p-4 rounded-xl border-2 transition-all text-left ${role === r.key ? 'border-agri-green bg-agri-soft-green/10' : 'border-agri-card-border hover:border-agri-muted-border'}`}
                  >
                    <div
                      className={`w-5 h-5 rounded-full border-2 flex items-center justify-center shrink-0 ${role === r.key ? 'border-agri-green' : 'border-agri-card-border'}`}
                    >
                      {role === r.key && <div className="w-2.5 h-2.5 rounded-full bg-agri-green" />}
                    </div>
                    <div>
                      <p className="font-semibold text-[14px] text-agri-text-primary">{r.label}</p>
                      <p className="text-[12px] text-agri-text-muted mt-0.5">{r.desc}</p>
                    </div>
                  </button>
                ))}
              </div>
              <button
                onClick={() => setStep(2)}
                className="w-full mt-6 bg-agri-green hover:bg-[#245234] text-white font-semibold py-3 rounded-xl transition-colors"
              >
                Continue →
              </button>
            </div>
          )}

          {step === 2 && (
            <div>
              <h2 className="font-sora font-bold text-[22px] text-agri-text-primary mb-1">
                Create your account
              </h2>
              <p className="text-agri-text-secondary text-[14px] mb-6">
                Sign up to start renting farm equipment across Zambia
              </p>

              {user ? (
                <div className="bg-agri-soft-green/20 border border-agri-green/30 rounded-xl p-4 mb-5">
                  <p className="text-[14px] font-semibold text-agri-text-primary">
                    Signed in as {user.name ?? user.email}
                  </p>
                  <p className="text-[12px] text-agri-text-muted mt-0.5">
                    You can continue to set up your profile
                  </p>
                </div>
              ) : null}

              <button
                onClick={handleGoogleSignIn}
                disabled={loading || !!user}
                className="w-full flex items-center justify-center gap-3 bg-white border border-agri-card-border hover:border-agri-muted-border text-agri-text-primary text-[14px] font-semibold py-3 rounded-xl transition-colors disabled:opacity-60"
              >
                <svg width="18" height="18" viewBox="0 0 18 18">
                  <path
                    fill="#4285F4"
                    d="M17.64 9.2c0-.637-.057-1.251-.164-1.84H9v3.481h4.844a4.14 4.14 0 01-1.796 2.716v2.259h2.908c1.702-1.567 2.684-3.875 2.684-6.615z"
                  />
                  <path
                    fill="#34A853"
                    d="M9 18c2.43 0 4.467-.806 5.956-2.184l-2.908-2.259c-.806.54-1.837.86-3.048.86-2.344 0-4.328-1.584-5.036-3.711H.957v2.332A8.997 8.997 0 009 18z"
                  />
                  <path
                    fill="#FBBC05"
                    d="M3.964 10.71A5.41 5.41 0 013.682 9c0-.593.102-1.17.282-1.71V4.958H.957A8.996 8.996 0 000 9c0 1.452.348 2.827.957 4.042l3.007-2.332z"
                  />
                  <path
                    fill="#EA4335"
                    d="M9 3.58c1.321 0 2.508.454 3.44 1.345l2.582-2.58C13.463.891 11.426 0 9 0A8.997 8.997 0 00.957 4.958L3.964 7.29C4.672 5.163 6.656 3.58 9 3.58z"
                  />
                </svg>
                {loading && <Spinner size="sm" />}
                {loading ? 'Signing in…' : user ? 'Signed in with Google' : 'Continue with Google'}
              </button>

              <div className="flex items-center gap-3 my-4">
                <div className="flex-1 h-px bg-agri-card-border" />
                <span className="text-[12px] text-agri-text-muted">or</span>
                <div className="flex-1 h-px bg-agri-card-border" />
              </div>
              <p className="text-center text-[13px] text-agri-text-secondary mb-5">
                Already have an account?{' '}
                <Link
                  to="/signin"
                  className="text-agri-green font-semibold no-underline hover:underline"
                >
                  Sign in
                </Link>
              </p>

              <div className="flex gap-3">
                <button
                  onClick={() => setStep(1)}
                  className="flex-1 bg-agri-canvas border border-agri-card-border hover:border-agri-muted-border text-agri-text-secondary font-semibold py-3 rounded-xl transition-colors"
                >
                  ← Back
                </button>
                <button
                  onClick={() => {
                    if (user) setStep(3)
                  }}
                  disabled={!user}
                  className="flex-1 bg-agri-green hover:bg-[#245234] disabled:opacity-50 text-white font-semibold py-3 rounded-xl transition-colors"
                >
                  Continue →
                </button>
              </div>
            </div>
          )}

          {step === 3 && (
            <div>
              <h2 className="font-sora font-bold text-[22px] text-agri-text-primary mb-1">
                Your details
              </h2>
              <p className="text-agri-text-secondary text-[14px] mb-6">
                Tell us where you're farming so we can show nearby equipment
              </p>
              <div className="space-y-4">
                <div>
                  <label className="text-[12px] font-semibold text-agri-text-secondary uppercase tracking-wide mb-1.5 block">
                    Full Name
                  </label>
                  <input
                    value={name}
                    onChange={e => setName(e.target.value)}
                    placeholder="Your full name"
                    className={inputCls}
                  />
                </div>
                <div>
                  <label className="text-[12px] font-semibold text-agri-text-secondary uppercase tracking-wide mb-1.5 block">
                    Mobile Number (optional)
                  </label>
                  <div className="flex border border-agri-muted-border rounded-xl overflow-hidden focus-within:border-agri-green transition-colors">
                    <span className="px-3.5 py-[11px] bg-agri-canvas text-agri-text-secondary text-[14px] font-medium border-r border-agri-muted-border">
                      +260
                    </span>
                    <input
                      type="tel"
                      value={phone}
                      onChange={e => setPhone(e.target.value.replace(/\D/g, '').slice(0, 9))}
                      placeholder="9-digit number"
                      className="flex-1 px-3.5 py-[11px] bg-white text-[14px] text-agri-text-primary placeholder-agri-text-muted outline-none"
                    />
                  </div>
                </div>
                <button
                  type="button"
                  onClick={detectLocation}
                  disabled={locating}
                  className="w-full flex items-center justify-center gap-2 border border-agri-green/40 text-agri-green text-[13px] font-semibold py-2.5 rounded-xl hover:bg-agri-soft-green/20 transition-colors disabled:opacity-60"
                >
                  {locating ? (
                    <>
                      <Spinner size="sm" />
                      <span>Detecting location…</span>
                    </>
                  ) : (
                    <>
                      <svg
                        width="14"
                        height="14"
                        viewBox="0 0 24 24"
                        fill="none"
                        stroke="currentColor"
                        strokeWidth="2"
                      >
                        <path d="M21 10c0 7-9 13-9 13s-9-6-9-13a9 9 0 0118 0z" />
                        <circle cx="12" cy="10" r="3" />
                      </svg>
                      <span>Detect my location</span>
                    </>
                  )}
                </button>
                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <label className="text-[12px] font-semibold text-agri-text-secondary uppercase tracking-wide mb-1.5 block">
                      Province *
                    </label>
                    <select
                      value={province}
                      onChange={e => setProvince(e.target.value)}
                      className={selectCls}
                    >
                      <option value="">Select province</option>
                      {PROVINCES.map(p => (
                        <option key={p} value={p}>
                          {p}
                        </option>
                      ))}
                    </select>
                  </div>
                  <div>
                    <label className="text-[12px] font-semibold text-agri-text-secondary uppercase tracking-wide mb-1.5 block">
                      District
                    </label>
                    <input
                      value={district}
                      onChange={e => setDistrict(e.target.value)}
                      placeholder="Your district"
                      className={inputCls}
                    />
                  </div>
                </div>
              </div>
              <div className="flex gap-3 mt-6">
                <button
                  onClick={() => setStep(2)}
                  className="flex-1 bg-agri-canvas border border-agri-card-border hover:border-agri-muted-border text-agri-text-secondary font-semibold py-3 rounded-xl transition-colors"
                >
                  ← Back
                </button>
                <button
                  onClick={handleFinish}
                  disabled={loading || !province}
                  className="flex-1 bg-agri-green hover:bg-[#245234] disabled:opacity-60 text-white font-semibold py-3 rounded-xl transition-colors flex items-center justify-center gap-2"
                >
                  {loading && <Spinner size="sm" light />}
                  {loading ? 'Saving…' : 'Finish Setup'}
                </button>
              </div>
            </div>
          )}
        </div>

        <p className="text-center text-[12px] text-agri-text-muted mt-6">
          By continuing, you agree to AgriRent's{' '}
          <a href="#" className="text-agri-green hover:underline no-underline">
            Terms of Service
          </a>{' '}
          and{' '}
          <a href="#" className="text-agri-green hover:underline no-underline">
            Privacy Policy
          </a>
        </p>
      </div>
    </div>
  )
}
