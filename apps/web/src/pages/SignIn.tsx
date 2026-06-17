import { useState, useRef } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { type ConfirmationResult } from 'firebase/auth'
import { useAuth } from '../context/AuthContext'

type Tab = 'otp' | 'email'

export function SignIn() {
  const navigate = useNavigate()
  const { signInWithGoogle, sendOtp, verifyOtp } = useAuth()

  const [tab, setTab] = useState<Tab>('otp')
  const [phone, setPhone] = useState('')
  const [otpSent, setOtpSent] = useState(false)
  const [otp, setOtp] = useState(['', '', '', '', '', ''])
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')
  const confirmationRef = useRef<ConfirmationResult | null>(null)
  const otpRefs = useRef<(HTMLInputElement | null)[]>([])

  async function handleSendOtp() {
    if (!phone || phone.length < 10) {
      setError('Enter a valid 10-digit phone number')
      return
    }
    setLoading(true)
    setError('')
    try {
      confirmationRef.current = await sendOtp(`+91${phone}`)
      setOtpSent(true)
    } catch {
      setError('Failed to send OTP. Please try again.')
    } finally {
      setLoading(false)
    }
  }

  async function handleVerifyOtp() {
    const code = otp.join('')
    if (code.length !== 6) {
      setError('Enter the 6-digit OTP')
      return
    }
    if (!confirmationRef.current) return
    setLoading(true)
    setError('')
    try {
      await verifyOtp(confirmationRef.current, code)
      navigate('/search')
    } catch {
      setError('Invalid OTP. Please try again.')
    } finally {
      setLoading(false)
    }
  }

  function handleOtpInput(i: number, val: string) {
    if (!/^\d?$/.test(val)) return
    const next = [...otp]
    next[i] = val
    setOtp(next)
    if (val && i < 5) otpRefs.current[i + 1]?.focus()
  }

  function handleOtpKeyDown(i: number, e: React.KeyboardEvent) {
    if (e.key === 'Backspace' && !otp[i] && i > 0) otpRefs.current[i - 1]?.focus()
  }

  async function handleGoogle() {
    setLoading(true)
    setError('')
    try {
      await signInWithGoogle()
      navigate('/search')
    } catch {
      setError('Google sign-in failed. Please try again.')
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="min-h-screen flex">
      {/* Left panel */}
      <div
        className="hidden md:flex flex-col justify-between w-[420px] shrink-0 p-10"
        style={{ background: 'linear-gradient(160deg, #0F2418 0%, #1A3328 100%)' }}
      >
        <div>
          <Link to="/" className="flex items-center gap-2 no-underline">
            <div className="w-8 h-8 rounded-lg bg-agri-green flex items-center justify-center">
              <span className="text-white font-sora font-bold text-sm">AR</span>
            </div>
            <span className="font-sora font-bold text-white text-lg">AgriRent</span>
          </Link>
          <h2 className="font-sora font-bold text-white text-[26px] mt-12 mb-8 leading-snug">
            India's largest farm
            <br />
            equipment marketplace
          </h2>
          <div className="space-y-5">
            {[
              'Verified equipment owners across 200+ districts',
              'Secure escrow payments — pay only after pickup',
              'GPS tracking for every active rental',
            ].map(text => (
              <div key={text} className="flex items-start gap-3">
                <div className="w-5 h-5 rounded-full bg-agri-success/20 border border-agri-success/40 flex items-center justify-center shrink-0 mt-0.5">
                  <svg width="10" height="10" viewBox="0 0 10 10" fill="none">
                    <path
                      d="M2 5l2 2 4-4"
                      stroke="#22A55D"
                      strokeWidth="1.5"
                      strokeLinecap="round"
                      strokeLinejoin="round"
                    />
                  </svg>
                </div>
                <span className="text-white/70 text-[14px] leading-snug">{text}</span>
              </div>
            ))}
          </div>
        </div>
        <p className="text-white/30 text-[12px]">© 2026 AgriRent</p>
      </div>

      {/* Right panel */}
      <div className="flex-1 flex items-center justify-center bg-agri-canvas p-8">
        <div className="w-full max-w-[400px]">
          <h1 className="font-sora font-bold text-[26px] text-agri-text-primary mb-1">
            Welcome back
          </h1>
          <p className="text-agri-text-secondary text-[14px] mb-7">
            Sign in to your AgriRent account
          </p>

          {/* Tab toggle */}
          <div className="flex bg-white border border-agri-card-border rounded-xl p-1 mb-6">
            {(['otp', 'email'] as Tab[]).map(t => (
              <button
                key={t}
                onClick={() => {
                  setTab(t)
                  setError('')
                  setOtpSent(false)
                }}
                className={`flex-1 py-2 text-[13px] font-semibold rounded-[10px] transition-all ${
                  tab === t
                    ? 'bg-agri-green text-white shadow-sm'
                    : 'text-agri-text-secondary hover:text-agri-text-primary'
                }`}
              >
                {t === 'otp' ? 'Mobile OTP' : 'Email & Password'}
              </button>
            ))}
          </div>

          {error && (
            <div className="bg-red-50 border border-red-200 text-red-700 text-[13px] px-4 py-2.5 rounded-xl mb-4">
              {error}
            </div>
          )}

          {tab === 'otp' && !otpSent && (
            <div className="space-y-4">
              <div>
                <label className="text-[12px] font-semibold text-agri-text-secondary uppercase tracking-wide mb-1.5 block">
                  Mobile Number
                </label>
                <div className="flex border border-agri-muted-border rounded-xl overflow-hidden focus-within:border-agri-green transition-colors">
                  <span className="px-3.5 py-[11px] bg-agri-canvas text-agri-text-secondary text-[14px] font-medium border-r border-agri-muted-border">
                    +91
                  </span>
                  <input
                    type="tel"
                    value={phone}
                    onChange={e => setPhone(e.target.value.replace(/\D/g, '').slice(0, 10))}
                    placeholder="Enter 10-digit number"
                    className="flex-1 px-3.5 py-[11px] bg-white text-[14px] text-agri-text-primary placeholder-agri-text-muted outline-none"
                  />
                </div>
              </div>
              <button
                onClick={handleSendOtp}
                disabled={loading}
                className="w-full bg-agri-green hover:bg-[#245234] disabled:opacity-60 text-white font-semibold py-3 rounded-xl transition-colors"
              >
                {loading ? 'Sending…' : 'Send OTP'}
              </button>
            </div>
          )}

          {tab === 'otp' && otpSent && (
            <div className="space-y-4">
              <div>
                <p className="text-[13px] text-agri-text-secondary mb-4">
                  OTP sent to +91 {phone}.{' '}
                  <button
                    onClick={() => setOtpSent(false)}
                    className="text-agri-green font-medium hover:underline"
                  >
                    ← Re-enter number
                  </button>
                </p>
                <label className="text-[12px] font-semibold text-agri-text-secondary uppercase tracking-wide mb-2 block">
                  Enter 6-digit OTP
                </label>
                <div className="flex gap-2.5">
                  {otp.map((digit, i) => (
                    <input
                      key={i}
                      ref={el => {
                        otpRefs.current[i] = el
                      }}
                      type="text"
                      inputMode="numeric"
                      maxLength={1}
                      value={digit}
                      onChange={e => handleOtpInput(i, e.target.value)}
                      onKeyDown={e => handleOtpKeyDown(i, e)}
                      className="w-11 h-12 text-center text-[18px] font-bold border border-agri-muted-border rounded-xl bg-white text-agri-text-primary focus:border-agri-green focus:outline-none transition-colors"
                    />
                  ))}
                </div>
              </div>
              <button
                onClick={handleVerifyOtp}
                disabled={loading}
                className="w-full bg-agri-green hover:bg-[#245234] disabled:opacity-60 text-white font-semibold py-3 rounded-xl transition-colors"
              >
                {loading ? 'Verifying…' : 'Verify & Sign In'}
              </button>
            </div>
          )}

          {tab === 'email' && (
            <div className="space-y-4">
              <div>
                <label className="text-[12px] font-semibold text-agri-text-secondary uppercase tracking-wide mb-1.5 block">
                  Email
                </label>
                <input
                  type="email"
                  value={email}
                  onChange={e => setEmail(e.target.value)}
                  placeholder="you@example.com"
                  className="w-full px-3.5 py-[11px] border border-agri-muted-border rounded-xl bg-white text-[14px] text-agri-text-primary placeholder-agri-text-muted focus:border-agri-green focus:outline-none transition-colors"
                />
              </div>
              <div>
                <div className="flex justify-between items-center mb-1.5">
                  <label className="text-[12px] font-semibold text-agri-text-secondary uppercase tracking-wide">
                    Password
                  </label>
                  <a href="#" className="text-[12px] text-agri-green hover:underline no-underline">
                    Forgot password?
                  </a>
                </div>
                <input
                  type="password"
                  value={password}
                  onChange={e => setPassword(e.target.value)}
                  placeholder="Your password"
                  className="w-full px-3.5 py-[11px] border border-agri-muted-border rounded-xl bg-white text-[14px] text-agri-text-primary placeholder-agri-text-muted focus:border-agri-green focus:outline-none transition-colors"
                />
              </div>
              <button
                disabled={loading}
                className="w-full bg-agri-green hover:bg-[#245234] disabled:opacity-60 text-white font-semibold py-3 rounded-xl transition-colors"
              >
                {loading ? 'Signing in…' : 'Sign In'}
              </button>
            </div>
          )}

          {/* Divider */}
          <div className="flex items-center gap-3 my-5">
            <div className="flex-1 h-px bg-agri-card-border" />
            <span className="text-[12px] text-agri-text-muted">or</span>
            <div className="flex-1 h-px bg-agri-card-border" />
          </div>

          {/* Google SSO */}
          <button
            onClick={handleGoogle}
            disabled={loading}
            className="w-full flex items-center justify-center gap-3 bg-white border border-agri-card-border hover:border-agri-muted-border text-agri-text-primary text-[14px] font-semibold py-3 rounded-xl transition-colors"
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
            Continue with Google
          </button>

          <p className="text-center text-[13px] text-agri-text-secondary mt-6">
            New to AgriRent?{' '}
            <Link
              to="/onboarding"
              className="text-agri-green font-semibold no-underline hover:underline"
            >
              Create an account
            </Link>
          </p>
        </div>
      </div>
    </div>
  )
}
