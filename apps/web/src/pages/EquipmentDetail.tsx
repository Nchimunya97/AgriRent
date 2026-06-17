import { useState, useEffect } from 'react'
import { useParams, useNavigate, Link } from 'react-router-dom'
import { useAuth } from '../context/AuthContext'
import { getEquipment } from '../services/equipmentService'
import { createBooking } from '../services/bookingService'
import type { EquipmentDoc } from '../lib/types'
import { Timestamp } from 'firebase/firestore'

type DurationUnit = 'day' | 'week'
type BookingStep = 0 | 1 | 2

const DURATION_MAX: Record<DurationUnit, number> = { day: 30, week: 8 }

function StarIcon({ filled = true }: { filled?: boolean }) {
  return (
    <svg width="13" height="13" viewBox="0 0 12 12" fill={filled ? '#D4810A' : '#E5E0D5'}>
      <path d="M6 1l1.4 2.9 3.1.4-2.3 2.2.6 3.1L6 8.1 3.2 9.6l.6-3.1L1.5 4.3l3.1-.4L6 1z" />
    </svg>
  )
}

function CostRow({
  label,
  value,
  accent,
  success,
}: {
  label: string
  value: number
  accent?: boolean
  success?: boolean
}) {
  return (
    <div className="flex justify-between text-[12px]">
      <span
        className={
          accent ? 'text-agri-amber' : success ? 'text-agri-success' : 'text-agri-text-muted'
        }
      >
        {label}
      </span>
      <span
        className={`font-medium ${accent ? 'text-agri-amber' : success ? 'text-agri-success' : 'text-agri-text-secondary'}`}
      >
        {value < 0 ? '-' : ''}K{Math.abs(value).toLocaleString()}
      </span>
    </div>
  )
}

function BookingCalculator({ equipment }: { equipment: EquipmentDoc }) {
  const navigate = useNavigate()
  const { user } = useAuth()
  const [step, setStep] = useState<BookingStep>(0)
  const [unit, setUnit] = useState<DurationUnit>('day')
  const [duration, setDuration] = useState(3)
  const [distanceKm, setDistanceKm] = useState(20)
  const [operator, setOperator] = useState(false)
  const [damageWaiver, setDamageWaiver] = useState(false)
  const [fuel, setFuel] = useState(false)
  const [bookingId, setBookingId] = useState('')
  const [submitting, setSubmitting] = useState(false)

  const durationDays = unit === 'day' ? duration : duration * 7
  const baseTotal = equipment.pricePerDay * Math.max(durationDays, 1)
  const transportFee = distanceKm * 2
  const insurance = baseTotal * 0.03
  const addOns =
    (operator ? 150 * durationDays : 0) +
    (damageWaiver ? 50 * durationDays : 0) +
    (fuel ? 100 * durationDays : 0)
  const subtotal = baseTotal + transportFee + insurance + addOns
  const surge = subtotal * (equipment.surgeRate || 0)
  const discountRate = durationDays >= 7 ? 0.1 : durationDays >= 3 ? 0.05 : 0
  const discount = subtotal * discountRate
  const grandTotal = Math.round(subtotal + surge - discount)

  async function handleConfirm() {
    if (!user) {
      navigate('/signin')
      return
    }
    setSubmitting(true)
    try {
      const now = new Date()
      const end = new Date(now.getTime() + durationDays * 86400000)
      const id = await createBooking({
        equipmentId: equipment.id,
        equipmentName: equipment.name,
        equipmentGradient: equipment.gradient || 'linear-gradient(135deg, #122A1C, #2D6B45)',
        renterId: user.uid,
        renterName: user.name || 'Farmer',
        ownerId: equipment.ownerId,
        ownerName: equipment.ownerName,
        province: equipment.province,
        district: equipment.district,
        startDate: Timestamp.fromDate(now),
        endDate: Timestamp.fromDate(end),
        days: durationDays,
        pricePerDay: equipment.pricePerDay,
        totalAmount: grandTotal,
        status: 'pending',
        paymentStatus: 'pending',
      })
      setBookingId(id)
      setStep(2)
    } finally {
      setSubmitting(false)
    }
  }

  if (step === 2)
    return (
      <div className="bg-white rounded-2xl border border-agri-card-border p-6 text-center">
        <div className="w-16 h-16 rounded-full bg-agri-soft-green flex items-center justify-center mx-auto mb-4">
          <svg
            width="28"
            height="28"
            viewBox="0 0 24 24"
            fill="none"
            stroke="#22A55D"
            strokeWidth="2.5"
          >
            <path d="M22 11.08V12a10 10 0 11-5.93-9.14" />
            <polyline points="22 4 12 14.01 9 11.01" />
          </svg>
        </div>
        <h3 className="font-sora font-bold text-[20px] text-agri-text-primary mb-1">
          Booking Requested!
        </h3>
        <p className="text-agri-text-secondary text-[13px] mb-4">Waiting for owner confirmation</p>
        <div className="bg-agri-canvas rounded-xl p-4 mb-4 text-left">
          <div className="flex justify-between text-[13px] mb-1">
            <span className="text-agri-text-muted">Booking ID</span>
            <span className="font-mono font-medium text-agri-text-primary">
              {bookingId.slice(0, 8).toUpperCase()}
            </span>
          </div>
          <div className="flex justify-between text-[13px]">
            <span className="text-agri-text-muted">Total</span>
            <span className="font-sora font-bold text-agri-green">
              K{grandTotal.toLocaleString()}
            </span>
          </div>
        </div>
        <button
          onClick={() => navigate('/bookings')}
          className="w-full bg-agri-green hover:bg-[#245234] text-white font-semibold py-3 rounded-xl transition-colors"
        >
          View My Bookings
        </button>
      </div>
    )

  if (step === 1)
    return (
      <div className="bg-white rounded-2xl border border-agri-card-border p-6">
        <h3 className="font-sora font-bold text-[17px] text-agri-text-primary mb-4">
          Confirm Booking
        </h3>
        <div className="space-y-2 mb-4">
          {[
            ['Equipment', equipment.name],
            ['Duration', `${duration} ${unit}${duration > 1 ? 's' : ''}`],
            ['Transport', `${distanceKm} km`],
            [
              'Add-ons',
              [operator && 'Operator', damageWaiver && 'Damage Waiver', fuel && 'Fuel']
                .filter(Boolean)
                .join(', ') || 'None',
            ],
          ].map(([k, v]) => (
            <div key={k} className="flex justify-between text-[13px]">
              <span className="text-agri-text-muted">{k}</span>
              <span className="font-medium text-agri-text-primary">{v}</span>
            </div>
          ))}
          <div className="border-t border-agri-card-border pt-2 mt-2 flex justify-between">
            <span className="font-sora font-bold text-[15px] text-agri-text-primary">Total</span>
            <span className="font-sora font-bold text-[18px] text-agri-green">
              K{grandTotal.toLocaleString()}
            </span>
          </div>
        </div>
        <div className="bg-agri-warning rounded-xl p-3 mb-4 text-[12px] text-agri-amber">
          🔒 K{grandTotal.toLocaleString()} will be held in escrow and released after successful
          return.
        </div>
        <button
          onClick={handleConfirm}
          disabled={submitting}
          className="w-full bg-agri-amber hover:bg-[#B8700A] text-white font-semibold py-3 rounded-xl transition-colors disabled:opacity-50 mb-2"
        >
          {submitting ? 'Submitting…' : 'Confirm & Pay'}
        </button>
        <button
          onClick={() => setStep(0)}
          className="w-full text-agri-text-secondary text-[13px] hover:text-agri-text-primary transition-colors"
        >
          ← Edit Booking
        </button>
      </div>
    )

  return (
    <div className="bg-white rounded-2xl border border-agri-card-border p-6">
      <div className="flex items-start justify-between mb-4">
        <div>
          <span className="font-sora font-bold text-[20px] text-agri-text-primary">
            K{equipment.pricePerDay.toLocaleString()}
          </span>
          <span className="text-[13px] text-agri-text-muted">/day</span>
        </div>
        {(equipment.surgeRate || 0) > 0 && (
          <span className="bg-agri-warning text-agri-amber text-[11px] font-bold px-2.5 py-1 rounded-badge">
            ↑ {Math.round((equipment.surgeRate || 0) * 100)}% Harvest Surge
          </span>
        )}
      </div>

      <div className="flex bg-agri-canvas border border-agri-card-border rounded-xl p-1 mb-4">
        {(['day', 'week'] as DurationUnit[]).map(u => (
          <button
            key={u}
            onClick={() => {
              setUnit(u)
              setDuration(u === 'day' ? 3 : 1)
            }}
            className={`flex-1 py-1.5 text-[12px] font-semibold rounded-[10px] capitalize transition-all ${
              unit === u
                ? 'bg-white text-agri-text-primary shadow-sm'
                : 'text-agri-text-muted hover:text-agri-text-secondary'
            }`}
          >
            {u}s
          </button>
        ))}
      </div>

      <div className="mb-4">
        <div className="flex justify-between text-[12px] text-agri-text-muted mb-2">
          <span>Duration</span>
          <span className="font-semibold text-agri-text-primary">
            {duration} {unit}
            {duration > 1 ? 's' : ''}
          </span>
        </div>
        <input
          type="range"
          min={1}
          max={DURATION_MAX[unit]}
          value={duration}
          onChange={e => setDuration(Number(e.target.value))}
          className="w-full"
        />
      </div>

      <div className="mb-4">
        <div className="flex justify-between text-[12px] text-agri-text-muted mb-2">
          <span>Transport Distance</span>
          <span className="font-semibold text-agri-text-primary">{distanceKm} km</span>
        </div>
        <input
          type="range"
          min={0}
          max={200}
          value={distanceKm}
          onChange={e => setDistanceKm(Number(e.target.value))}
          className="w-full"
        />
      </div>

      <div className="mb-4">
        <p className="text-[12px] font-semibold text-agri-text-muted uppercase tracking-wide mb-2">
          Add-ons
        </p>
        <div className="space-y-2">
          {[
            {
              key: 'operator',
              label: 'Trained Operator',
              price: 150,
              value: operator,
              set: setOperator,
            },
            {
              key: 'waiver',
              label: 'Damage Waiver',
              price: 50,
              value: damageWaiver,
              set: setDamageWaiver,
            },
            { key: 'fuel', label: 'Fuel Package', price: 100, value: fuel, set: setFuel },
          ].map(addon => (
            <label key={addon.key} className="flex items-center gap-3 cursor-pointer">
              <input
                type="checkbox"
                checked={addon.value}
                onChange={e => addon.set(e.target.checked)}
                className="w-4 h-4 rounded border-agri-muted-border accent-agri-green"
              />
              <span className="text-[13px] text-agri-text-secondary flex-1">{addon.label}</span>
              <span className="text-[12px] text-agri-text-muted">+K{addon.price}/day</span>
            </label>
          ))}
        </div>
      </div>

      <div className="bg-agri-canvas rounded-xl p-4 mb-4 space-y-1.5">
        <CostRow label="Base rate" value={Math.round(baseTotal)} />
        <CostRow label={`Transport (${distanceKm}km × K2)`} value={transportFee} />
        <CostRow label="Insurance (3%)" value={Math.round(insurance)} />
        {operator && <CostRow label="Operator" value={Math.round(150 * durationDays)} />}
        {damageWaiver && <CostRow label="Damage waiver" value={Math.round(50 * durationDays)} />}
        {fuel && <CostRow label="Fuel package" value={Math.round(100 * durationDays)} />}
        {(equipment.surgeRate || 0) > 0 && (
          <CostRow
            label={`Harvest surge (+${Math.round((equipment.surgeRate || 0) * 100)}%)`}
            value={Math.round(surge)}
            accent
          />
        )}
        {discountRate > 0 && (
          <CostRow
            label={`Multi-day discount (-${Math.round(discountRate * 100)}%)`}
            value={-Math.round(discount)}
            success
          />
        )}
        <div className="border-t border-agri-card-border pt-2 mt-2 flex justify-between items-center">
          <span className="font-sora font-bold text-[14px] text-agri-text-primary">Total</span>
          <span className="font-sora font-extrabold text-[24px] text-agri-green">
            K{grandTotal.toLocaleString()}
          </span>
        </div>
      </div>

      <button
        onClick={() => (user ? setStep(1) : navigate('/signin'))}
        className="w-full bg-agri-green hover:bg-[#245234] text-white font-semibold py-3.5 rounded-xl transition-colors"
      >
        Book Now — K{grandTotal.toLocaleString()}
      </button>
    </div>
  )
}

export function EquipmentDetail() {
  const { id } = useParams<{ id: string }>()
  const navigate = useNavigate()
  const [equipment, setEquipment] = useState<EquipmentDoc | null>(null)
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    if (!id) return
    getEquipment(id).then(data => {
      setEquipment(data)
      setLoading(false)
    })
  }, [id])

  if (loading)
    return (
      <div className="min-h-screen bg-agri-canvas flex items-center justify-center">
        <div className="w-8 h-8 border-2 border-agri-green border-t-transparent rounded-full animate-spin" />
      </div>
    )

  if (!equipment)
    return (
      <div className="min-h-screen bg-agri-canvas flex flex-col items-center justify-center gap-4">
        <p className="font-sora font-bold text-[20px] text-agri-text-primary">
          Equipment not found
        </p>
        <button
          onClick={() => navigate('/search')}
          className="bg-agri-green text-white px-6 py-2.5 rounded-xl font-semibold"
        >
          Browse Equipment
        </button>
      </div>
    )

  const stars = Math.round(equipment.rating)
  const gradient = equipment.gradient || 'linear-gradient(135deg, #122A1C, #2D6B45)'

  return (
    <div className="min-h-screen bg-agri-canvas">
      <header className="h-16 sticky top-0 z-50 bg-white border-b border-agri-card-border flex items-center px-6 gap-4">
        <button
          onClick={() => navigate(-1)}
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
          <span className="text-[14px] font-medium">Back</span>
        </button>
        <div className="flex-1" />
        <Link to="/" className="flex items-center gap-2 no-underline">
          <div className="w-7 h-7 rounded-lg bg-agri-green flex items-center justify-center">
            <span className="text-white font-sora font-bold text-xs">AR</span>
          </div>
          <span className="font-sora font-bold text-agri-text-primary hidden sm:block">
            AgriRent
          </span>
        </Link>
      </header>

      <div className="max-w-[1200px] mx-auto px-6 py-6 grid grid-cols-1 lg:grid-cols-[1fr_378px] gap-8">
        <div>
          <div
            className="h-[370px] rounded-2xl relative overflow-hidden mb-6"
            style={{ background: gradient }}
          >
            <div className="absolute top-4 left-4 flex gap-2">
              {equipment.rating >= 4.8 && (
                <span className="bg-agri-amber text-white text-[10px] font-bold uppercase tracking-wider px-2.5 py-1 rounded-badge">
                  Top Rated
                </span>
              )}
              {equipment.ownerName && (
                <span className="bg-agri-soft-green text-agri-green text-[11px] font-semibold px-2.5 py-1 rounded-badge flex items-center gap-1">
                  ✓ KYC Verified
                </span>
              )}
            </div>
          </div>

          <div className="mb-5">
            <div className="flex items-start justify-between gap-4">
              <div>
                <h1 className="font-sora font-extrabold text-[26px] text-agri-text-primary leading-tight">
                  {equipment.name}
                </h1>
                <p className="text-agri-text-secondary text-[14px] mt-1">
                  {equipment.type} · {equipment.hp} HP · {equipment.year}
                </p>
              </div>
            </div>
          </div>

          <div className="flex items-center gap-4 mb-6">
            <div className="flex gap-0.5">
              {[1, 2, 3, 4, 5].map(i => (
                <StarIcon key={i} filled={i <= stars} />
              ))}
            </div>
            <span className="font-semibold text-agri-text-primary">
              {equipment.rating.toFixed(1)}
            </span>
            <span className="text-agri-text-muted text-[13px]">
              ({equipment.reviewCount} reviews)
            </span>
            <span className="text-agri-text-muted text-[13px]">·</span>
            <span className="text-agri-text-secondary text-[13px]">
              {equipment.district}, {equipment.province}
            </span>
          </div>

          <div className="grid grid-cols-3 gap-3 mb-6">
            {[
              ['Engine', `${equipment.hp} HP`],
              ['Year', equipment.year],
              ['Usage Hours', `${equipment.hours.toLocaleString()} hrs`],
              ['Fuel', equipment.fuel],
              ['Drive', equipment.drive],
              ['Condition', equipment.condition],
            ].map(([label, val]) => (
              <div
                key={label}
                className="bg-agri-canvas rounded-xl p-4 border border-agri-card-border"
              >
                <p className="text-[11px] font-semibold text-agri-text-muted uppercase tracking-wide mb-1">
                  {label}
                </p>
                <p className="font-sora font-bold text-[14px] text-agri-text-primary">{val}</p>
              </div>
            ))}
          </div>

          {equipment.description && (
            <div className="bg-white rounded-2xl border border-agri-card-border p-5 mb-5">
              <h3 className="font-sora font-bold text-[14px] text-agri-text-primary mb-2">
                Description
              </h3>
              <p className="text-[13px] text-agri-text-secondary leading-relaxed">
                {equipment.description}
              </p>
            </div>
          )}

          <div className="bg-white rounded-2xl border border-agri-card-border p-5 flex items-center gap-4">
            <div className="w-12 h-12 rounded-full bg-agri-green flex items-center justify-center text-white font-sora font-bold text-[16px] shrink-0">
              {equipment.ownerName[0]}
            </div>
            <div className="flex-1">
              <div className="flex items-center gap-2">
                <span className="font-sora font-bold text-[15px] text-agri-text-primary">
                  {equipment.ownerName}
                </span>
                <span className="bg-agri-soft-green text-agri-green text-[10px] font-bold px-2 py-0.5 rounded-badge">
                  Verified
                </span>
              </div>
              <p className="text-[12px] text-agri-text-muted">
                Member since {equipment.ownerSince} · ⭐ {equipment.ownerRating}
              </p>
            </div>
            <Link
              to="/messages"
              className="border border-agri-green text-agri-green font-semibold text-[13px] px-4 py-2 rounded-xl hover:bg-agri-soft-green transition-colors no-underline"
            >
              Message
            </Link>
          </div>
        </div>

        <div className="lg:sticky lg:top-[82px] self-start">
          <BookingCalculator equipment={equipment} />
        </div>
      </div>
    </div>
  )
}
