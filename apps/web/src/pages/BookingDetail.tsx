import { useNavigate } from 'react-router-dom'
import { useState } from 'react'

const CHECKS = [
  'Equipment condition verified',
  'All attachments present',
  'Fuel level checked',
  'Engine hours recorded',
  'Digital contract signed',
]

export function BookingDetail() {
  const navigate = useNavigate()
  const [checks, setChecks] = useState(CHECKS.map((_, i) => i < 3))

  function toggleCheck(i: number) {
    setChecks(prev => prev.map((v, idx) => (idx === i ? !v : v)))
  }

  return (
    <div className="min-h-screen bg-agri-canvas">
      <header className="h-16 bg-white border-b border-agri-card-border flex items-center px-6 gap-3">
        <button
          onClick={() => navigate('/bookings')}
          className="flex items-center gap-2 text-agri-text-secondary hover:text-agri-text-primary transition-colors"
        >
          <svg
            width="16"
            height="16"
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth="2"
          >
            <path d="M19 12H5m7-7-7 7 7 7" />
          </svg>
          <span className="text-[14px] font-medium">My Bookings</span>
        </button>
      </header>

      <div className="max-w-[1100px] mx-auto px-6 py-8 grid grid-cols-1 lg:grid-cols-[1fr_330px] gap-8">
        <div className="space-y-5">
          {/* Equipment strip */}
          <div className="bg-white rounded-2xl border border-agri-card-border p-5 flex gap-4">
            <div
              className="w-[130px] h-20 rounded-xl shrink-0"
              style={{ background: 'linear-gradient(135deg, #122A1C, #2D6B45)' }}
            />
            <div className="flex-1">
              <div className="flex justify-between">
                <div>
                  <h2 className="font-sora font-bold text-[16px] text-agri-text-primary">
                    Mahindra 575 DI
                  </h2>
                  <p className="text-[12px] text-agri-text-muted">42 HP · 2021 · Gurpreet Singh</p>
                </div>
                <span className="bg-[rgba(34,165,93,0.15)] text-agri-success text-[11px] font-bold px-2.5 py-1 rounded-badge self-start">
                  Active
                </span>
              </div>
              <p className="text-[12px] text-agri-text-secondary mt-2">
                Jun 14–18, 2026 · 4 days · Ludhiana, PB
              </p>
            </div>
          </div>

          {/* Status timeline */}
          <div className="bg-white rounded-2xl border border-agri-card-border p-5">
            <div className="flex items-center gap-3">
              {['Confirmed', 'Picked Up', 'In Use', 'Returned'].map((stage, i) => (
                <div key={stage} className="flex-1 flex flex-col items-center last:flex-none">
                  <div
                    className={`w-9 h-9 rounded-full flex items-center justify-center text-[12px] font-bold border-2 ${i < 3 ? 'bg-agri-green border-agri-green text-white' : 'bg-white border-agri-card-border text-agri-text-muted'}`}
                  >
                    {i < 2 ? '✓' : i === 2 ? '●' : i + 1}
                  </div>
                  <span
                    className={`text-[11px] mt-1 font-medium ${i === 2 ? 'text-agri-amber' : i < 2 ? 'text-agri-success' : 'text-agri-text-muted'}`}
                  >
                    {stage}
                  </span>
                  {i < 3 && (
                    <div
                      className={`absolute translate-x-[60px] h-0.5 w-[80px] ${i < 2 ? 'bg-agri-green' : 'bg-agri-card-border'}`}
                    />
                  )}
                </div>
              ))}
            </div>
          </div>

          {/* GPS placeholder */}
          <div className="bg-white rounded-2xl border border-agri-card-border overflow-hidden">
            <div className="flex items-center justify-between px-5 py-4 border-b border-agri-card-border">
              <h3 className="font-sora font-bold text-[15px] text-agri-text-primary">
                Live GPS Tracking
              </h3>
              <span className="flex items-center gap-1.5 text-agri-success text-[12px] font-semibold">
                <span className="w-2 h-2 rounded-full bg-agri-success animate-pulse" /> Tracking
                Active
              </span>
            </div>
            <div className="h-[190px] bg-[#F0F4F0] relative flex items-center justify-center">
              <svg className="absolute inset-0 w-full h-full opacity-20" viewBox="0 0 400 190">
                {[0, 1, 2, 3, 4, 5].map(i => (
                  <line
                    key={i}
                    x1={i * 70}
                    y1="0"
                    x2={i * 70}
                    y2="190"
                    stroke="#2D5C40"
                    strokeWidth="1"
                  />
                ))}
                {[0, 1, 2, 3, 4].map(i => (
                  <line
                    key={i}
                    x1="0"
                    y1={i * 48}
                    x2="400"
                    y2={i * 48}
                    stroke="#2D5C40"
                    strokeWidth="1"
                  />
                ))}
              </svg>
              <div className="w-4 h-4 rounded-full bg-agri-amber shadow-lg shadow-agri-amber/50 relative z-10 animate-pulse" />
              <div className="absolute bottom-3 left-3 bg-white/90 rounded-xl px-3 py-1.5 text-[11px] text-agri-text-secondary font-medium">
                30.90°N, 75.85°E
              </div>
              <div className="absolute bottom-3 right-3 bg-white/90 rounded-xl px-3 py-1.5 text-[11px] text-agri-text-muted">
                Updated 2 min ago
              </div>
            </div>
            <div className="grid grid-cols-3 divide-x divide-agri-card-border border-t border-agri-card-border">
              {[
                ['Speed', '12 km/h'],
                ['Area Covered', '3.4 acres'],
                ['Geo-fence', 'Inside ✓'],
              ].map(([label, val]) => (
                <div key={label} className="px-4 py-3 text-center">
                  <p className="text-[10px] font-semibold text-agri-text-muted uppercase tracking-wide">
                    {label}
                  </p>
                  <p className="font-sora font-bold text-[14px] text-agri-text-primary mt-0.5">
                    {val}
                  </p>
                </div>
              ))}
            </div>
          </div>

          {/* Handover checklist */}
          <div className="bg-white rounded-2xl border border-agri-card-border p-5">
            <h3 className="font-sora font-bold text-[15px] text-agri-text-primary mb-4">
              Digital Handover Checklist
            </h3>
            <div className="space-y-2">
              {CHECKS.map((item, i) => (
                <label
                  key={item}
                  className="flex items-center gap-3 bg-[#F9F7F3] rounded-xl p-3 cursor-pointer"
                >
                  <input
                    type="checkbox"
                    checked={checks[i]}
                    onChange={() => toggleCheck(i)}
                    className="w-4 h-4 rounded accent-agri-green"
                  />
                  <span
                    className={`text-[13px] ${checks[i] ? 'text-agri-text-primary line-through text-agri-text-muted' : 'text-agri-text-primary'}`}
                  >
                    {item}
                  </span>
                </label>
              ))}
            </div>
            <button className="mt-4 w-full border-2 border-dashed border-agri-card-border hover:border-agri-green text-agri-text-muted hover:text-agri-green text-[13px] font-medium py-3 rounded-xl transition-colors">
              + Add Photo Evidence
            </button>
          </div>
        </div>

        {/* Right */}
        <div className="space-y-4">
          {/* Escrow */}
          <div className="bg-agri-green rounded-2xl p-5 text-white">
            <p className="text-white/70 text-[12px] font-semibold uppercase tracking-wide mb-1">
              Escrow
            </p>
            <p className="font-sora font-extrabold text-[28px]">₹6,000</p>
            <div className="mt-3 h-2 bg-white/20 rounded-full">
              <div className="h-2 bg-white rounded-full" style={{ width: '75%' }} />
            </div>
            <p className="text-white/60 text-[12px] mt-2">Released after verified return</p>
          </div>

          {/* Payment receipt */}
          <div className="bg-white rounded-2xl border border-agri-card-border p-5">
            <h3 className="font-sora font-bold text-[14px] text-agri-text-primary mb-3">
              Payment Receipt
            </h3>
            <div className="space-y-2">
              {[
                ['Base rate (4d)', '₹4,800'],
                ['Transport (20km)', '₹240'],
                ['Insurance', '₹144'],
                ['Damage waiver', '₹800'],
                ['Surge (15%)', '₹837'],
                ['Discount (5%)', '-₹279'],
                ['Total', '₹6,542'],
              ].map(([k, v], i) => (
                <div
                  key={k}
                  className={`flex justify-between text-[13px] ${i === 6 ? 'border-t border-agri-card-border pt-2 font-bold' : ''}`}
                >
                  <span className={i === 6 ? 'text-agri-text-primary' : 'text-agri-text-muted'}>
                    {k}
                  </span>
                  <span
                    className={i === 6 ? 'text-agri-green font-sora' : 'text-agri-text-secondary'}
                  >
                    {v}
                  </span>
                </div>
              ))}
            </div>
          </div>

          {/* Owner contact */}
          <div className="bg-white rounded-2xl border border-agri-card-border p-5">
            <div className="flex items-center gap-3 mb-4">
              <div className="w-10 h-10 rounded-full bg-agri-green flex items-center justify-center text-white font-bold">
                G
              </div>
              <div>
                <p className="font-sora font-bold text-[14px] text-agri-text-primary">
                  Gurpreet Singh
                </p>
                <p className="text-[12px] text-agri-text-muted">⭐ 4.9 · Owner</p>
              </div>
            </div>
            <div className="grid grid-cols-2 gap-2">
              <button className="bg-agri-soft-green text-agri-green font-semibold text-[13px] py-2 rounded-xl hover:bg-agri-soft-green/80 transition-colors">
                Message
              </button>
              <button className="bg-agri-canvas text-agri-text-secondary font-semibold text-[13px] py-2 rounded-xl hover:bg-agri-card-border transition-colors">
                Call
              </button>
            </div>
          </div>

          {/* Dispute */}
          <button className="w-full py-3 border-2 border-agri-error text-agri-error font-semibold rounded-xl text-[13px] hover:bg-red-50 transition-colors">
            Raise Dispute
          </button>
        </div>
      </div>
    </div>
  )
}
