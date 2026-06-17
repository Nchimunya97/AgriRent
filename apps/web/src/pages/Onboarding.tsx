import { useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'

type Role = 'renter' | 'owner' | 'transporter'
type Step = 1 | 2 | 3

const ROLES: { key: Role; label: string; desc: string; icon: string }[] = [
  { key: 'renter', label: 'Renter', desc: 'Find and rent farm equipment near you', icon: '🌾' },
  {
    key: 'owner',
    label: 'Equipment Owner',
    desc: 'List your machinery and earn rental income',
    icon: '🚜',
  },
  {
    key: 'transporter',
    label: 'Transporter',
    desc: 'Provide equipment transport and logistics',
    icon: '🚛',
  },
]

const STATES = [
  'Punjab',
  'Maharashtra',
  'Uttar Pradesh',
  'Haryana',
  'Rajasthan',
  'Madhya Pradesh',
  'Gujarat',
  'Karnataka',
  'Andhra Pradesh',
  'Tamil Nadu',
]

const FARM_SIZES = ['< 1 acre', '1–5 acres', '5–20 acres', '20+ acres']

export function Onboarding() {
  const navigate = useNavigate()
  const [step, setStep] = useState<Step>(1)
  const [role, setRole] = useState<Role | null>(null)
  const [name, setName] = useState('')
  const [phone, setPhone] = useState('')
  const [state, setState] = useState('')
  const [district, setDistrict] = useState('')
  const [farmSize, setFarmSize] = useState('')
  const [aadhaarFile, setAadhaarFile] = useState<File | null>(null)
  const [landFile, setLandFile] = useState<File | null>(null)
  const [loading, setLoading] = useState(false)

  function canProceed() {
    if (step === 1) return role !== null
    if (step === 2) return name && phone && state && district
    return true
  }

  async function handleSubmit() {
    setLoading(true)
    await new Promise(r => setTimeout(r, 800))
    setLoading(false)
    navigate('/search')
  }

  const steps = [
    { num: 1, label: 'Role' },
    { num: 2, label: 'Details' },
    { num: 3, label: 'Verify' },
  ]

  return (
    <div className="min-h-screen bg-agri-canvas py-8 px-4">
      {/* Header */}
      <div className="sticky top-0 z-10 bg-agri-canvas/90 backdrop-blur-sm pb-6">
        <div className="max-w-[560px] mx-auto flex items-center justify-between mb-6">
          <Link to="/" className="flex items-center gap-2 no-underline">
            <div className="w-7 h-7 rounded-lg bg-agri-green flex items-center justify-center">
              <span className="text-white font-sora font-bold text-xs">AR</span>
            </div>
            <span className="font-sora font-bold text-agri-text-primary">AgriRent</span>
          </Link>
          <Link
            to="/"
            className="text-[13px] text-agri-text-muted hover:text-agri-text-secondary no-underline"
          >
            Cancel
          </Link>
        </div>

        {/* Step indicator */}
        <div className="max-w-[320px] mx-auto flex items-center">
          {steps.map((s, i) => (
            <div key={s.num} className="flex items-center flex-1 last:flex-none">
              <div className="flex flex-col items-center">
                <div
                  className={`w-8 h-8 rounded-full flex items-center justify-center text-[13px] font-bold transition-colors ${
                    s.num < step
                      ? 'bg-agri-green text-white'
                      : s.num === step
                        ? 'bg-agri-green text-white ring-4 ring-agri-green/20'
                        : 'bg-agri-card-border text-agri-text-muted'
                  }`}
                >
                  {s.num < step ? (
                    <svg width="12" height="12" viewBox="0 0 12 12" fill="none">
                      <path
                        d="M2 6l3 3 5-5"
                        stroke="white"
                        strokeWidth="1.5"
                        strokeLinecap="round"
                        strokeLinejoin="round"
                      />
                    </svg>
                  ) : (
                    s.num
                  )}
                </div>
                <span className="text-[11px] text-agri-text-muted mt-1">{s.label}</span>
              </div>
              {i < steps.length - 1 && (
                <div
                  className={`flex-1 h-0.5 mx-2 mb-4 transition-colors ${s.num < step ? 'bg-agri-green' : 'bg-agri-card-border'}`}
                />
              )}
            </div>
          ))}
        </div>
      </div>

      <div
        className={`mx-auto ${step === 1 ? 'max-w-[560px]' : step === 2 ? 'max-w-[460px]' : 'max-w-[500px]'}`}
      >
        {/* Step 1: Role */}
        {step === 1 && (
          <div>
            <h1 className="font-sora font-bold text-[24px] text-agri-text-primary mb-1">
              Choose your role
            </h1>
            <p className="text-agri-text-secondary text-[14px] mb-6">
              How will you primarily use AgriRent?
            </p>
            <div className="space-y-3">
              {ROLES.map(r => (
                <button
                  key={r.key}
                  onClick={() => setRole(r.key)}
                  className={`w-full flex items-center gap-4 p-5 rounded-xl border-2 text-left transition-all ${
                    role === r.key
                      ? 'border-agri-green bg-agri-soft-green/30'
                      : 'border-agri-card-border bg-white hover:border-agri-green/40'
                  }`}
                >
                  <span className="text-[28px]">{r.icon}</span>
                  <div className="flex-1">
                    <div className="font-sora font-bold text-[15px] text-agri-text-primary">
                      {r.label}
                    </div>
                    <div className="text-[13px] text-agri-text-secondary mt-0.5">{r.desc}</div>
                  </div>
                  <div
                    className={`w-5 h-5 rounded-full border-2 flex items-center justify-center shrink-0 transition-colors ${
                      role === r.key
                        ? 'border-agri-green bg-agri-green'
                        : 'border-agri-muted-border'
                    }`}
                  >
                    {role === r.key && (
                      <svg width="10" height="10" viewBox="0 0 10 10" fill="none">
                        <path
                          d="M2 5l2 2 4-4"
                          stroke="white"
                          strokeWidth="1.5"
                          strokeLinecap="round"
                          strokeLinejoin="round"
                        />
                      </svg>
                    )}
                  </div>
                </button>
              ))}
            </div>
          </div>
        )}

        {/* Step 2: Details */}
        {step === 2 && (
          <div>
            <h1 className="font-sora font-bold text-[24px] text-agri-text-primary mb-1">
              Your details
            </h1>
            <p className="text-agri-text-secondary text-[14px] mb-6">
              Tell us a bit about yourself
            </p>
            <div className="space-y-4">
              <div>
                <label className="text-[12px] font-semibold text-agri-text-secondary uppercase tracking-wide mb-1.5 block">
                  Full Name
                </label>
                <input
                  type="text"
                  value={name}
                  onChange={e => setName(e.target.value)}
                  placeholder="Your full name"
                  className="w-full px-3.5 py-[11px] border border-agri-muted-border rounded-xl bg-white text-[14px] text-agri-text-primary placeholder-agri-text-muted focus:border-agri-green focus:outline-none transition-colors"
                />
              </div>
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
                    placeholder="10-digit number"
                    className="flex-1 px-3.5 py-[11px] bg-white text-[14px] text-agri-text-primary placeholder-agri-text-muted outline-none"
                  />
                </div>
              </div>
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="text-[12px] font-semibold text-agri-text-secondary uppercase tracking-wide mb-1.5 block">
                    State
                  </label>
                  <select
                    value={state}
                    onChange={e => setState(e.target.value)}
                    className="w-full px-3.5 py-[11px] border border-agri-muted-border rounded-xl bg-white text-[14px] text-agri-text-primary focus:border-agri-green focus:outline-none transition-colors"
                  >
                    <option value="">Select state</option>
                    {STATES.map(s => (
                      <option key={s} value={s}>
                        {s}
                      </option>
                    ))}
                  </select>
                </div>
                <div>
                  <label className="text-[12px] font-semibold text-agri-text-secondary uppercase tracking-wide mb-1.5 block">
                    District
                  </label>
                  <input
                    type="text"
                    value={district}
                    onChange={e => setDistrict(e.target.value)}
                    placeholder="Your district"
                    className="w-full px-3.5 py-[11px] border border-agri-muted-border rounded-xl bg-white text-[14px] text-agri-text-primary placeholder-agri-text-muted focus:border-agri-green focus:outline-none transition-colors"
                  />
                </div>
              </div>
              <div>
                <label className="text-[12px] font-semibold text-agri-text-secondary uppercase tracking-wide mb-2 block">
                  Farm Size
                </label>
                <div className="grid grid-cols-4 gap-2">
                  {FARM_SIZES.map(size => (
                    <button
                      key={size}
                      onClick={() => setFarmSize(size)}
                      className={`py-2 px-2 text-[12px] font-semibold rounded-xl border transition-all ${
                        farmSize === size
                          ? 'bg-agri-green text-white border-agri-green'
                          : 'bg-white text-agri-text-secondary border-agri-card-border hover:border-agri-green/40'
                      }`}
                    >
                      {size}
                    </button>
                  ))}
                </div>
              </div>
            </div>
          </div>
        )}

        {/* Step 3: Verify */}
        {step === 3 && (
          <div>
            <h1 className="font-sora font-bold text-[24px] text-agri-text-primary mb-1">
              Verify your identity
            </h1>
            <p className="text-agri-text-secondary text-[14px] mb-6">
              Upload documents to complete verification
            </p>
            <div className="bg-agri-warning rounded-xl border border-amber-200 p-4 mb-6 text-[13px] text-agri-amber">
              <strong>⏱ Verification takes 2–4 hours.</strong> You can browse and save listings
              while you wait.
            </div>
            <div className="space-y-4">
              <DocUpload
                label="Aadhaar Card"
                required
                file={aadhaarFile}
                onSelect={setAadhaarFile}
              />
              <DocUpload
                label="Farm / Land Record"
                required
                file={landFile}
                onSelect={setLandFile}
              />
            </div>
          </div>
        )}

        {/* Navigation */}
        <div className="flex gap-3 mt-8">
          {step > 1 && (
            <button
              onClick={() => setStep(s => (s - 1) as Step)}
              className="flex-1 py-3 border-2 border-agri-card-border text-agri-text-secondary font-semibold rounded-xl hover:border-agri-green/40 transition-colors"
            >
              Back
            </button>
          )}
          <button
            onClick={() => {
              if (step < 3) setStep(s => (s + 1) as Step)
              else handleSubmit()
            }}
            disabled={!canProceed() || loading}
            className={`flex-1 py-3 font-semibold rounded-xl transition-colors disabled:opacity-50 ${
              step === 3
                ? 'bg-agri-amber hover:bg-[#B8700A] text-white'
                : 'bg-agri-green hover:bg-[#245234] text-white'
            }`}
          >
            {loading ? 'Submitting…' : step === 3 ? 'Submit & Continue →' : 'Continue'}
          </button>
        </div>
      </div>
    </div>
  )
}

function DocUpload({
  label,
  required,
  file,
  onSelect,
}: {
  label: string
  required: boolean
  file: File | null
  onSelect: (f: File) => void
}) {
  return (
    <div>
      <div className="flex items-center gap-2 mb-2">
        <span className="text-[13px] font-semibold text-agri-text-primary">{label}</span>
        {required && <span className="text-[11px] text-agri-error font-medium">Required</span>}
      </div>
      <label
        className={`flex flex-col items-center justify-center gap-2 h-[100px] rounded-xl border-2 border-dashed cursor-pointer transition-colors ${
          file
            ? 'border-agri-success bg-agri-soft-green/30'
            : 'border-agri-card-border bg-white hover:border-agri-green/40'
        }`}
      >
        <input
          type="file"
          accept="image/*,.pdf"
          className="hidden"
          onChange={e => e.target.files?.[0] && onSelect(e.target.files[0])}
        />
        {file ? (
          <>
            <svg
              width="20"
              height="20"
              viewBox="0 0 24 24"
              fill="none"
              stroke="#22A55D"
              strokeWidth="2"
            >
              <path d="M22 11.08V12a10 10 0 11-5.93-9.14" />
              <polyline points="22 4 12 14.01 9 11.01" />
            </svg>
            <span className="text-[12px] text-agri-success font-medium">{file.name}</span>
          </>
        ) : (
          <>
            <svg
              width="20"
              height="20"
              viewBox="0 0 24 24"
              fill="none"
              stroke="#8A9E92"
              strokeWidth="2"
            >
              <path d="M21 15v4a2 2 0 01-2 2H5a2 2 0 01-2-2v-4" />
              <polyline points="17 8 12 3 7 8" />
              <line x1="12" y1="3" x2="12" y2="15" />
            </svg>
            <span className="text-[12px] text-agri-text-muted">Choose File — JPG, PNG or PDF</span>
          </>
        )}
      </label>
    </div>
  )
}
