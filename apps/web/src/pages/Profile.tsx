import { useState, useEffect, useRef } from 'react'
import { useNavigate } from 'react-router-dom'
import { useAuth } from '../context/AuthContext'
import { updateUserDoc, uploadProfilePhoto } from '../services/userService'
import { Spinner } from '../components/Spinner'

type Tab = 'personal' | 'bank' | 'kyc' | 'preferences'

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
const LANGUAGES = ['English', 'Nyanja', 'Bemba', 'Tonga', 'Lozi', 'Kaonde']
const FARM_SIZES = ['< 1 hectare', '1–5 hectares', '5–20 hectares', '20+ hectares']

function TabBtn({
  label,
  active,
  onClick,
}: {
  id: Tab
  label: string
  active: boolean
  onClick: () => void
}) {
  return (
    <button
      onClick={onClick}
      className={`flex-1 py-2.5 text-[13px] font-semibold rounded-[10px] transition-all ${active ? 'bg-agri-green text-white shadow-sm' : 'text-agri-text-secondary hover:text-agri-text-primary'}`}
    >
      {label}
    </button>
  )
}

function Field({ label, children }: { label: string; children: React.ReactNode }) {
  return (
    <div>
      <label className="text-[12px] font-semibold text-agri-text-secondary uppercase tracking-wide mb-1.5 block">
        {label}
      </label>
      {children}
    </div>
  )
}

const inputCls =
  'w-full px-3.5 py-[11px] border border-agri-muted-border rounded-xl bg-white text-[14px] text-agri-text-primary placeholder-agri-text-muted focus:border-agri-green focus:outline-none transition-colors'
const selectCls =
  'w-full px-3.5 py-[11px] border border-agri-muted-border rounded-xl bg-white text-[14px] text-agri-text-primary focus:border-agri-green focus:outline-none transition-colors'

export function Profile() {
  const { user, refreshUserDoc } = useAuth()
  const navigate = useNavigate()
  const [tab, setTab] = useState<Tab>('personal')
  const [saving, setSaving] = useState(false)
  const [saved, setSaved] = useState(false)
  const [photoUploading, setPhotoUploading] = useState(false)
  const [upgradingRole, setUpgradingRole] = useState(false)
  const [roleUpgraded, setRoleUpgraded] = useState(false)
  const fileInputRef = useRef<HTMLInputElement>(null)

  const [name, setName] = useState('')
  const [phone, setPhone] = useState('')
  const [province, setProvince] = useState('')
  const [district, setDistrict] = useState('')
  const [language, setLanguage] = useState('English')
  const [farmSize, setFarmSize] = useState('')
  const [bio, setBio] = useState('')

  const [mobileMoney, setMobileMoney] = useState('')
  const [mobileMoneyProvider, setMobileMoneyProvider] = useState('Airtel Money')
  const [bankName, setBankName] = useState('')
  const [bankAccount, setBankAccount] = useState('')
  const [bankBranch, setBankBranch] = useState('')

  const [nrcNumber, setNrcNumber] = useState('')
  const [farmTitleDeed, setFarmTitleDeed] = useState('')
  const [locating, setLocating] = useState(false)

  async function detectLocation() {
    if (!navigator.geolocation) return
    setLocating(true)
    navigator.geolocation.getCurrentPosition(
      async pos => {
        try {
          const res = await fetch(
            `https://nominatim.openstreetmap.org/reverse?lat=${pos.coords.latitude}&lon=${pos.coords.longitude}&format=json`
          )
          const data = await res.json()
          const addr = data.address ?? {}
          const detected = addr.state_district || addr.county || addr.state || ''
          const matched = PROVINCES.find(p => detected.toLowerCase().includes(p.toLowerCase()))
          if (matched) setProvince(matched)
          if (addr.city || addr.town || addr.village)
            setDistrict(addr.city || addr.town || addr.village)
        } catch {
          /* silent */
        } finally {
          setLocating(false)
        }
      },
      () => setLocating(false),
      { timeout: 8000 }
    )
  }

  useEffect(() => {
    if (user) {
      setName(user.name ?? '')
      setPhone((user.phone ?? '').replace('+260', '').replace(/\D/g, ''))
      setProvince(user.province ?? '')
      setDistrict(user.district ?? '')
      setBio(user.bio ?? '')
      setLanguage(user.language ?? 'English')
      setFarmSize(user.farmSize ?? '')
    }
  }, [user])

  async function handlePhotoUpload(e: React.ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0]
    if (!file || !user) return
    setPhotoUploading(true)
    try {
      const url = await uploadProfilePhoto(user.uid, file)
      await updateUserDoc(user.uid, { photoURL: url })
      await refreshUserDoc()
    } catch {
      // silent fail
    } finally {
      setPhotoUploading(false)
      if (fileInputRef.current) fileInputRef.current.value = ''
    }
  }

  async function handleBecomeOwner() {
    if (!user) return
    setUpgradingRole(true)
    try {
      await updateUserDoc(user.uid, { role: 'both' })
      await refreshUserDoc()
      setRoleUpgraded(true)
    } catch {
      // silent — user can retry
    } finally {
      setUpgradingRole(false)
    }
  }

  async function handleSave() {
    if (!user) return
    setSaving(true)
    try {
      await updateUserDoc(user.uid, {
        name,
        phone: phone ? `+260${phone}` : null,
        province,
        district,
        bio,
        language,
        farmSize,
      })
      await refreshUserDoc()
      setSaved(true)
      setTimeout(() => setSaved(false), 2500)
    } catch {
      // silent fail — user can retry
    } finally {
      setSaving(false)
    }
  }

  if (!user) {
    return (
      <div className="min-h-screen bg-agri-canvas flex items-center justify-center">
        <div className="text-center">
          <p className="text-agri-text-secondary mb-4">Please sign in to view your profile.</p>
          <button
            onClick={() => navigate('/signin')}
            className="bg-agri-green text-white font-semibold px-6 py-2.5 rounded-badge"
          >
            Sign In
          </button>
        </div>
      </div>
    )
  }

  const avatarInitials = (() => {
    const n = user.name ?? ''
    if (!n) return '?'
    return n
      .trim()
      .split(/\s+/)
      .filter(Boolean)
      .slice(0, 2)
      .map(p => p[0])
      .join('')
      .toUpperCase()
  })()

  return (
    <div className="min-h-screen bg-agri-canvas py-10 px-4">
      <div className="max-w-2xl mx-auto">
        <button
          onClick={() => navigate(-1)}
          className="inline-flex items-center gap-1.5 text-agri-text-muted hover:text-agri-green text-[13px] font-medium transition-colors mb-5"
        >
          <svg
            width="14"
            height="14"
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth="2.5"
            strokeLinecap="round"
            strokeLinejoin="round"
          >
            <path d="M19 12H5M12 19l-7-7 7-7" />
          </svg>
          Back
        </button>
        <div className="flex items-center gap-4 mb-6">
          <button
            type="button"
            onClick={() => fileInputRef.current?.click()}
            className="relative w-16 h-16 rounded-full group focus:outline-none"
            title="Change profile photo"
          >
            <div className="w-16 h-16 rounded-full bg-agri-green flex items-center justify-center text-white font-sora font-bold text-[22px] overflow-hidden">
              {user.photoURL ? (
                <img
                  src={user.photoURL}
                  alt={user.name ?? ''}
                  className="w-full h-full object-cover"
                />
              ) : (
                avatarInitials
              )}
            </div>
            <div className="absolute inset-0 bg-black/40 rounded-full flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity">
              {photoUploading ? (
                <Spinner size="sm" light />
              ) : (
                <svg
                  width="20"
                  height="20"
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="white"
                  strokeWidth="2"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                >
                  <path d="M23 19a2 2 0 0 1-2 2H3a2 2 0 0 1-2-2V8a2 2 0 0 1 2-2h4l2-3h6l2 3h4a2 2 0 0 1 2 2z" />
                  <circle cx="12" cy="13" r="4" />
                </svg>
              )}
            </div>
          </button>
          <input
            ref={fileInputRef}
            type="file"
            accept="image/*"
            onChange={handlePhotoUpload}
            className="hidden"
          />
          <div>
            <h1 className="font-sora font-bold text-[20px] text-agri-text-primary">
              {user.name ?? 'Your Profile'}
            </h1>
            <p className="text-[13px] text-agri-text-muted">{user.email}</p>
          </div>
          <div className="ml-auto">
            <span className="bg-agri-soft-green text-agri-green text-[11px] font-bold uppercase tracking-wide px-3 py-1.5 rounded-badge">
              {user.role ?? 'renter'}
            </span>
          </div>
        </div>

        {user.role === 'renter' && !roleUpgraded && (
          <div className="mb-5 bg-amber-50 border border-amber-200 rounded-2xl px-5 py-4 flex items-center gap-4">
            <div className="w-10 h-10 rounded-full bg-amber-100 flex items-center justify-center shrink-0">
              <svg
                width="20"
                height="20"
                viewBox="0 0 24 24"
                fill="none"
                stroke="#D97706"
                strokeWidth="2"
                strokeLinecap="round"
                strokeLinejoin="round"
              >
                <rect x="2" y="7" width="20" height="14" rx="2" />
                <path d="M16 7V5a2 2 0 00-4 0v2M8 7V5a2 2 0 00-4 0v2" />
              </svg>
            </div>
            <div className="flex-1 min-w-0">
              <p className="text-[14px] font-semibold text-amber-800">
                Have equipment to rent out?
              </p>
              <p className="text-[12px] text-amber-700 mt-0.5">
                Upgrade your account to list your equipment and earn income.
              </p>
            </div>
            <button
              onClick={handleBecomeOwner}
              disabled={upgradingRole}
              className="shrink-0 bg-amber-500 hover:bg-amber-600 disabled:opacity-60 text-white text-[13px] font-semibold px-4 py-2 rounded-xl transition-colors flex items-center gap-2"
            >
              {upgradingRole && <Spinner size="sm" light />}
              {upgradingRole ? 'Upgrading…' : 'Become an Owner'}
            </button>
          </div>
        )}

        {(user.role === 'owner' || user.role === 'both' || roleUpgraded) && (
          <div className="mb-5 bg-agri-soft-green/30 border border-agri-green/30 rounded-2xl px-5 py-4 flex items-center gap-4">
            <div className="w-10 h-10 rounded-full bg-agri-soft-green flex items-center justify-center shrink-0">
              <svg
                width="20"
                height="20"
                viewBox="0 0 24 24"
                fill="none"
                stroke="#2d6a4f"
                strokeWidth="2"
                strokeLinecap="round"
                strokeLinejoin="round"
              >
                <path d="M20 6L9 17l-5-5" />
              </svg>
            </div>
            <div className="flex-1 min-w-0">
              <p className="text-[14px] font-semibold text-agri-green">
                {roleUpgraded ? "You're now an equipment owner!" : 'Equipment Owner Account'}
              </p>
              <p className="text-[12px] text-agri-text-secondary mt-0.5">
                You can list equipment and manage bookings from the Owner Dashboard.
              </p>
            </div>
            <button
              onClick={() => navigate('/owner/dashboard')}
              className="shrink-0 bg-agri-green hover:bg-[#245234] text-white text-[13px] font-semibold px-4 py-2 rounded-xl transition-colors"
            >
              Go to Dashboard
            </button>
          </div>
        )}

        <div className="bg-white rounded-2xl border border-agri-card-border overflow-hidden">
          <div className="flex bg-agri-canvas border-b border-agri-card-border p-1.5 gap-1">
            <TabBtn
              id="personal"
              label="Personal"
              active={tab === 'personal'}
              onClick={() => setTab('personal')}
            />
            <TabBtn
              id="bank"
              label="Banking"
              active={tab === 'bank'}
              onClick={() => setTab('bank')}
            />
            <TabBtn id="kyc" label="KYC" active={tab === 'kyc'} onClick={() => setTab('kyc')} />
            <TabBtn
              id="preferences"
              label="Preferences"
              active={tab === 'preferences'}
              onClick={() => setTab('preferences')}
            />
          </div>

          <div className="p-6 space-y-4">
            {tab === 'personal' && (
              <>
                <Field label="Full Name">
                  <input
                    value={name}
                    onChange={e => setName(e.target.value)}
                    placeholder="Your full name"
                    className={inputCls}
                  />
                </Field>
                <Field label="Mobile Number">
                  <div className="flex border border-agri-muted-border rounded-xl overflow-hidden focus-within:border-agri-green transition-colors">
                    <span className="px-3.5 py-[11px] bg-agri-canvas text-agri-text-secondary text-[14px] font-medium border-r border-agri-muted-border">
                      +260
                    </span>
                    <input
                      type="tel"
                      value={phone.replace('+260', '')}
                      onChange={e => setPhone(e.target.value.replace(/\D/g, '').slice(0, 9))}
                      placeholder="9-digit number"
                      className="flex-1 px-3.5 py-[11px] bg-white text-[14px] text-agri-text-primary placeholder-agri-text-muted outline-none"
                    />
                  </div>
                </Field>
                <button
                  type="button"
                  onClick={detectLocation}
                  disabled={locating}
                  className="w-full flex items-center justify-center gap-2 border border-agri-green/40 text-agri-green text-[13px] font-semibold py-2.5 rounded-xl hover:bg-agri-soft-green/20 transition-colors disabled:opacity-60"
                >
                  {locating ? (
                    <>
                      <Spinner size="sm" />
                      <span>Detecting…</span>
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
                  <Field label="Province">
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
                  </Field>
                  <Field label="District">
                    <input
                      value={district}
                      onChange={e => setDistrict(e.target.value)}
                      placeholder="Your district"
                      className={inputCls}
                    />
                  </Field>
                </div>
                <Field label="Bio (optional)">
                  <textarea
                    value={bio}
                    onChange={e => setBio(e.target.value)}
                    rows={3}
                    placeholder="Tell equipment owners a bit about yourself and your farm…"
                    className="w-full px-3.5 py-3 border border-agri-muted-border rounded-xl bg-white text-[14px] text-agri-text-primary placeholder-agri-text-muted focus:border-agri-green focus:outline-none transition-colors resize-none"
                  />
                </Field>
              </>
            )}

            {tab === 'bank' && (
              <>
                <div className="bg-agri-soft-green/20 border border-agri-green/20 rounded-xl px-4 py-3 text-[13px] text-agri-text-secondary">
                  Add your payment details to receive rental earnings directly. Payments are in ZMW
                  (Zambian Kwacha).
                </div>
                <Field label="Mobile Money Provider">
                  <select
                    value={mobileMoneyProvider}
                    onChange={e => setMobileMoneyProvider(e.target.value)}
                    className={selectCls}
                  >
                    <option>Airtel Money</option>
                    <option>MTN Mobile Money</option>
                    <option>Zamtel Kwacha</option>
                  </select>
                </Field>
                <Field label="Mobile Money Number">
                  <div className="flex border border-agri-muted-border rounded-xl overflow-hidden focus-within:border-agri-green transition-colors">
                    <span className="px-3.5 py-[11px] bg-agri-canvas text-agri-text-secondary text-[14px] font-medium border-r border-agri-muted-border">
                      +260
                    </span>
                    <input
                      type="tel"
                      value={mobileMoney}
                      onChange={e => setMobileMoney(e.target.value.replace(/\D/g, '').slice(0, 9))}
                      placeholder="9-digit number"
                      className="flex-1 px-3.5 py-[11px] bg-white text-[14px] text-agri-text-primary placeholder-agri-text-muted outline-none"
                    />
                  </div>
                </Field>
                <div className="flex items-center gap-3">
                  <div className="flex-1 h-px bg-agri-card-border" />
                  <span className="text-[12px] text-agri-text-muted">or bank transfer</span>
                  <div className="flex-1 h-px bg-agri-card-border" />
                </div>
                <Field label="Bank Name">
                  <select
                    value={bankName}
                    onChange={e => setBankName(e.target.value)}
                    className={selectCls}
                  >
                    <option value="">Select bank</option>
                    {[
                      'Zanaco',
                      'Stanbic Bank',
                      'First National Bank',
                      'Barclays Zambia',
                      'Atlas Mara',
                      'Cavmont Bank',
                      'Indo-Zambia Bank',
                    ].map(b => (
                      <option key={b}>{b}</option>
                    ))}
                  </select>
                </Field>
                <Field label="Account Number">
                  <input
                    value={bankAccount}
                    onChange={e => setBankAccount(e.target.value)}
                    placeholder="Your account number"
                    className={inputCls}
                  />
                </Field>
                <Field label="Branch">
                  <input
                    value={bankBranch}
                    onChange={e => setBankBranch(e.target.value)}
                    placeholder="Branch name or code"
                    className={inputCls}
                  />
                </Field>
              </>
            )}

            {tab === 'kyc' && (
              <>
                <div className="bg-agri-soft-green/20 border border-agri-green/20 rounded-xl px-4 py-3 text-[13px] text-agri-text-secondary">
                  Identity verification helps build trust on the platform and is required to list
                  equipment or complete bookings over K5,000.
                </div>
                <Field label="NRC Number (National Registration Card)">
                  <input
                    value={nrcNumber}
                    onChange={e => setNrcNumber(e.target.value)}
                    placeholder="e.g. 123456/78/9"
                    className={inputCls}
                  />
                </Field>
                <Field label="Farm Title Deed / Land Permit (optional)">
                  <input
                    value={farmTitleDeed}
                    onChange={e => setFarmTitleDeed(e.target.value)}
                    placeholder="Title deed reference number"
                    className={inputCls}
                  />
                </Field>
                <div className="bg-agri-canvas border border-agri-card-border rounded-xl p-4">
                  <p className="text-[13px] font-semibold text-agri-text-primary mb-2">
                    Upload Documents
                  </p>
                  <p className="text-[12px] text-agri-text-muted mb-3">
                    Upload a clear photo of your NRC (front and back)
                  </p>
                  <button className="w-full border-2 border-dashed border-agri-card-border hover:border-agri-green text-agri-text-muted hover:text-agri-green text-[13px] font-medium py-6 rounded-xl transition-colors">
                    + Upload NRC Photo
                  </button>
                </div>
              </>
            )}

            {tab === 'preferences' && (
              <>
                <Field label="Language">
                  <select
                    value={language}
                    onChange={e => setLanguage(e.target.value)}
                    className={selectCls}
                  >
                    {LANGUAGES.map(l => (
                      <option key={l}>{l}</option>
                    ))}
                  </select>
                </Field>
                <Field label="Farm Size">
                  <select
                    value={farmSize}
                    onChange={e => setFarmSize(e.target.value)}
                    className={selectCls}
                  >
                    <option value="">Select size</option>
                    {FARM_SIZES.map(s => (
                      <option key={s}>{s}</option>
                    ))}
                  </select>
                </Field>
                <div className="space-y-2.5">
                  <p className="text-[12px] font-semibold text-agri-text-secondary uppercase tracking-wide">
                    Notifications
                  </p>
                  {[
                    ['Booking updates via SMS', true],
                    ['New messages', true],
                    ['Promotional offers', false],
                  ].map(([label, defaultOn]) => (
                    <label
                      key={label as string}
                      className="flex items-center justify-between cursor-pointer py-1"
                    >
                      <span className="text-[14px] text-agri-text-primary">{label as string}</span>
                      <div
                        className={`w-10 h-5.5 rounded-full ${defaultOn ? 'bg-agri-green' : 'bg-agri-card-border'} relative transition-colors`}
                        style={{ height: '22px', width: '40px' }}
                      >
                        <span
                          className={`absolute top-0.5 ${defaultOn ? 'right-0.5' : 'left-0.5'} w-4.5 h-4.5 bg-white rounded-full shadow transition-all`}
                          style={{
                            width: '18px',
                            height: '18px',
                            top: '2px',
                            left: defaultOn ? '20px' : '2px',
                          }}
                        />
                      </div>
                    </label>
                  ))}
                </div>
              </>
            )}

            <div className="pt-2 flex items-center gap-3">
              <button
                onClick={handleSave}
                disabled={saving}
                className="flex-1 bg-agri-green hover:bg-[#245234] disabled:opacity-60 text-white font-semibold py-3 rounded-xl transition-colors flex items-center justify-center gap-2"
              >
                {saving && <Spinner size="sm" light />}
                {saving ? 'Saving…' : saved ? '✓ Saved!' : 'Save Changes'}
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}
