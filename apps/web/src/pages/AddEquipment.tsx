import { useState, useEffect } from 'react'
import { useNavigate, useParams } from 'react-router-dom'
import { useAuth } from '../context/AuthContext'
import {
  newEquipmentId,
  addEquipmentWithId,
  updateEquipment,
  getEquipment,
  uploadEquipmentPhoto,
  uploadEquipmentDocument,
} from '../services/equipmentService'
import { compressImage } from '../lib/image'
import { geocodeLocation } from '../lib/googleMaps'
import { PageLoader } from '../components/Spinner'

type Step = 1 | 2 | 3 | 4
type DocKey = 'ownership' | 'insurance' | 'serviceRecords'

const DOC_FIELDS: { key: DocKey; label: string; required: boolean }[] = [
  { key: 'ownership', label: 'Ownership Certificate', required: true },
  { key: 'insurance', label: 'Insurance Certificate', required: true },
  { key: 'serviceRecords', label: 'Service Records', required: false },
]

const CATEGORIES = [
  'Tractors',
  'Combine Harvesters',
  'Planters',
  'Disc Harrows',
  'Crop Sprayers',
  'Irrigation Pumps',
  'Threshers',
  'Other',
]
const BRANDS = [
  'John Deere',
  'Massey Ferguson',
  'New Holland',
  'Case IH',
  'Kubota',
  'Deutz-Fahr',
  'SAME',
  'Other',
]
const YEARS = Array.from({ length: 15 }, (_, i) => (2024 - i).toString())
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

const GRADIENTS = [
  'linear-gradient(135deg, #122A1C, #2D6B45)',
  'linear-gradient(135deg, #3D2800, #8B5A10)',
  'linear-gradient(135deg, #152035, #2D4A7C)',
  'linear-gradient(135deg, #1A2E1A, #3D6B3D)',
]

export function AddEquipment() {
  const navigate = useNavigate()
  const { user } = useAuth()
  const { id: editId } = useParams<{ id: string }>()
  const [initLoading, setInitLoading] = useState(!!editId)
  const [step, setStep] = useState<Step>(1)
  const [category, setCategory] = useState('Tractors')
  const [brand, setBrand] = useState('')
  const [model, setModel] = useState('')
  const [year, setYear] = useState('')
  const [hp, setHp] = useState('')
  const [condition, setCondition] = useState<'Excellent' | 'Good' | 'Fair'>('Excellent')
  const [province, setProvince] = useState('')
  const [district, setDistrict] = useState('')
  const [drive, setDrive] = useState<'2WD' | '4WD'>('2WD')
  const [hours, setHours] = useState('')
  const [description, setDescription] = useState('')
  const [dailyRate, setDailyRate] = useState('')
  const [deposit, setDeposit] = useState('')
  const [loading, setLoading] = useState(false)
  const [formError, setFormError] = useState('')
  const [photoFiles, setPhotoFiles] = useState<(File | null)[]>([null, null, null, null])
  const [photoPreviews, setPhotoPreviews] = useState<(string | null)[]>([null, null, null, null])
  const [uploadStatus, setUploadStatus] = useState('')
  const [docFiles, setDocFiles] = useState<Record<DocKey, File | null>>({
    ownership: null,
    insurance: null,
    serviceRecords: null,
  })
  const [docExistingUrls, setDocExistingUrls] = useState<Record<DocKey, string | null>>({
    ownership: null,
    insurance: null,
    serviceRecords: null,
  })

  useEffect(() => {
    if (!editId || !user) return
    const ownerUid = user.uid
    getEquipment(editId).then(eq => {
      if (!eq || eq.ownerId !== ownerUid) {
        navigate('/owner/dashboard')
        return
      }
      setCategory(eq.category)
      setBrand(eq.brand)
      setModel(eq.model)
      setYear(String(eq.year))
      setHp(String(eq.hp))
      setCondition(eq.condition)
      setProvince(eq.province)
      setDistrict(eq.district)
      setDrive(eq.drive === '4WD' ? '4WD' : '2WD')
      setHours(String(eq.hours))
      setDescription(eq.description)
      setDailyRate(String(eq.pricePerDay))
      setDeposit(String(eq.deposit))
      setPhotoPreviews(prev => {
        const next = [...prev]
        eq.photos.slice(0, 4).forEach((url, i) => {
          next[i] = url
        })
        return next
      })
      setDocExistingUrls({
        ownership: eq.documents?.ownership ?? null,
        insurance: eq.documents?.insurance ?? null,
        serviceRecords: eq.documents?.serviceRecords ?? null,
      })
      setInitLoading(false)
    })
  }, [editId, user?.uid, navigate])

  function handlePhotoSelect(index: number, file: File | undefined) {
    if (!file) return
    setPhotoFiles(prev => {
      const next = [...prev]
      next[index] = file
      return next
    })
    setPhotoPreviews(prev => {
      const next = [...prev]
      if (next[index]) URL.revokeObjectURL(next[index] as string)
      next[index] = URL.createObjectURL(file)
      return next
    })
  }

  function handleDocSelect(key: DocKey, file: File | undefined) {
    if (!file) return
    setDocFiles(prev => ({ ...prev, [key]: file }))
  }

  const suggested =
    category === 'Tractors'
      ? { low: 400, suggested: 650, high: 900 }
      : category === 'Combine Harvesters'
        ? { low: 1200, suggested: 2000, high: 3000 }
        : { low: 200, suggested: 400, high: 700 }

  function validateStep(s: Step): string | null {
    if (s === 1) {
      if (!brand) return 'Please select a brand.'
      if (!model.trim()) return 'Please enter a model.'
      if (!year) return 'Please select a year.'
      if (!hp || Number(hp) <= 0) return 'Please enter the engine horsepower.'
      if (!province) return 'Please select a province.'
      if (!district.trim()) return 'Please enter a district or town.'
    }
    if (s === 2) {
      if (!hours.trim()) return 'Please enter the hours used.'
    }
    if (s === 3) {
      if (!dailyRate || Number(dailyRate) <= 0) return 'Please enter a daily rate.'
    }
    if (s === 4) {
      if (!photoPreviews[0]) return 'Please add a main photo.'
      for (const { key, label, required } of DOC_FIELDS) {
        if (required && !docFiles[key] && !docExistingUrls[key]) {
          return `Please upload the ${label.toLowerCase()}.`
        }
      }
    }
    return null
  }

  function handleContinue() {
    const error = validateStep(step)
    if (error) {
      setFormError(error)
      return
    }
    setFormError('')
    if (step < 4) setStep(s => (s + 1) as Step)
    else handleSubmit()
  }

  async function handleSubmit() {
    if (!user) {
      navigate('/signin')
      return
    }
    setLoading(true)
    try {
      const equipmentId = editId ?? newEquipmentId()

      const photoUrls: (string | null)[] = [...photoPreviews]
      const selectedPhotos = photoFiles
        .map((file, index) => ({ file, index }))
        .filter((entry): entry is { file: File; index: number } => entry.file !== null)
      for (const [i, { file, index }] of selectedPhotos.entries()) {
        setUploadStatus(`Uploading photo ${i + 1} of ${selectedPhotos.length}…`)
        const compressed = await compressImage(file)
        photoUrls[index] = await uploadEquipmentPhoto(equipmentId, index, compressed)
      }
      const photos = photoUrls.filter((u): u is string => !!u)

      const documents: EquipmentDocuments = {}
      for (const { key, label } of DOC_FIELDS) {
        const file = docFiles[key]
        if (file) {
          setUploadStatus(`Uploading ${label}…`)
          documents[key] = await uploadEquipmentDocument(equipmentId, key, file)
        } else if (docExistingUrls[key]) {
          documents[key] = docExistingUrls[key] as string
        }
      }

      setUploadStatus('Locating on map…')
      const coords = await geocodeLocation(district, province)
      setUploadStatus('')

      const gradientIndex = CATEGORIES.indexOf(category) % GRADIENTS.length
      const formFields = {
        name: `${brand} ${model}`.trim() || category,
        category,
        type: category,
        brand: brand || 'Other',
        model: model || '',
        year: Number(year) || new Date().getFullYear(),
        hp: Number(hp) || 0,
        hours: Number(hours) || 0,
        fuel: 'Diesel',
        drive,
        condition,
        description,
        pricePerDay: Number(dailyRate) || 0,
        deposit: Number(deposit) || 0,
        province,
        district,
        ...(coords ? { lat: coords.lat, lng: coords.lng } : {}),
        photos,
        documents,
        gradient: GRADIENTS[gradientIndex],
      }

      if (editId) {
        await updateEquipment(editId, formFields)
      } else {
        await addEquipmentWithId(equipmentId, {
          ...formFields,
          ownerId: user.uid,
          ownerName: user.name || 'Equipment Owner',
          ownerRating: 0,
          ownerSince: new Date().toLocaleDateString('en-ZM', { month: 'short', year: 'numeric' }),
          surgeRate: 0,
          available: true,
          rating: 0,
          reviewCount: 0,
        })
      }
      navigate('/owner/dashboard')
    } finally {
      setLoading(false)
      setUploadStatus('')
    }
  }

  const steps = [
    { num: 1, label: 'Category' },
    { num: 2, label: 'Specs' },
    { num: 3, label: 'Pricing' },
    { num: 4, label: 'Photos' },
  ]

  if (initLoading) return <PageLoader />

  return (
    <div className="min-h-screen bg-agri-canvas py-8 px-4">
      <div className="max-w-[660px] mx-auto">
        <div className="flex items-center justify-between mb-6">
          <h1 className="font-sora font-bold text-[20px] text-agri-text-primary">
            {editId ? 'Edit Equipment' : 'Add Equipment'}
          </h1>
          <button
            onClick={() => navigate('/owner/dashboard')}
            className="text-[13px] text-agri-text-muted hover:text-agri-text-secondary"
          >
            Cancel
          </button>
        </div>

        <div className="flex items-center mb-8">
          {steps.map((s, i) => (
            <div key={s.num} className="flex items-center flex-1 last:flex-none">
              <div className="flex flex-col items-center">
                <div
                  className={`w-8 h-8 rounded-full flex items-center justify-center text-[12px] font-bold transition-colors ${
                    s.num < step
                      ? 'bg-agri-green text-white'
                      : s.num === step
                        ? 'bg-agri-green text-white ring-4 ring-agri-green/20'
                        : 'bg-agri-card-border text-agri-text-muted'
                  }`}
                >
                  {s.num < step ? '✓' : s.num}
                </div>
                <span className="text-[11px] text-agri-text-muted mt-1">{s.label}</span>
              </div>
              {i < steps.length - 1 && (
                <div
                  className={`flex-1 h-0.5 mx-2 mb-4 ${s.num < step ? 'bg-agri-green' : 'bg-agri-card-border'}`}
                />
              )}
            </div>
          ))}
        </div>

        <div className="bg-white rounded-2xl border border-agri-card-border p-6">
          {step === 1 && (
            <div>
              <h2 className="font-sora font-bold text-[17px] text-agri-text-primary mb-4">
                Category & Basic Info
              </h2>
              <div className="grid grid-cols-4 gap-2 mb-5">
                {CATEGORIES.map(cat => (
                  <button
                    key={cat}
                    onClick={() => setCategory(cat)}
                    className={`py-3 px-2 rounded-xl border-2 text-[12px] font-semibold text-center transition-all ${category === cat ? 'border-agri-green bg-agri-soft-green/30 text-agri-green shadow-sm' : 'border-agri-card-border text-agri-text-secondary hover:border-agri-green/40'}`}
                  >
                    {cat}
                  </button>
                ))}
              </div>
              <div className="grid grid-cols-2 gap-4">
                <Field label="Brand">
                  <select
                    value={brand}
                    onChange={e => setBrand(e.target.value)}
                    className="w-full px-3.5 py-[11px] border border-agri-muted-border rounded-xl bg-white text-[14px] text-agri-text-primary focus:border-agri-green focus:outline-none"
                  >
                    <option value="">Select brand</option>
                    {BRANDS.map(b => (
                      <option key={b}>{b}</option>
                    ))}
                  </select>
                </Field>
                <Field label="Model">
                  <input
                    type="text"
                    value={model}
                    onChange={e => setModel(e.target.value)}
                    placeholder="e.g. 5075E"
                    className="w-full px-3.5 py-[11px] border border-agri-muted-border rounded-xl bg-white text-[14px] placeholder-agri-text-muted focus:border-agri-green focus:outline-none"
                  />
                </Field>
                <Field label="Year">
                  <select
                    value={year}
                    onChange={e => setYear(e.target.value)}
                    className="w-full px-3.5 py-[11px] border border-agri-muted-border rounded-xl bg-white text-[14px] text-agri-text-primary focus:border-agri-green focus:outline-none"
                  >
                    <option value="">Select year</option>
                    {YEARS.map(y => (
                      <option key={y}>{y}</option>
                    ))}
                  </select>
                </Field>
                <Field label="Engine HP">
                  <input
                    type="number"
                    value={hp}
                    onChange={e => setHp(e.target.value)}
                    placeholder="e.g. 75"
                    className="w-full px-3.5 py-[11px] border border-agri-muted-border rounded-xl bg-white text-[14px] placeholder-agri-text-muted focus:border-agri-green focus:outline-none"
                  />
                </Field>
              </div>
              <div className="grid grid-cols-2 gap-4 mt-4">
                <Field label="Drive">
                  <div className="flex gap-2">
                    {(['2WD', '4WD'] as const).map(d => (
                      <button
                        key={d}
                        onClick={() => setDrive(d)}
                        className={`flex-1 py-[11px] rounded-xl border-2 text-[13px] font-semibold transition-all ${drive === d ? 'border-agri-green bg-agri-soft-green/30 text-agri-green' : 'border-agri-card-border text-agri-text-secondary'}`}
                      >
                        {d}
                      </button>
                    ))}
                  </div>
                </Field>
                <Field label="Province">
                  <select
                    value={province}
                    onChange={e => setProvince(e.target.value)}
                    className="w-full px-3.5 py-[11px] border border-agri-muted-border rounded-xl bg-white text-[14px] text-agri-text-primary focus:border-agri-green focus:outline-none"
                  >
                    <option value="">Select province</option>
                    {PROVINCES.map(p => (
                      <option key={p}>{p}</option>
                    ))}
                  </select>
                </Field>
                <Field label="District / Town">
                  <input
                    type="text"
                    value={district}
                    onChange={e => setDistrict(e.target.value)}
                    placeholder="e.g. Lusaka, Kitwe"
                    className="w-full px-3.5 py-[11px] border border-agri-muted-border rounded-xl bg-white text-[14px] placeholder-agri-text-muted focus:border-agri-green focus:outline-none"
                  />
                </Field>
              </div>
              <div className="mt-4">
                <label className="text-[12px] font-semibold text-agri-text-secondary uppercase tracking-wide mb-2 block">
                  Condition
                </label>
                <div className="flex gap-2">
                  {(['Excellent', 'Good', 'Fair'] as const).map(c => (
                    <button
                      key={c}
                      onClick={() => setCondition(c)}
                      className={`flex-1 py-2.5 rounded-xl border-2 text-[13px] font-semibold transition-all ${condition === c ? 'border-agri-green bg-agri-soft-green/30 text-agri-green' : 'border-agri-card-border text-agri-text-secondary'}`}
                    >
                      {c}
                    </button>
                  ))}
                </div>
              </div>
            </div>
          )}

          {step === 2 && (
            <div>
              <h2 className="font-sora font-bold text-[17px] text-agri-text-primary mb-4">
                Specifications & Features
              </h2>
              <Field label="Hours Used">
                <input
                  type="number"
                  value={hours}
                  onChange={e => setHours(e.target.value)}
                  placeholder="e.g. 850"
                  className="w-full px-3.5 py-[11px] border border-agri-muted-border rounded-xl bg-white text-[14px] placeholder-agri-text-muted focus:border-agri-green focus:outline-none"
                />
              </Field>
              <div className="mt-4">
                <label className="text-[12px] font-semibold text-agri-text-secondary uppercase tracking-wide mb-2 block">
                  Available Add-ons
                </label>
                <div className="grid grid-cols-2 gap-2">
                  {[
                    'Trained operator',
                    'Self-delivery',
                    'Diesel included',
                    'GPS device fitted',
                    'Damage waiver offered',
                    'Night work capable',
                  ].map(opt => (
                    <label
                      key={opt}
                      className="flex items-center gap-2 p-3 rounded-xl border border-agri-card-border cursor-pointer hover:border-agri-green/40 transition-colors"
                    >
                      <input type="checkbox" className="accent-agri-green" />
                      <span className="text-[13px] text-agri-text-secondary">{opt}</span>
                    </label>
                  ))}
                </div>
              </div>
              <div className="mt-4">
                <label className="text-[12px] font-semibold text-agri-text-secondary uppercase tracking-wide mb-1.5 block">
                  Description
                </label>
                <textarea
                  value={description}
                  onChange={e => setDescription(e.target.value)}
                  rows={3}
                  placeholder="Describe condition, maintenance history, and special features…"
                  className="w-full px-3.5 py-[11px] border border-agri-muted-border rounded-xl bg-white text-[14px] placeholder-agri-text-muted focus:border-agri-green focus:outline-none resize-none"
                />
              </div>
            </div>
          )}

          {step === 3 && (
            <div>
              <h2 className="font-sora font-bold text-[17px] text-agri-text-primary mb-4">
                Pricing (ZMW)
              </h2>
              <div className="bg-agri-canvas rounded-xl border border-agri-card-border p-4 mb-5">
                <p className="text-[12px] font-semibold text-agri-text-secondary uppercase tracking-wide mb-3">
                  Suggested Rate for {category}
                </p>
                <div className="grid grid-cols-3 gap-3">
                  {(
                    [
                      ['Low', suggested.low, false],
                      ['Suggested', suggested.suggested, true],
                      ['High', suggested.high, false],
                    ] as [string, number, boolean][]
                  ).map(([label, val, active]) => (
                    <button
                      key={label}
                      onClick={() => setDailyRate(val.toString())}
                      className={`p-3 rounded-xl border-2 text-center transition-all ${active ? 'border-agri-green bg-agri-soft-green/30' : 'border-agri-card-border bg-white hover:border-agri-green/40'}`}
                    >
                      <p
                        className={`text-[11px] font-semibold ${active ? 'text-agri-green' : 'text-agri-text-muted'}`}
                      >
                        {label}
                      </p>
                      <p
                        className={`font-sora font-bold text-[16px] ${active ? 'text-agri-green' : 'text-agri-text-primary'}`}
                      >
                        K{val}
                      </p>
                    </button>
                  ))}
                </div>
              </div>
              <div className="grid grid-cols-2 gap-4">
                <Field label="Daily Rate (ZMW)">
                  <div className="relative">
                    <span className="absolute left-3.5 top-1/2 -translate-y-1/2 text-agri-text-muted font-medium">
                      K
                    </span>
                    <input
                      type="number"
                      value={dailyRate}
                      onChange={e => setDailyRate(e.target.value)}
                      placeholder="650"
                      className="w-full pl-8 pr-3.5 py-[11px] border-2 border-agri-green rounded-xl bg-white text-[14px] placeholder-agri-text-muted focus:outline-none font-semibold text-agri-green"
                    />
                  </div>
                </Field>
                <Field label="Security Deposit (ZMW)">
                  <div className="relative">
                    <span className="absolute left-3.5 top-1/2 -translate-y-1/2 text-agri-text-muted font-medium">
                      K
                    </span>
                    <input
                      type="number"
                      value={deposit}
                      onChange={e => setDeposit(e.target.value)}
                      placeholder="2,000"
                      className="w-full pl-8 pr-3.5 py-[11px] border border-agri-muted-border rounded-xl bg-white text-[14px] placeholder-agri-text-muted focus:border-agri-green focus:outline-none"
                    />
                  </div>
                </Field>
              </div>
              <div className="mt-4 space-y-2">
                <label className="text-[12px] font-semibold text-agri-text-secondary uppercase tracking-wide mb-2 block">
                  Multi-day Discounts
                </label>
                {[
                  ['3+ days', '5% off'],
                  ['7+ days', '10% off'],
                ].map(([label, val]) => (
                  <label
                    key={label}
                    className="flex items-center gap-3 p-3 rounded-xl border border-agri-card-border cursor-pointer hover:border-agri-green/40 transition-colors"
                  >
                    <input type="checkbox" defaultChecked className="accent-agri-green" />
                    <span className="text-[13px] text-agri-text-secondary">{label}</span>
                    <span className="text-[12px] text-agri-success font-semibold ml-auto">
                      {val}
                    </span>
                  </label>
                ))}
              </div>
            </div>
          )}

          {step === 4 && (
            <div>
              <h2 className="font-sora font-bold text-[17px] text-agri-text-primary mb-4">
                Photos & Documents
              </h2>
              <div className="grid grid-cols-4 gap-3 mb-2">
                <label
                  className="aspect-square rounded-xl border-2 border-dashed border-agri-green cursor-pointer flex flex-col items-center justify-center gap-1 hover:bg-agri-soft-green/20 transition-colors overflow-hidden relative"
                  style={
                    photoPreviews[0]
                      ? {
                          backgroundImage: `url(${photoPreviews[0]})`,
                          backgroundSize: 'cover',
                          backgroundPosition: 'center',
                        }
                      : undefined
                  }
                >
                  <input
                    type="file"
                    accept="image/*"
                    className="hidden"
                    onChange={e => handlePhotoSelect(0, e.target.files?.[0])}
                  />
                  {!photoPreviews[0] && (
                    <>
                      <svg
                        width="20"
                        height="20"
                        viewBox="0 0 24 24"
                        fill="none"
                        stroke="#2D5C40"
                        strokeWidth="2"
                      >
                        <path d="M21 15v4a2 2 0 01-2 2H5a2 2 0 01-2-2v-4" />
                        <polyline points="17 8 12 3 7 8" />
                        <line x1="12" y1="3" x2="12" y2="15" />
                      </svg>
                      <span className="text-[10px] text-agri-green font-semibold">Main</span>
                    </>
                  )}
                </label>
                {[1, 2, 3].map(i => (
                  <label
                    key={i}
                    className="aspect-square rounded-xl border-2 border-dashed border-agri-card-border cursor-pointer flex items-center justify-center hover:border-agri-green/40 transition-colors overflow-hidden"
                    style={
                      photoPreviews[i]
                        ? {
                            backgroundImage: `url(${photoPreviews[i]})`,
                            backgroundSize: 'cover',
                            backgroundPosition: 'center',
                          }
                        : undefined
                    }
                  >
                    <input
                      type="file"
                      accept="image/*"
                      className="hidden"
                      onChange={e => handlePhotoSelect(i, e.target.files?.[0])}
                    />
                    {!photoPreviews[i] && (
                      <svg
                        width="16"
                        height="16"
                        viewBox="0 0 24 24"
                        fill="none"
                        stroke="#8A9E92"
                        strokeWidth="2"
                      >
                        <path d="M21 15v4a2 2 0 01-2 2H5a2 2 0 01-2-2v-4" />
                        <polyline points="17 8 12 3 7 8" />
                        <line x1="12" y1="3" x2="12" y2="15" />
                      </svg>
                    )}
                  </label>
                ))}
              </div>
              <p className="text-[11px] text-agri-text-muted mb-6">
                Add up to 4 photos. The first one is used as the main listing image.
              </p>
              <div className="space-y-3">
                {DOC_FIELDS.map(({ key, label, required }) => {
                  const newFile = docFiles[key]
                  const existingUrl = docExistingUrls[key]
                  const hasFile = !!newFile || !!existingUrl
                  return (
                    <div
                      key={key}
                      className="flex items-center gap-4 p-4 bg-agri-canvas rounded-xl border border-agri-card-border"
                    >
                      <div className="flex-1">
                        <p className="text-[13px] font-semibold text-agri-text-primary">{label}</p>
                        {required && !hasFile && (
                          <p className="text-[11px] text-agri-error">Required</p>
                        )}
                        {newFile && (
                          <p className="text-[11px] text-agri-success">✓ {newFile.name}</p>
                        )}
                        {!newFile && existingUrl && (
                          <p className="text-[11px] text-agri-success">✓ Uploaded</p>
                        )}
                      </div>
                      <label className="bg-agri-green text-white text-[12px] font-semibold px-3 py-1.5 rounded-lg cursor-pointer hover:bg-[#245234] transition-colors">
                        <input
                          type="file"
                          accept="image/*,application/pdf"
                          className="hidden"
                          onChange={e => handleDocSelect(key, e.target.files?.[0])}
                        />
                        {hasFile ? 'Replace' : 'Upload'}
                      </label>
                    </div>
                  )
                })}
              </div>
            </div>
          )}
        </div>

        {formError && (
          <p className="text-[13px] text-agri-error font-medium mt-3 text-center">{formError}</p>
        )}

        <div className="flex gap-3 mt-5">
          {step > 1 && (
            <button
              onClick={() => setStep(s => (s - 1) as Step)}
              className="flex-1 py-3 border-2 border-agri-card-border text-agri-text-secondary font-semibold rounded-xl hover:border-agri-green/40 transition-colors"
            >
              Back
            </button>
          )}
          <button
            onClick={handleContinue}
            disabled={loading}
            className={`flex-1 py-3 font-semibold rounded-xl transition-colors disabled:opacity-50 ${step === 4 ? 'bg-agri-amber hover:bg-[#B8700A] text-white' : 'bg-agri-green hover:bg-[#245234] text-white'}`}
          >
            {loading
              ? uploadStatus || 'Submitting…'
              : step === 4
                ? editId
                  ? 'Save Changes →'
                  : 'Submit for Review →'
                : 'Continue'}
          </button>
        </div>
      </div>
    </div>
  )
}

type EquipmentDocuments = { ownership?: string; insurance?: string; serviceRecords?: string }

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
