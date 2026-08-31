import { useRef, useState } from 'react'
import { motion, useInView } from 'framer-motion'
import { collection, addDoc, serverTimestamp } from 'firebase/firestore'
import { db } from '../../../lib/firebase-holding'
import { trpcStandalone } from '../../../lib/trpc'

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/

export function HoldingCTA() {
  const ref = useRef(null)
  const inView = useInView(ref, { once: true, margin: '-80px' })
  const [email, setEmail] = useState('')
  const [isLoading, setIsLoading] = useState(false)
  const [isSuccess, setIsSuccess] = useState(false)
  const [error, setError] = useState('')

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault()
    setError('')
    if (!email.trim() || !EMAIL_RE.test(email)) {
      setError('Please enter a valid email address.')
      return
    }
    setIsLoading(true)
    try {
      await addDoc(collection(db, 'waitlist'), {
        email: email.trim(),
        createdAt: serverTimestamp(),
        source: 'holding_page',
      })
      setIsSuccess(true)

      // Fire-and-forget email notification via tRPC
      if (import.meta.env.PROD || import.meta.env.VITE_API_URL) {
        trpcStandalone.waitlist.submit.mutate({ email: email.trim() }).catch(() => {})
      }
    } catch (err) {
      const message = err instanceof Error ? err.message : String(err)
      // eslint-disable-next-line no-console
      console.error('[waitlist] Firestore write failed:', message, err)
      setError(`Something went wrong: ${message}`)
    } finally {
      setIsLoading(false)
    }
  }

  return (
    <motion.section
      id="waitlist"
      ref={ref}
      initial={{ opacity: 0, y: 40 }}
      animate={inView ? { opacity: 1, y: 0 } : {}}
      transition={{ duration: 0.6, ease: 'easeOut' }}
      className="bg-[#210366] py-12 md:py-16 px-6 md:px-12"
    >
      <div className="flex flex-col md:flex-row items-center gap-8 md:gap-16 max-w-5xl mx-auto">
        {/* Left — heading + subtext */}
        <div className="flex-1">
          <h2 className="font-display font-black text-4xl md:text-5xl text-white leading-tight">
            Be first into
            <br />
            Flinki 2.0
          </h2>
          <p className="text-white/55 text-sm mt-3 font-display leading-relaxed">
            Join the waitlist for early access when we relaunch.
          </p>
        </div>

        {/* Right — form */}
        <div className="w-full md:flex-[1.4]">
          {isSuccess ? (
            <div className="flex items-center gap-2.5">
              <span
                className="material-symbols-outlined text-[#DF4C27] text-xl leading-none flex-shrink-0"
                style={{ fontVariationSettings: "'FILL' 1" }}
              >
                check_circle
              </span>
              <p className="font-display font-black text-sm text-[#F3F2F3] leading-snug">
                You're on the list.{' '}
                <span className="text-[#DF4C27]">Keep an eye on your inbox!</span>
              </p>
            </div>
          ) : (
            <>
              <form onSubmit={handleSubmit} noValidate className="flex items-center gap-3">
                <input
                  type="email"
                  value={email}
                  onChange={e => setEmail(e.target.value)}
                  placeholder="Enter your Email here"
                  disabled={isLoading}
                  className="flex-1 min-w-0 bg-white/5 border border-white/10 rounded-full px-5 py-2.5 text-[#F3F2F3] text-sm font-display placeholder:text-white/35 outline-none focus:border-white/30 transition-colors disabled:opacity-50"
                />
                <button
                  type="submit"
                  disabled={isLoading}
                  className="flex-shrink-0 bg-[#DF4C27] hover:bg-[#c73d1a] text-white rounded-full px-5 py-2.5 text-sm font-display font-semibold transition-all active:scale-[0.97] disabled:opacity-70 whitespace-nowrap shadow-[0_4px_16px_rgba(223,76,39,0.35)]"
                >
                  {isLoading ? (
                    <span className="flex items-center gap-1.5">
                      <span className="material-symbols-outlined text-sm leading-none animate-spin">
                        progress_activity
                      </span>
                      Sending...
                    </span>
                  ) : (
                    'Get early access'
                  )}
                </button>
              </form>
              {error && <p className="text-red-400 text-xs font-display mt-2 pl-1">{error}</p>}
            </>
          )}
        </div>
      </div>
    </motion.section>
  )
}
