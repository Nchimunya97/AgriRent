import { useState, useEffect } from 'react'
import { useNavigate } from 'react-router-dom'
import { collection, addDoc, serverTimestamp } from 'firebase/firestore'
import { ref, uploadBytes } from 'firebase/storage'
import { db, storage } from '../lib/firebase-holding'
import { trpcStandalone } from '../lib/trpc'

const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]+$/

const ROLES = [
  'Senior Product Manager – App Development',
  'Business Development Manager',
  'Marketing Manager',
  'Social Media Executive',
  'Finance Manager',
  'Internship – Sports Brand Representative',
  'Graduate Scheme – Sports Brand Manager',
  'University Brand Representative',
]

const DECLARATION_ITEMS = [
  'The information provided is accurate to the best of your knowledge',
  'You consent to Flinki processing your personal data for recruitment and talent community purposes',
  'You understand that the sporting information, profile photo, biography and achievements submitted may be used to help create your future Flinki profile should you choose to join the platform when Flinki 2.0 launches in the UK',
  'You understand that your information may be retained for up to 12 months for recruitment, launch community and future opportunities within Flinki',
  'You may request deletion of your information at any time',
  'Submission of an application does not guarantee employment, interview or further consideration',
]

// ─── Sub-components ───────────────────────────────────────────────────────────

function SectionLabel({ children }: { children: React.ReactNode }) {
  return (
    <div className="flex items-center gap-3 mb-4">
      <div className="h-px flex-1 bg-white/10" />
      <span className="font-display font-black text-[10px] uppercase tracking-[0.2em] text-[#DF4C27]">
        {children}
      </span>
      <div className="h-px flex-1 bg-white/10" />
    </div>
  )
}

function FieldLabel({ children }: { children: React.ReactNode }) {
  return (
    <label className="block font-display font-bold text-[11px] uppercase tracking-[0.12em] text-[#F3F2F3]/70 mb-2">
      {children}
    </label>
  )
}

function FieldError({ message }: { message: string }) {
  return <p className="text-sm text-red-500 mt-1">{message}</p>
}

function Input({
  label,
  type = 'text',
  value,
  onChange,
  onBlur,
  placeholder,
  required = true,
  error,
}: {
  label: string
  type?: string
  value: string
  onChange: (e: React.ChangeEvent<HTMLInputElement>) => void
  onBlur?: () => void
  placeholder?: string
  required?: boolean
  error?: string
}) {
  return (
    <div>
      <FieldLabel>
        {label}{' '}
        {required ? (
          <span className="text-[#DF4C27]">*</span>
        ) : (
          <span className="text-white/30 text-[10px] normal-case tracking-normal font-display">
            Optional
          </span>
        )}
      </FieldLabel>
      <input
        type={type}
        value={value}
        onChange={onChange}
        onBlur={onBlur}
        placeholder={placeholder}
        className="w-full bg-white border-0 rounded-xl px-4 py-3 text-[#010101] text-sm placeholder:text-[#CACAC9] font-display outline-none focus:ring-2 focus:ring-[#DF4C27] transition-all shadow-[0_2px_8px_rgba(0,0,0,0.2)]"
      />
      {error && <FieldError message={error} />}
    </div>
  )
}

function FileUpload({
  accept,
  file,
  onChange,
  icon,
  prompt,
  sub,
  required = true,
}: {
  accept: string
  file: File | null
  onChange: (f: File | null) => void
  icon: string
  prompt: string
  sub: string
  required?: boolean
}) {
  return (
    <label
      className={`flex items-center gap-3 rounded-xl px-4 py-3.5 cursor-pointer transition-all group shadow-[0_2px_8px_rgba(0,0,0,0.2)] ${
        file
          ? 'bg-white border-2 border-[#DF4C27]'
          : 'bg-white border-2 border-dashed border-white/30 hover:border-[#DF4C27]/70'
      }`}
    >
      <div className="w-9 h-9 rounded-lg bg-[#210366]/10 flex items-center justify-center flex-shrink-0">
        <span
          className={`material-symbols-outlined text-xl leading-none transition-colors ${
            file ? 'text-[#DF4C27]' : 'text-[#CACAC9] group-hover:text-[#DF4C27]/70'
          }`}
          style={file ? { fontVariationSettings: "'FILL' 1" } : {}}
        >
          {file ? 'check_circle' : icon}
        </span>
      </div>
      <div className="min-w-0 flex-1">
        <p
          className={`text-sm font-display truncate ${file ? 'text-[#010101]' : 'text-[#CACAC9]'}`}
        >
          {file ? file.name : prompt}
        </p>
        <p className="text-[10px] text-[#CACAC9] font-display mt-0.5">
          {required ? sub : `${sub} · Optional`}
        </p>
      </div>
      {file && (
        <button
          type="button"
          onClick={e => {
            e.preventDefault()
            e.stopPropagation()
            onChange(null)
          }}
          className="flex-shrink-0 text-[#CACAC9] hover:text-[#010101] transition-colors p-1"
          aria-label="Remove file"
        >
          <span className="material-symbols-outlined text-base leading-none">close</span>
        </button>
      )}
      <input
        type="file"
        accept={accept}
        className="hidden"
        onChange={e => onChange(e.target.files?.[0] ?? null)}
      />
    </label>
  )
}

// ─── Main page ────────────────────────────────────────────────────────────────

export function JoinTeamPage() {
  const navigate = useNavigate()

  const [form, setForm] = useState({
    role: '',
    fullName: '',
    email: '',
    coverLetter: '',
    whyFlinki: '',
    sportingBio: '',
    achievement1: '',
    achievement2: '',
    achievement3: '',
  })
  const [cvFile, setCvFile] = useState<File | null>(null)
  const [sportsPhoto, setSportsPhoto] = useState<File | null>(null)
  const [declarations, setDeclarations] = useState<boolean[]>(
    Array(DECLARATION_ITEMS.length).fill(false)
  )
  const [submitState, setSubmitState] = useState<'idle' | 'loading' | 'success' | 'error'>('idle')
  const [touched, setTouched] = useState<Record<string, boolean>>({})

  function touch(key: string) {
    setTouched(prev => (prev[key] ? prev : { ...prev, [key]: true }))
  }

  useEffect(() => {
    document.title = 'Join the Team — Flinki'
    document.documentElement.style.backgroundColor = '#210366'
    return () => {
      document.title = 'Flinki'
      document.documentElement.style.backgroundColor = ''
    }
  }, [])

  const allDeclarations = declarations.every(Boolean)

  const errors = {
    role: !form.role ? 'Please select a role' : '',
    fullName: form.fullName.length < 2 ? 'Full name is required' : '',
    email: !form.email
      ? 'Email is required'
      : !EMAIL_REGEX.test(form.email)
        ? 'Please enter a valid email address'
        : '',
    cv: cvFile === null ? 'Please upload your CV' : '',
    whyFlinki:
      form.whyFlinki.length < 10 ? `Minimum 10 characters (${form.whyFlinki.length}/10)` : '',
    sportingBio:
      form.sportingBio.length < 20 ? `Minimum 20 characters (${form.sportingBio.length}/20)` : '',
    achievement1: form.achievement1.length < 3 ? 'Minimum 3 characters' : '',
    achievement2: form.achievement2.length < 3 ? 'Minimum 3 characters' : '',
    achievement3: form.achievement3.length < 3 ? 'Minimum 3 characters' : '',
    declarations: !allDeclarations ? 'Please accept all declaration items' : '',
  }

  const isFormValid = Object.values(errors).every(e => !e)

  function field(key: keyof typeof form) {
    return (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement>) =>
      setForm(prev => ({ ...prev, [key]: e.target.value }))
  }

  function toggleDeclaration(i: number) {
    setDeclarations(prev => prev.map((v, idx) => (idx === i ? !v : v)))
    touch('declarations')
  }

  async function handleSubmit() {
    if (!isFormValid || submitState === 'loading') return
    setSubmitState('loading')

    const deadline = new Promise<never>((_, reject) =>
      setTimeout(() => reject(new Error('timeout')), 45_000)
    )

    try {
      const slug = `${Date.now()}-${form.fullName.replace(/\s+/g, '-').toLowerCase()}`

      const cvStorageRef = ref(storage, `applications/${slug}/cv-${cvFile!.name}`)
      const cvSnapshot = await Promise.race([uploadBytes(cvStorageRef, cvFile!), deadline])

      let sportsPhotoPath: string | null = null
      if (sportsPhoto) {
        const photoRef = ref(storage, `applications/${slug}/photo-${sportsPhoto.name}`)
        const photoSnapshot = await Promise.race([uploadBytes(photoRef, sportsPhoto), deadline])
        sportsPhotoPath = photoSnapshot.ref.fullPath
      }

      await Promise.race([
        addDoc(collection(db, 'applications'), {
          role: form.role,
          fullName: form.fullName,
          email: form.email,
          coverLetter: form.coverLetter || null,
          whyFlinki: form.whyFlinki,
          sportingBio: form.sportingBio,
          achievements: [form.achievement1, form.achievement2, form.achievement3],
          cvPath: cvSnapshot.ref.fullPath,
          sportsPhotoPath,
          submittedAt: serverTimestamp(),
          source: 'holding_page',
        }),
        deadline,
      ])

      setSubmitState('success')

      // Fire-and-forget: skipped in dev unless VITE_API_URL is set
      if (import.meta.env.PROD || import.meta.env.VITE_API_URL) {
        trpcStandalone.careers.submitApplication
          .mutate({
            role: form.role,
            fullName: form.fullName,
            email: form.email,
            cvPath: cvSnapshot.ref.fullPath,
            sportsPhotoPath: sportsPhotoPath ?? undefined,
            coverLetter: form.coverLetter || undefined,
            whyFlinki: form.whyFlinki,
            sportingBio: form.sportingBio,
            achievement1: form.achievement1,
            achievement2: form.achievement2,
            achievement3: form.achievement3,
          })
          .catch(() => {})
      }
    } catch (err) {
      setSubmitState('error')
    }
  }

  // ── Success screen ─────────────────────────────────────────────────────────
  if (submitState === 'success') {
    return (
      <div className="min-h-screen bg-[#210366] flex flex-col items-center justify-center px-6 py-16 text-center">
        <div className="w-16 h-16 rounded-full bg-[#DF4C27]/15 border border-[#DF4C27]/30 flex items-center justify-center mb-6">
          <span
            className="material-symbols-outlined text-[#DF4C27] text-3xl leading-none"
            style={{ fontVariationSettings: "'FILL' 1" }}
          >
            check_circle
          </span>
        </div>
        <p className="font-display font-black text-[10px] uppercase tracking-[0.2em] text-[#DF4C27] mb-3">
          UK Launch · Q4 2026
        </p>
        <h1 className="font-display font-black text-3xl sm:text-4xl text-[#F3F2F3] leading-tight mb-4">
          Application Received
        </h1>
        <p className="text-white/60 text-base font-display max-w-md leading-relaxed mb-8">
          Thank you, <strong className="text-[#F3F2F3]">{form.fullName.split(' ')[0]}</strong>.
          We've received your application and will be in touch ahead of the UK launch.
        </p>
        <button
          onClick={() => navigate('/')}
          className="bg-[#DF4C27] text-[#F3F2F3] rounded-full px-8 py-3.5 text-sm font-display font-black uppercase tracking-[0.08em] hover:bg-[#C94220] active:scale-[0.97] transition-all shadow-[0_4px_20px_rgba(223,76,39,0.4)]"
        >
          Back to Flinki
        </button>
      </div>
    )
  }

  // ── Form page ──────────────────────────────────────────────────────────────
  return (
    <div className="min-h-screen bg-[#210366]">
      {/* Sticky mini nav */}
      <header className="sticky top-0 z-50 bg-[#210366]/90 backdrop-blur-md border-b border-white/10">
        <div className="max-w-3xl mx-auto px-6 h-14 flex items-center justify-between">
          <button
            onClick={() => navigate('/')}
            className="flex items-center gap-2 text-white/60 hover:text-white transition-colors text-sm font-display"
          >
            <span className="material-symbols-outlined text-lg leading-none">arrow_back</span>
            Back
          </button>
          <img src="/flinki-logo-dark.png" alt="Flinki" className="h-6 w-auto" draggable={false} />
          <div className="w-16" />
        </div>
      </header>

      {/* Hero band */}
      <div className="max-w-3xl mx-auto px-6 pt-10 pb-8">
        <p className="font-display font-black text-[10px] uppercase tracking-[0.22em] text-[#DF4C27] mb-3">
          UK Launch · Q4 2026
        </p>
        <h1 className="font-display font-black text-3xl sm:text-4xl text-[#F3F2F3] leading-tight">
          Join the Flinki UK Launch Team
        </h1>
        <p className="text-white/55 text-sm font-display mt-3 leading-relaxed max-w-xl">
          Most discover a movement after it happens. A few get the opportunity to help shape what it
          becomes. Start your application below.
        </p>
      </div>

      {/* Form */}
      <div className="max-w-3xl mx-auto px-6 pb-20 space-y-8">
        {/* ── ROLE ─────────────────────────────────────────────────────────── */}
        <div>
          <SectionLabel>Role</SectionLabel>
          <FieldLabel>
            I am applying for <span className="text-[#DF4C27]">*</span>
          </FieldLabel>
          <div className="relative">
            <select
              value={form.role}
              onChange={field('role')}
              onBlur={() => touch('role')}
              className="w-full bg-white border-0 focus:ring-2 focus:ring-[#DF4C27] rounded-xl px-4 py-3 text-[#010101] text-sm font-display outline-none transition-all appearance-none cursor-pointer pr-10 shadow-[0_2px_8px_rgba(0,0,0,0.2)]"
            >
              <option value="" disabled className="bg-white text-[#CACAC9]">
                Select a role…
              </option>
              {ROLES.map(r => (
                <option key={r} value={r} className="bg-white text-[#010101]">
                  {r}
                </option>
              ))}
            </select>
            <span className="pointer-events-none absolute right-3 top-1/2 -translate-y-1/2 material-symbols-outlined text-[#CACAC9] text-base leading-none">
              expand_more
            </span>
          </div>
          {touched.role && errors.role && <FieldError message={errors.role} />}
        </div>

        {/* ── PERSONAL DETAILS ─────────────────────────────────────────────── */}
        <div className="space-y-4">
          <SectionLabel>Personal Details</SectionLabel>
          <div className="grid sm:grid-cols-2 gap-4">
            <Input
              label="Full Name"
              value={form.fullName}
              onChange={field('fullName')}
              onBlur={() => touch('fullName')}
              placeholder="Sam Morris"
              error={touched.fullName ? errors.fullName : ''}
            />
            <Input
              label="Email Address"
              type="email"
              value={form.email}
              onChange={field('email')}
              onBlur={() => touch('email')}
              placeholder="sam@example.com"
              error={touched.email ? errors.email : ''}
            />
          </div>
          <div>
            <FieldLabel>
              Upload CV <span className="text-[#DF4C27]">*</span>
            </FieldLabel>
            <FileUpload
              accept=".pdf,.doc,.docx"
              file={cvFile}
              onChange={f => {
                setCvFile(f)
                touch('cv')
              }}
              icon="description"
              prompt="Upload your CV"
              sub="PDF, DOC or DOCX"
            />
            {touched.cv && errors.cv && <FieldError message={errors.cv} />}
          </div>
          <div>
            <FieldLabel>
              Cover Letter{' '}
              <span className="text-white/30 text-[10px] normal-case tracking-normal font-display">
                Optional
              </span>
            </FieldLabel>
            <textarea
              value={form.coverLetter}
              onChange={field('coverLetter')}
              rows={4}
              placeholder="Tell us a little about yourself and why you're the right fit…"
              className="w-full bg-white border-0 focus:ring-2 focus:ring-[#DF4C27] rounded-xl px-4 py-3 text-[#010101] text-sm placeholder:text-[#CACAC9] font-display outline-none transition-all resize-none shadow-[0_2px_8px_rgba(0,0,0,0.2)]"
            />
          </div>
        </div>

        {/* ── WHY FLINKI ───────────────────────────────────────────────────── */}
        <div>
          <SectionLabel>Why Flinki?</SectionLabel>
          <p className="text-white/50 text-xs font-display mb-3 leading-relaxed">
            What excites you most about joining Flinki and helping launch the platform across the
            UK?
          </p>
          <textarea
            value={form.whyFlinki}
            onChange={field('whyFlinki')}
            onBlur={() => touch('whyFlinki')}
            rows={4}
            placeholder="Share what draws you to Flinki and this moment…"
            className="w-full bg-white border-0 focus:ring-2 focus:ring-[#DF4C27] rounded-xl px-4 py-3 text-[#010101] text-sm placeholder:text-[#CACAC9] font-display outline-none transition-all resize-none shadow-[0_2px_8px_rgba(0,0,0,0.2)]"
          />
          {touched.whyFlinki && errors.whyFlinki && <FieldError message={errors.whyFlinki} />}
        </div>

        {/* ── SPORTING LIFE ────────────────────────────────────────────────── */}
        <div className="space-y-5">
          <SectionLabel>Your Sporting Life</SectionLabel>
          <p className="text-white/50 text-xs font-display leading-relaxed -mt-4">
            At Flinki, we believe people are more than their job title.{' '}
            <span className="text-white/35">
              This information may also be used to help create your future Flinki profile.
            </span>
          </p>

          <div>
            <FieldLabel>
              Sporting / Adventure Bio <span className="text-[#DF4C27]">*</span>
            </FieldLabel>
            <p className="text-white/35 text-[10px] font-display mb-2">
              In 3–5 sentences, tell us about who you are outside work.
            </p>
            <textarea
              value={form.sportingBio}
              onChange={field('sportingBio')}
              onBlur={() => touch('sportingBio')}
              rows={4}
              placeholder="e.g. I've completed 12 marathons across 6 countries and finished Ironman Austria in 2023…"
              className="w-full bg-white border-0 focus:ring-2 focus:ring-[#DF4C27] rounded-xl px-4 py-3 text-[#010101] text-sm placeholder:text-[#CACAC9] font-display outline-none transition-all resize-none shadow-[0_2px_8px_rgba(0,0,0,0.2)]"
            />
            {touched.sportingBio && errors.sportingBio && (
              <FieldError message={errors.sportingBio} />
            )}
          </div>

          <div>
            <FieldLabel>
              Top 3 Sporting Achievements <span className="text-[#DF4C27]">*</span>
            </FieldLabel>
            <div className="space-y-2.5 mt-1">
              {(['achievement1', 'achievement2', 'achievement3'] as const).map((key, i) => (
                <div key={key}>
                  <div className="flex items-center gap-3">
                    <span className="w-6 h-6 rounded-full bg-[#DF4C27] flex items-center justify-center text-white text-[10px] font-display font-black flex-shrink-0 shadow-[0_2px_8px_rgba(223,76,39,0.4)]">
                      {i + 1}
                    </span>
                    <input
                      type="text"
                      value={form[key]}
                      onChange={field(key)}
                      onBlur={() => touch(key)}
                      placeholder={`Achievement ${i + 1}`}
                      className="flex-1 bg-white border-0 focus:ring-2 focus:ring-[#DF4C27] rounded-xl px-4 py-2.5 text-[#010101] text-sm placeholder:text-[#CACAC9] font-display outline-none transition-all shadow-[0_2px_8px_rgba(0,0,0,0.2)]"
                    />
                  </div>
                  {touched[key] && errors[key] && (
                    <p className="text-sm text-red-500 mt-1 ml-9">{errors[key]}</p>
                  )}
                </div>
              ))}
            </div>
          </div>

          <div>
            <FieldLabel>
              Sports Photo{' '}
              <span className="text-white/30 text-[10px] normal-case tracking-normal font-display">
                Optional — used for your future Flinki profile
              </span>
            </FieldLabel>
            <FileUpload
              accept="image/*"
              file={sportsPhoto}
              onChange={setSportsPhoto}
              icon="photo_camera"
              prompt="Upload a sports or action photo"
              sub="JPG, PNG or WEBP"
              required={false}
            />
          </div>
        </div>

        {/* ── DECLARATION ──────────────────────────────────────────────────── */}
        <div>
          <SectionLabel>Applicant Declaration</SectionLabel>
          <p className="text-white/50 text-xs font-display mb-4">
            By submitting this application, you confirm that:
          </p>
          <div className="space-y-3.5">
            {DECLARATION_ITEMS.map((item, i) => (
              <label
                key={i}
                className="flex items-start gap-3 cursor-pointer group"
                onClick={() => toggleDeclaration(i)}
              >
                <div
                  className={`mt-0.5 w-4 h-4 rounded-[4px] flex-shrink-0 flex items-center justify-center transition-all ${
                    declarations[i]
                      ? 'bg-[#DF4C27]'
                      : 'bg-white/10 border border-white/25 group-hover:border-[#DF4C27]/60'
                  }`}
                >
                  {declarations[i] && (
                    <span
                      className="material-symbols-outlined text-white leading-none"
                      style={{ fontSize: 11, fontVariationSettings: "'FILL' 1" }}
                    >
                      check
                    </span>
                  )}
                </div>
                <span className="text-white/60 text-xs font-display leading-relaxed group-hover:text-white/80 transition-colors">
                  {item}
                </span>
              </label>
            ))}
          </div>
          <label className="flex items-center gap-2 cursor-pointer mt-4 group w-fit">
            <div
              className={`w-4 h-4 rounded-[4px] flex items-center justify-center transition-all ${
                allDeclarations
                  ? 'bg-[#DF4C27]'
                  : 'bg-white/10 border border-white/25 group-hover:border-[#DF4C27]/60'
              }`}
              onClick={() => setDeclarations(declarations.map(() => !allDeclarations))}
            >
              {allDeclarations && (
                <span
                  className="material-symbols-outlined text-white leading-none"
                  style={{ fontSize: 11, fontVariationSettings: "'FILL' 1" }}
                >
                  check
                </span>
              )}
            </div>
            <span
              className="text-white/50 text-xs font-display group-hover:text-white/70 transition-colors"
              onClick={() => {
                setDeclarations(declarations.map(() => !allDeclarations))
                touch('declarations')
              }}
            >
              Check all
            </span>
          </label>
          {touched.declarations && errors.declarations && (
            <FieldError message={errors.declarations} />
          )}
        </div>

        {/* ── SUBMIT ───────────────────────────────────────────────────────── */}
        <div className="pt-2">
          <button
            onClick={handleSubmit}
            disabled={!isFormValid || submitState === 'loading'}
            className={`w-full h-[52px] rounded-full font-display font-black text-sm uppercase tracking-[0.1em] flex items-center justify-center gap-2 transition-all active:scale-[0.98] ${
              isFormValid && submitState !== 'loading'
                ? 'bg-[#DF4C27] text-[#F3F2F3] shadow-[0_4px_24px_rgba(223,76,39,0.45)] hover:bg-[#C94220]'
                : 'bg-white/10 text-white/30 cursor-not-allowed'
            }`}
          >
            {submitState === 'loading' ? (
              <>
                <span className="material-symbols-outlined text-base leading-none animate-spin">
                  progress_activity
                </span>
                Submitting…
              </>
            ) : submitState === 'error' ? (
              'Something went wrong — try again'
            ) : (
              <>
                Submit Application
                <span className="material-symbols-outlined text-base leading-none">
                  arrow_forward
                </span>
              </>
            )}
          </button>
        </div>
      </div>
    </div>
  )
}
