import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { useAuth } from '../context/AuthContext'

type Tab = 'personal' | 'bank' | 'kyc' | 'preferences'

const STATES = ['Punjab', 'Maharashtra', 'Uttar Pradesh', 'Haryana', 'Rajasthan', 'Madhya Pradesh']
const LANGUAGES = ['English', 'हिंदी', 'ਪੰਜਾਬੀ', 'मराठी']
const FARM_SIZES = ['< 1 acre', '1–5 acres', '5–20 acres', '20+ acres']

export function Profile() {
  const navigate = useNavigate()
  const { user, logout } = useAuth()
  const [tab, setTab] = useState<Tab>('personal')
  const [lang, setLang] = useState('English')
  const [farmSize, setFarmSize] = useState('5–20 acres')

  async function handleLogout() {
    await logout()
    navigate('/')
  }

  return (
    <div className="min-h-screen bg-agri-canvas py-8 px-6">
      <div className="max-w-[1000px] mx-auto">
        <h1 className="font-sora font-bold text-[24px] text-agri-text-primary mb-6">
          Profile & Settings
        </h1>
        <div className="grid md:grid-cols-[280px_1fr] gap-6">
          {/* Left card */}
          <div className="bg-white rounded-2xl border border-agri-card-border p-6">
            <div className="text-center mb-5">
              <div className="w-20 h-20 rounded-full bg-agri-green flex items-center justify-center text-white font-sora font-bold text-[28px] mx-auto mb-3">
                {(user?.name || 'U')[0].toUpperCase()}
              </div>
              <h2 className="font-sora font-bold text-[17px] text-agri-text-primary">
                {user?.name || 'Farmer'}
              </h2>
              <p className="text-[13px] text-agri-text-muted">Equipment Owner · Punjab</p>
              <div className="flex flex-wrap gap-1.5 justify-center mt-2">
                <span className="bg-agri-soft-green text-agri-green text-[11px] font-bold px-2 py-0.5 rounded-full">
                  ✓ Aadhaar
                </span>
                <span className="bg-agri-soft-green text-agri-green text-[11px] font-bold px-2 py-0.5 rounded-full">
                  ✓ KYC Done
                </span>
              </div>
            </div>
            <button className="w-full text-[12px] font-semibold text-agri-green border border-agri-green/30 py-2 rounded-xl hover:bg-agri-soft-green transition-colors mb-5">
              Edit Photo
            </button>
            <div className="space-y-2 mb-6">
              {[
                ['Total Bookings', '18'],
                ['Member Since', 'Mar 2024'],
                ['Total Spent', '₹38,500'],
                ['Avg Rating Given', '4.7 ★'],
              ].map(([k, v]) => (
                <div key={k} className="flex justify-between text-[13px]">
                  <span className="text-agri-text-muted">{k}</span>
                  <span className="font-semibold text-agri-text-primary">{v}</span>
                </div>
              ))}
            </div>
            <button
              onClick={handleLogout}
              className="w-full py-2.5 border-2 border-agri-error text-agri-error font-semibold text-[13px] rounded-xl hover:bg-red-50 transition-colors"
            >
              Sign Out
            </button>
          </div>

          {/* Right panel */}
          <div className="bg-white rounded-2xl border border-agri-card-border overflow-hidden">
            {/* Tabs */}
            <div className="flex border-b border-agri-card-border">
              {(
                [
                  ['personal', 'Personal Info'],
                  ['bank', 'Bank Details'],
                  ['kyc', 'KYC Status'],
                  ['preferences', 'Preferences'],
                ] as [Tab, string][]
              ).map(([t, label]) => (
                <button
                  key={t}
                  onClick={() => setTab(t)}
                  className={`flex-1 py-3.5 text-[13px] font-semibold transition-colors border-b-2 ${tab === t ? 'border-agri-green text-agri-green' : 'border-transparent text-agri-text-secondary hover:text-agri-text-primary'}`}
                >
                  {label}
                </button>
              ))}
            </div>

            <div className="p-6">
              {tab === 'personal' && (
                <div className="space-y-4">
                  <div className="grid grid-cols-2 gap-4">
                    <PField label="Full Name">
                      <input
                        type="text"
                        defaultValue={user?.name || ''}
                        placeholder="Your name"
                        className="w-full px-3.5 py-[11px] border border-agri-muted-border rounded-xl bg-white text-[14px] focus:border-agri-green focus:outline-none"
                      />
                    </PField>
                    <PField label="Mobile">
                      <input
                        type="tel"
                        defaultValue={user?.phone || ''}
                        className="w-full px-3.5 py-[11px] border border-agri-muted-border rounded-xl bg-white text-[14px] focus:border-agri-green focus:outline-none"
                      />
                    </PField>
                    <PField label="State">
                      <select className="w-full px-3.5 py-[11px] border border-agri-muted-border rounded-xl bg-white text-[14px] focus:border-agri-green focus:outline-none">
                        {STATES.map(s => (
                          <option key={s}>{s}</option>
                        ))}
                      </select>
                    </PField>
                    <PField label="District">
                      <input
                        type="text"
                        defaultValue="Ludhiana"
                        className="w-full px-3.5 py-[11px] border border-agri-muted-border rounded-xl bg-white text-[14px] focus:border-agri-green focus:outline-none"
                      />
                    </PField>
                  </div>
                  <div>
                    <label className="text-[12px] font-semibold text-agri-text-secondary uppercase tracking-wide mb-2 block">
                      Farm Size
                    </label>
                    <div className="grid grid-cols-4 gap-2">
                      {FARM_SIZES.map(s => (
                        <button
                          key={s}
                          onClick={() => setFarmSize(s)}
                          className={`py-2 text-[12px] font-semibold rounded-xl border transition-all ${farmSize === s ? 'bg-agri-green text-white border-agri-green' : 'bg-white text-agri-text-secondary border-agri-card-border hover:border-agri-green/40'}`}
                        >
                          {s}
                        </button>
                      ))}
                    </div>
                  </div>
                  <button className="bg-agri-green hover:bg-[#245234] text-white font-semibold px-6 py-2.5 rounded-xl transition-colors">
                    Save Changes
                  </button>
                </div>
              )}

              {tab === 'bank' && (
                <div className="space-y-4">
                  <div className="bg-agri-soft-green rounded-xl p-4 text-[13px] text-agri-green mb-2">
                    Bank details are encrypted and used only for payouts.
                  </div>
                  <div className="grid grid-cols-2 gap-4">
                    <PField label="Account Holder Name">
                      <input
                        type="text"
                        placeholder="As per bank records"
                        className="w-full px-3.5 py-[11px] border border-agri-muted-border rounded-xl bg-white text-[14px] focus:border-agri-green focus:outline-none"
                      />
                    </PField>
                    <PField label="Account Number">
                      <input
                        type="text"
                        placeholder="Account number"
                        className="w-full px-3.5 py-[11px] border border-agri-muted-border rounded-xl bg-white text-[14px] focus:border-agri-green focus:outline-none"
                      />
                    </PField>
                    <PField label="IFSC Code">
                      <input
                        type="text"
                        placeholder="e.g. SBIN0001234"
                        className="w-full px-3.5 py-[11px] border border-agri-muted-border rounded-xl bg-white text-[14px] focus:border-agri-green focus:outline-none"
                      />
                    </PField>
                    <PField label="Bank Name">
                      <input
                        type="text"
                        placeholder="e.g. State Bank of India"
                        className="w-full px-3.5 py-[11px] border border-agri-muted-border rounded-xl bg-white text-[14px] focus:border-agri-green focus:outline-none"
                      />
                    </PField>
                    <PField label="UPI ID">
                      <input
                        type="text"
                        placeholder="yourname@upi"
                        className="w-full px-3.5 py-[11px] border border-agri-muted-border rounded-xl bg-white text-[14px] focus:border-agri-green focus:outline-none"
                      />
                    </PField>
                  </div>
                  <button className="bg-agri-green hover:bg-[#245234] text-white font-semibold px-6 py-2.5 rounded-xl transition-colors">
                    Save Bank Details
                  </button>
                </div>
              )}

              {tab === 'kyc' && (
                <div>
                  <div className="bg-agri-soft-green rounded-xl p-4 flex items-center gap-3 mb-5">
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
                    <span className="text-agri-success font-semibold">
                      KYC Verified — your account is fully verified
                    </span>
                  </div>
                  <div className="space-y-3">
                    {[
                      { doc: 'Aadhaar', status: 'Verified', amber: false },
                      { doc: 'Farm Land Record', status: 'Verified', amber: false },
                      { doc: 'PAN Card', status: 'Pending', amber: true },
                    ].map(item => (
                      <div
                        key={item.doc}
                        className="flex items-center gap-4 p-4 rounded-xl border border-agri-card-border"
                      >
                        <div className="flex-1">
                          <p className="text-[14px] font-semibold text-agri-text-primary">
                            {item.doc}
                          </p>
                          <p
                            className={`text-[12px] font-semibold ${item.amber ? 'text-agri-amber' : 'text-agri-success'}`}
                          >
                            {item.status}
                          </p>
                        </div>
                        {item.amber && (
                          <div className="flex items-center gap-2">
                            <span className="text-[11px] text-agri-amber bg-agri-warning px-2 py-1 rounded-lg">
                              Upload required
                            </span>
                            <button className="bg-agri-amber text-white text-[12px] font-semibold px-3 py-1.5 rounded-lg hover:bg-[#B8700A] transition-colors">
                              Upload Now
                            </button>
                          </div>
                        )}
                        {!item.amber && (
                          <svg
                            width="18"
                            height="18"
                            viewBox="0 0 24 24"
                            fill="none"
                            stroke="#22A55D"
                            strokeWidth="2.5"
                          >
                            <path d="M22 11.08V12a10 10 0 11-5.93-9.14" />
                            <polyline points="22 4 12 14.01 9 11.01" />
                          </svg>
                        )}
                      </div>
                    ))}
                  </div>
                </div>
              )}

              {tab === 'preferences' && (
                <div className="space-y-5">
                  <div>
                    <p className="text-[14px] font-semibold text-agri-text-primary mb-3">
                      Notifications
                    </p>
                    <div className="space-y-2">
                      {[
                        'Booking confirmations',
                        'Payment updates',
                        'Equipment nearby alerts',
                        'Promotional offers',
                      ].map(opt => (
                        <label key={opt} className="flex items-center gap-3 py-2 cursor-pointer">
                          <input
                            type="checkbox"
                            defaultChecked={opt !== 'Promotional offers'}
                            className="accent-agri-green w-4 h-4"
                          />
                          <span className="text-[14px] text-agri-text-secondary">{opt}</span>
                        </label>
                      ))}
                    </div>
                  </div>
                  <div>
                    <p className="text-[14px] font-semibold text-agri-text-primary mb-3">
                      Language
                    </p>
                    <div className="grid grid-cols-4 gap-2">
                      {LANGUAGES.map(l => (
                        <button
                          key={l}
                          onClick={() => setLang(l)}
                          className={`py-2 text-[13px] font-semibold rounded-xl border transition-all ${lang === l ? 'bg-agri-green text-white border-agri-green' : 'bg-white text-agri-text-secondary border-agri-card-border hover:border-agri-green/40'}`}
                        >
                          {l}
                        </button>
                      ))}
                    </div>
                  </div>
                  <div className="flex items-center justify-between py-2">
                    <span className="text-[14px] font-semibold text-agri-text-primary">
                      Dark Mode
                    </span>
                    <button className="w-12 h-6 bg-agri-card-border rounded-full relative transition-colors">
                      <span className="w-5 h-5 bg-white rounded-full absolute top-0.5 left-0.5 shadow-sm" />
                    </button>
                  </div>
                </div>
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}

function PField({ label, children }: { label: string; children: React.ReactNode }) {
  return (
    <div>
      <label className="text-[12px] font-semibold text-agri-text-secondary uppercase tracking-wide mb-1.5 block">
        {label}
      </label>
      {children}
    </div>
  )
}
