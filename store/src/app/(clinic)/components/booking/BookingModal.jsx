"use client"

import { useState, useEffect, useRef, useMemo, useCallback } from "react"
import {
  X,
  ChevronLeft,
  ChevronRight,
  Check,
  CheckCircle2,
  Cat,
  Dog,
  Bird,
  PawPrint,
  AlertCircle,
  CalendarDays,
  Clock,
  MessageCircle,
  Home,
  Info,
  Sparkles,
  Stethoscope,
} from "lucide-react"
import { useLang } from "../../i18n/LanguageContext.jsx"
import { useBooking } from "../../booking/BookingContext.jsx"
import { CLINIC } from "../../data/site.js"
import { isValidPhone, isValidEmail, todayISO, formatDate } from "../../booking/bookingData.js"

const PET_ICONS = { CAT: Cat, DOG: Dog, BIRD: Bird, OTHER: PawPrint }
const STEP_KEYS = ["service", "pet", "owner", "schedule", "notes", "review"]
const STEP_ICONS = [Sparkles, PawPrint, Home, CalendarDays, MessageCircle, Check]

const emptyData = {
  categoryId: null,
  serviceId: null,
  variantId: null,
  doctorId: null,
  pet: { name: "", type: "", breed: "", age: "", gender: "" },
  owner: { name: "", phone: "", email: "" },
  schedule: { date: "", time: "" },
  notes: "",
}

export default function BookingModal() {
  const { t, lang, dir } = useLang()
  const { isOpen, preselect, closeBooking } = useBooking()

  const [step, setStep] = useState(0)
  const [data, setData] = useState(emptyData)
  const [errors, setErrors] = useState({})
  const [success, setSuccess] = useState(null)
  const [categories, setCategories] = useState([])
  const [slots, setSlots] = useState([])
  const [loadingSlots, setLoadingSlots] = useState(false)
  const [submitting, setSubmitting] = useState(false)
  const dialogRef = useRef(null)

  useEffect(() => {
    if (isOpen && categories.length === 0) {
      fetch("/api/clinic-services")
        .then((r) => r.json())
        .then((d) => setCategories(d.categories ?? []))
    }
  }, [isOpen, categories.length])

  const allServices = useMemo(() => categories.flatMap((c) => c.services), [categories])
  const service = useMemo(() => allServices.find((s) => s.id === data.serviceId) ?? null, [allServices, data.serviceId])
  const variant = useMemo(() => service?.variants.find((v) => v.id === data.variantId) ?? null, [service, data.variantId])

  // Fills in the default variant/doctor once the services have loaded — covers
  // the "Book this service" button on the homepage, which only sets serviceId.
  useEffect(() => {
    if (!service || data.variantId) return
    setData((d) => ({
      ...d,
      variantId: d.variantId ?? service.variants.find((v) => v.isDefault)?.id ?? service.variants[0]?.id ?? null,
      doctorId: d.doctorId ?? service.doctors[0]?.doctor.id ?? null,
    }))
  }, [service, data.variantId])

  useEffect(() => {
    if (isOpen) {
      setSuccess(null)
      setErrors({})
      if (preselect) {
        setData({ ...emptyData, serviceId: preselect })
        setStep(0)
      } else {
        setData(emptyData)
        setStep(0)
      }
    }
  }, [isOpen, preselect])

  useEffect(() => {
    if (!isOpen) return
    document.body.style.overflow = "hidden"
    const onKey = (e) => {
      if (e.key === "Escape") closeBooking()
    }
    window.addEventListener("keydown", onKey)
    dialogRef.current?.focus()
    return () => {
      document.body.style.overflow = ""
      window.removeEventListener("keydown", onKey)
    }
  }, [isOpen, closeBooking])

  useEffect(() => {
    if (!data.doctorId || !data.schedule.date) {
      setSlots([])
      return
    }
    setLoadingSlots(true)
    fetch(`/api/available-slots?doctorId=${data.doctorId}&date=${data.schedule.date}&durationMinutes=${service?.durationMinutes ?? 30}`)
      .then((r) => r.json())
      .then((d) => setSlots(d.slots ?? []))
      .finally(() => setLoadingSlots(false))
  }, [data.doctorId, data.schedule.date, service])

  const setPet = (patch) => setData((d) => ({ ...d, pet: { ...d.pet, ...patch } }))
  const setOwner = (patch) => setData((d) => ({ ...d, owner: { ...d.owner, ...patch } }))
  const setSchedule = (patch) => setData((d) => ({ ...d, schedule: { ...d.schedule, ...patch } }))

  const validate = useCallback(
    (s) => {
      const e = {}
      if (s === 0) {
        if (!data.serviceId) e.service = t("booking.errors.service")
      } else if (s === 1) {
        if (!data.pet.name.trim()) e.petName = t("booking.errors.petName")
        if (!data.pet.type) e.petType = t("booking.errors.petType")
      } else if (s === 2) {
        if (!data.owner.name.trim()) e.ownerName = t("booking.errors.ownerName")
        if (!data.owner.phone.trim()) e.phone = t("booking.errors.phoneReq")
        else if (!isValidPhone(data.owner.phone)) e.phone = t("booking.errors.phoneInvalid")
        if (data.owner.email.trim() && !isValidEmail(data.owner.email)) e.email = t("booking.errors.email")
      } else if (s === 3) {
        if (service?.requiresDoctor && !data.doctorId) e.doctor = t("booking.errors.service")
        if (!data.schedule.date) e.date = t("booking.errors.date")
        else if (data.schedule.date < todayISO()) e.date = t("booking.errors.pastDate")
        if (!data.schedule.time) e.time = t("booking.errors.time")
      }
      return e
    },
    [data, t, service],
  )

  const next = () => {
    const e = validate(step)
    setErrors(e)
    if (Object.keys(e).length === 0) setStep((s) => Math.min(s + 1, STEP_KEYS.length - 1))
  }
  const back = () => {
    setErrors({})
    setStep((s) => Math.max(s - 1, 0))
  }
  const goTo = (s) => {
    setErrors({})
    setStep(s)
  }

  const confirm = async () => {
    for (let s = 0; s <= 3; s++) {
      const e = validate(s)
      if (Object.keys(e).length) {
        setErrors(e)
        setStep(s)
        return
      }
    }
    setSubmitting(true)
    try {
      const res = await fetch("/api/appointments", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          serviceId: data.serviceId,
          variantId: data.variantId,
          doctorId: data.doctorId,
          date: data.schedule.date,
          time: data.schedule.time,
          customerName: data.owner.name,
          customerPhone: data.owner.phone,
          customerEmail: data.owner.email,
          petName: data.pet.name,
          petType: data.pet.type,
          petBreed: data.pet.breed,
          petAge: data.pet.age,
          petGender: data.pet.gender,
          notes: data.notes,
        }),
      })
      if (!res.ok) {
        const err = await res.json().catch(() => ({}))
        setErrors({ time: err.error || t("booking.errors.duplicate") })
        setStep(3)
        setSubmitting(false)
        return
      }
      const result = await res.json()
      setSuccess({ ref: result.appointmentNumber, ...data })
    } finally {
      setSubmitting(false)
    }
  }

  if (!isOpen) return null

  const Prev = dir === "rtl" ? ChevronRight : ChevronLeft
  const Next = dir === "rtl" ? ChevronLeft : ChevronRight

  return (
    <div className="bk" role="dialog" aria-modal="true" aria-label={t("booking.title")}>
      <button className="bk__scrim" aria-label={t("booking.close")} onClick={closeBooking} />
      <div className="bk__panel" ref={dialogRef} tabIndex={-1}>
        <button className="bk__close" onClick={closeBooking} aria-label={t("booking.close")}>
          <X size={22} />
        </button>

        {success ? (
          <SuccessView booking={success} service={service} variant={variant} onClose={closeBooking} lang={lang} t={t} />
        ) : (
          <>
            <header className="bk__header">
              <div className="bk__title-row">
                <span className="bk__title-ic"><PawPrint size={20} /></span>
                <div>
                  <h2>{t("booking.title")}</h2>
                  <p>{t("booking.subtitle")}</p>
                </div>
              </div>
              <Stepper step={step} onJump={goTo} t={t} />
            </header>

            <div className="bk__body" key={step}>
              {step === 0 && (
                <ServiceStep categories={categories} data={data} setData={setData} errors={errors} lang={lang} t={t} />
              )}
              {step === 1 && <PetStep data={data} setPet={setPet} errors={errors} t={t} />}
              {step === 2 && <OwnerStep data={data} setOwner={setOwner} errors={errors} t={t} />}
              {step === 3 && (
                <ScheduleStep
                  service={service}
                  data={data}
                  setData={setData}
                  setSchedule={setSchedule}
                  errors={errors}
                  slots={slots}
                  loadingSlots={loadingSlots}
                  lang={lang}
                  t={t}
                />
              )}
              {step === 4 && <NotesStep data={data} setData={setData} t={t} />}
              {step === 5 && (
                <ReviewStep data={data} service={service} variant={variant} goTo={goTo} t={t} lang={lang} />
              )}
            </div>

            <footer className="bk__footer">
              <p className="bk__demo">
                <Info size={14} /> {t("booking.liveBanner")}
              </p>
              <div className="bk__nav">
                {step > 0 ? (
                  <button className="btn btn--ghost btn--sm" onClick={back}>
                    <Prev size={18} /> {t("booking.back")}
                  </button>
                ) : (
                  <span />
                )}
                {step < STEP_KEYS.length - 1 ? (
                  <button className="btn btn--primary" onClick={next}>
                    {t("booking.next")} <Next size={18} />
                  </button>
                ) : (
                  <button className="btn btn--accent" onClick={confirm} disabled={submitting}>
                    <Check size={18} /> {submitting ? "..." : t("booking.confirm")}
                  </button>
                )}
              </div>
            </footer>
          </>
        )}
      </div>
    </div>
  )
}

function Stepper({ step, onJump, t }) {
  return (
    <ol className="bk-steps">
      {STEP_KEYS.map((key, i) => {
        const Icon = STEP_ICONS[i]
        const state = i === step ? "active" : i < step ? "done" : "todo"
        return (
          <li key={key} className={`bk-steps__item bk-steps__item--${state}`}>
            <button className="bk-steps__dot" disabled={i > step} onClick={() => i < step && onJump(i)} aria-label={t(`booking.steps.${key}`)}>
              {state === "done" ? <Check size={15} strokeWidth={3} /> : <Icon size={15} />}
            </button>
            <span className="bk-steps__label">{t(`booking.steps.${key}`)}</span>
          </li>
        )
      })}
    </ol>
  )
}

function Field({ label, error, children }) {
  return (
    <label className={`bk-field ${error ? "bk-field--error" : ""}`}>
      <span className="bk-field__label">{label}</span>
      {children}
      {error && <span className="bk-field__err"><AlertCircle size={13} /> {error}</span>}
    </label>
  )
}
function StepHead({ title, sub }) {
  return (
    <div className="bk-step__head">
      <h3>{title}</h3>
      <p>{sub}</p>
    </div>
  )
}

/* ----------------------------- Step 1: Service ----------------------------- */
function ServiceStep({ categories, data, setData, errors, lang, t }) {
  const name = (obj) => (lang === "ar" ? obj.nameAr : obj.nameEn)
  const service = categories.flatMap((c) => c.services).find((s) => s.id === data.serviceId)

  return (
    <div className="bk-step">
      <StepHead title={t("booking.service.title")} sub={t("booking.service.sub")} />
      {categories.length === 0 ? (
        <p className="bk-slots__empty"><Info size={15} /> {t("common.demoNote")}</p>
      ) : (
        <div className="bk-category-list">
          {categories.map((cat) => (
            <div key={cat.id} className="bk-category">
              <h4>{name(cat)}</h4>
              <div className="bk-services">
                {cat.services.map((s) => {
                  const active = data.serviceId === s.id
                  return (
                    <button
                      key={s.id}
                      className={`bk-service ${active ? "bk-service--active" : ""}`}
                      onClick={() =>
                        setData((d) => ({
                          ...d,
                          serviceId: s.id,
                          variantId: s.variants.find((v) => v.isDefault)?.id ?? s.variants[0]?.id ?? null,
                          doctorId: s.doctors[0]?.doctor.id ?? null,
                        }))
                      }
                      aria-pressed={active}
                    >
                      <span className="bk-service__ic"><Stethoscope size={20} /></span>
                      <span className="bk-service__name">{name(s)}</span>
                      {active && <span className="bk-service__check"><Check size={14} strokeWidth={3} /></span>}
                    </button>
                  )
                })}
              </div>
            </div>
          ))}
        </div>
      )}

      {service && service.variants.length > 1 && (
        <div className="bk-field bk-field--full" style={{ marginTop: 16 }}>
          <span className="bk-field__label">{t("booking.service.chooseOption")}</span>
          <div className="bk-choice bk-choice--3">
            {service.variants.map((v) => {
              const active = data.variantId === v.id
              const label = lang === "ar" ? v.labelAr : v.labelEn
              return (
                <button key={v.id} className={`bk-chip ${active ? "bk-chip--active" : ""}`} onClick={() => setData((d) => ({ ...d, variantId: v.id }))}>
                  {label ?? t("booking.service.standard")} — {Number(v.priceSar)} {t("booking.sar")}
                </button>
              )
            })}
          </div>
        </div>
      )}

      {errors.service && (
        <span className="bk-field__err bk-field__err--block"><AlertCircle size={13} /> {errors.service}</span>
      )}
    </div>
  )
}

/* ----------------------------- Step 2: Pet ----------------------------- */
function PetStep({ data, setPet, errors, t }) {
  const types = ["CAT", "DOG", "BIRD", "OTHER"]
  const genders = ["male", "female", "unknown"]
  return (
    <div className="bk-step">
      <StepHead title={t("booking.pet.title")} sub={t("booking.pet.sub")} />
      <div className="bk-grid">
        <Field label={t("booking.pet.name")} error={errors.petName}>
          <input type="text" className="bk-input" value={data.pet.name} onChange={(e) => setPet({ name: e.target.value })} placeholder={t("booking.pet.namePh")} maxLength={40} />
        </Field>

        <div className="bk-field bk-field--full">
          <span className="bk-field__label">{t("booking.pet.type")}</span>
          <div className="bk-choice bk-choice--4">
            {types.map((ty) => {
              const Icon = PET_ICONS[ty]
              const active = data.pet.type === ty
              return (
                <button key={ty} className={`bk-chip ${active ? "bk-chip--active" : ""}`} onClick={() => setPet({ type: ty })} aria-pressed={active}>
                  <Icon size={18} />
                  {t(`booking.pet.types.${ty.toLowerCase()}`)}
                </button>
              )
            })}
          </div>
          {errors.petType && <span className="bk-field__err"><AlertCircle size={13} /> {errors.petType}</span>}
        </div>

        <Field label={t("booking.pet.breed")}>
          <input type="text" className="bk-input" value={data.pet.breed} onChange={(e) => setPet({ breed: e.target.value })} placeholder={t("booking.pet.breedPh")} maxLength={40} />
        </Field>
        <Field label={t("booking.pet.age")}>
          <input type="text" className="bk-input" value={data.pet.age} onChange={(e) => setPet({ age: e.target.value })} placeholder={t("booking.pet.agePh")} maxLength={24} />
        </Field>

        <div className="bk-field bk-field--full">
          <span className="bk-field__label">{t("booking.pet.gender")}</span>
          <div className="bk-choice bk-choice--3">
            {genders.map((g) => {
              const active = data.pet.gender === g
              return (
                <button key={g} className={`bk-chip ${active ? "bk-chip--active" : ""}`} onClick={() => setPet({ gender: g })} aria-pressed={active}>
                  {t(`booking.pet.genders.${g}`)}
                </button>
              )
            })}
          </div>
        </div>
      </div>
    </div>
  )
}

/* ----------------------------- Step 3: Owner ----------------------------- */
function OwnerStep({ data, setOwner, errors, t }) {
  return (
    <div className="bk-step">
      <StepHead title={t("booking.owner.title")} sub={t("booking.owner.sub")} />
      <div className="bk-grid">
        <Field label={t("booking.owner.name")} error={errors.ownerName}>
          <input type="text" className="bk-input" value={data.owner.name} onChange={(e) => setOwner({ name: e.target.value })} placeholder={t("booking.owner.namePh")} maxLength={60} autoComplete="name" />
        </Field>
        <Field label={t("booking.owner.phone")} error={errors.phone}>
          <input type="tel" className="bk-input" dir="ltr" value={data.owner.phone} onChange={(e) => setOwner({ phone: e.target.value })} placeholder={t("booking.owner.phonePh")} maxLength={20} autoComplete="tel" />
        </Field>
        <Field label={t("booking.owner.email")} error={errors.email}>
          <input type="email" className="bk-input" dir="ltr" value={data.owner.email} onChange={(e) => setOwner({ email: e.target.value })} placeholder={t("booking.owner.emailPh")} maxLength={80} autoComplete="email" />
        </Field>
      </div>
    </div>
  )
}

/* ----------------------------- Step 4: Schedule ----------------------------- */
function ScheduleStep({ service, data, setData, setSchedule, errors, slots, loadingSlots, lang, t }) {
  const min = todayISO()
  const doctors = service?.doctors?.map((ds) => ds.doctor) ?? []

  return (
    <div className="bk-step">
      <StepHead title={t("booking.schedule.title")} sub={t("booking.schedule.sub")} />

      {service?.requiresDoctor && doctors.length > 0 && (
        <div className="bk-field bk-field--full">
          <span className="bk-field__label">{t("booking.schedule.doctor")}</span>
          <div className="bk-choice bk-choice--3">
            {doctors.map((d) => {
              const active = data.doctorId === d.id
              return (
                <button key={d.id} className={`bk-chip ${active ? "bk-chip--active" : ""}`} onClick={() => setData((old) => ({ ...old, doctorId: d.id, schedule: { ...old.schedule, time: "" } }))}>
                  {lang === "ar" ? d.nameAr : d.nameEn}
                </button>
              )
            })}
          </div>
          {errors.doctor && <span className="bk-field__err"><AlertCircle size={13} /> {errors.doctor}</span>}
        </div>
      )}

      <Field label={t("booking.schedule.date")} error={errors.date}>
        <div className="bk-date">
          <CalendarDays size={18} className="bk-date__ic" />
          <input type="date" className="bk-input bk-input--date" value={data.schedule.date} min={min} onChange={(e) => setSchedule({ date: e.target.value, time: "" })} />
        </div>
      </Field>

      <div className="bk-field bk-field--full">
        <span className="bk-field__label"><Clock size={15} /> {t("booking.schedule.time")}</span>
        {!data.schedule.date || !data.doctorId ? (
          <p className="bk-slots__empty"><Info size={15} /> {t("booking.schedule.pickDate")}</p>
        ) : loadingSlots ? (
          <p className="bk-slots__empty">…</p>
        ) : slots.length === 0 ? (
          <p className="bk-slots__empty"><Info size={15} /> {t("booking.schedule.noSlots")}</p>
        ) : (
          <div className="bk-slots">
            {slots.map((slot) => {
              const active = data.schedule.time === slot
              return (
                <button key={slot} className={`bk-slot ${active ? "bk-slot--active" : ""}`} onClick={() => setSchedule({ time: slot })} aria-pressed={active}>
                  {slot}
                </button>
              )
            })}
          </div>
        )}
        {errors.time && <span className="bk-field__err"><AlertCircle size={13} /> {errors.time}</span>}
      </div>
    </div>
  )
}

/* ----------------------------- Step 5: Notes ----------------------------- */
function NotesStep({ data, setData, t }) {
  return (
    <div className="bk-step">
      <StepHead title={t("booking.notes.title")} sub={t("booking.notes.sub")} />
      <label className="bk-field bk-field--full">
        <span className="bk-field__label">{t("booking.notes.label")}</span>
        <textarea className="bk-input bk-textarea" rows={5} value={data.notes} onChange={(e) => setData((d) => ({ ...d, notes: e.target.value }))} placeholder={t("booking.notes.ph")} maxLength={500} />
        <span className="bk-count">{data.notes.length}/500</span>
      </label>
    </div>
  )
}

/* ----------------------------- Step 6: Review ----------------------------- */
function ReviewStep({ data, service, variant, goTo, t, lang }) {
  const serviceName = service ? (lang === "ar" ? service.nameAr : service.nameEn) : t("booking.review.none")
  const variantLabel = variant ? (lang === "ar" ? variant.labelAr : variant.labelEn) : null

  const rows = [
    { label: t("booking.review.service"), step: 0, value: variantLabel ? `${serviceName} (${variantLabel})` : serviceName },
    {
      label: t("booking.review.pet"),
      step: 1,
      value: [data.pet.name, data.pet.type && t(`booking.pet.types.${data.pet.type.toLowerCase()}`), data.pet.breed, data.pet.age].filter(Boolean).join(" · "),
    },
    { label: t("booking.review.owner"), step: 2, value: [data.owner.name, data.owner.phone, data.owner.email].filter(Boolean).join(" · ") },
    { label: t("booking.review.schedule"), step: 3, value: `${formatDate(data.schedule.date, lang)} — ${data.schedule.time}` },
    { label: t("booking.review.notes"), step: 4, value: data.notes.trim() || t("booking.review.none") },
  ]
  return (
    <div className="bk-step">
      <StepHead title={t("booking.review.title")} sub={t("booking.review.sub")} />
      <div className="bk-review">
        {rows.map((r) => (
          <div className="bk-review__row" key={r.label}>
            <span className="bk-review__label">{r.label}</span>
            <span className="bk-review__value">{r.value}</span>
            <button className="bk-review__edit" onClick={() => goTo(r.step)}>{t("booking.edit")}</button>
          </div>
        ))}
      </div>
    </div>
  )
}

/* ----------------------------- Success ----------------------------- */
function SuccessView({ booking, service, variant, onClose, lang, t }) {
  const serviceName = service ? (lang === "ar" ? service.nameAr : service.nameEn) : ""
  const waText = encodeURIComponent(
    `${t("booking.success.title")} ${booking.ref} — ${serviceName} · ${formatDate(booking.schedule.date, lang)} ${booking.schedule.time}`,
  )
  const summary = [serviceName, booking.pet.name, `${formatDate(booking.schedule.date, lang)} · ${booking.schedule.time}`].filter(Boolean)

  return (
    <div className="bk-success">
      <div className="bk-success__burst">
        <CheckCircle2 size={56} />
        <span className="bk-success__ring" aria-hidden="true" />
        <span className="bk-success__ring bk-success__ring--2" aria-hidden="true" />
      </div>
      <h2 className="bk-success__title">{t("booking.success.title")}</h2>
      <p className="bk-success__sub">{t("booking.success.sub")}</p>

      <div className="bk-success__ref">
        <small>{t("booking.success.ref")}</small>
        <strong>{booking.ref}</strong>
      </div>

      <div className="bk-success__summary">
        <span className="bk-success__summary-head">{t("booking.success.summary")}</span>
        <ul>
          {summary.map((s, i) => (
            <li key={i}><PawPrint size={14} /> {s}</li>
          ))}
        </ul>
      </div>

      <p className="bk-success__demo"><Info size={14} /> {t("booking.success.confirmNote")}</p>

      <div className="bk-success__actions">
        <a className="btn btn--whatsapp" href={`${CLINIC.whatsapp}?text=${waText}`} target="_blank" rel="noopener noreferrer">
          <MessageCircle size={18} /> {t("booking.success.whatsapp")}
        </a>
        <button className="btn btn--ghost" onClick={onClose}>
          <Home size={18} /> {t("booking.success.home")}
        </button>
      </div>
    </div>
  )
}
