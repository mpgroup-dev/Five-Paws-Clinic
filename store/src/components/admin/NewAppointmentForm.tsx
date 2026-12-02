"use client"

import { useEffect, useMemo, useState } from "react"
import { useRouter } from "next/navigation"

type Variant = { id: string; labelEn: string | null; priceSar: number }
type Doctor = { id: string; nameEn: string }
type Service = { id: string; nameEn: string; requiresDoctor: boolean; durationMinutes: number | null; variants: Variant[]; doctors: Doctor[] }

const ANIMAL_TYPES = ["CAT", "DOG", "CAT_AND_DOG", "BIRD", "OTHER"]

export default function NewAppointmentForm({ services }: { services: Service[] }) {
  const router = useRouter()
  const [serviceId, setServiceId] = useState(services[0]?.id ?? "")
  const service = useMemo(() => services.find((s) => s.id === serviceId), [services, serviceId])
  const [variantId, setVariantId] = useState(service?.variants[0]?.id ?? "")
  const [doctorId, setDoctorId] = useState("")
  const [date, setDate] = useState("")
  const [slots, setSlots] = useState<string[]>([])
  const [time, setTime] = useState("")
  const [loadingSlots, setLoadingSlots] = useState(false)
  const [saving, setSaving] = useState(false)
  const [error, setError] = useState<string | null>(null)

  useEffect(() => {
    setVariantId(service?.variants[0]?.id ?? "")
    setDoctorId(service?.doctors[0]?.id ?? "")
  }, [serviceId])

  useEffect(() => {
    if (!doctorId || !date) { setSlots([]); return }
    setLoadingSlots(true)
    fetch(`/api/available-slots?doctorId=${doctorId}&date=${date}&durationMinutes=${service?.durationMinutes ?? 30}`)
      .then((r) => r.json())
      .then((data) => setSlots(data.slots ?? []))
      .finally(() => setLoadingSlots(false))
  }, [doctorId, date, service])

  async function onSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault()
    setSaving(true)
    setError(null)
    const fd = new FormData(e.currentTarget)
    const payload = {
      ...Object.fromEntries(fd.entries()),
      serviceId,
      variantId: variantId || null,
      doctorId: doctorId || null,
      durationMinutes: service?.durationMinutes ?? 30,
      scheduledAt: time ? `${date}T${time}:00` : null,
    }
    const res = await fetch("/api/admin/appointments", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(payload),
    })
    if (res.ok) {
      const { id } = await res.json()
      router.push(`/admin/appointments/${id}`)
    } else {
      setError("Failed to create appointment. Make sure a time slot is selected.")
      setSaving(false)
    }
  }

  return (
    <form onSubmit={onSubmit} className="space-y-4 rounded-xl border border-black/5 bg-white p-5">
      <label className="block">
        <span className="mb-1 block text-xs font-semibold text-foreground/60">Service</span>
        <select value={serviceId} onChange={(e) => setServiceId(e.target.value)} className="w-full rounded-lg border border-black/10 p-2 text-sm">
          {services.map((s) => <option key={s.id} value={s.id}>{s.nameEn}</option>)}
        </select>
      </label>

      {service && service.variants.length > 1 && (
        <label className="block">
          <span className="mb-1 block text-xs font-semibold text-foreground/60">Option</span>
          <select value={variantId} onChange={(e) => setVariantId(e.target.value)} className="w-full rounded-lg border border-black/10 p-2 text-sm">
            {service.variants.map((v) => <option key={v.id} value={v.id}>{v.labelEn ?? "Standard"} — {v.priceSar} SAR</option>)}
          </select>
        </label>
      )}

      {service?.requiresDoctor && (
        <label className="block">
          <span className="mb-1 block text-xs font-semibold text-foreground/60">Doctor</span>
          <select value={doctorId} onChange={(e) => setDoctorId(e.target.value)} className="w-full rounded-lg border border-black/10 p-2 text-sm">
            <option value="">—</option>
            {service.doctors.map((d) => <option key={d.id} value={d.id}>{d.nameEn}</option>)}
          </select>
        </label>
      )}

      <div className="grid grid-cols-2 gap-3">
        <label className="block">
          <span className="mb-1 block text-xs font-semibold text-foreground/60">Date</span>
          <input type="date" value={date} onChange={(e) => { setDate(e.target.value); setTime("") }} required className="w-full rounded-lg border border-black/10 p-2 text-sm" />
        </label>
        <label className="block">
          <span className="mb-1 block text-xs font-semibold text-foreground/60">Time</span>
          <select value={time} onChange={(e) => setTime(e.target.value)} required disabled={!date || !doctorId} className="w-full rounded-lg border border-black/10 p-2 text-sm disabled:opacity-50">
            <option value="">{loadingSlots ? "Loading..." : "Select time"}</option>
            {slots.map((s) => <option key={s} value={s}>{s}</option>)}
          </select>
        </label>
      </div>

      <div className="grid grid-cols-2 gap-3">
        <Field name="customerName" label="Customer Name *" required />
        <Field name="customerPhone" label="Phone *" required />
      </div>
      <Field name="customerEmail" label="Email (optional)" />

      <div className="grid grid-cols-2 gap-3">
        <Field name="petName" label="Pet Name *" required />
        <label className="block">
          <span className="mb-1 block text-xs font-semibold text-foreground/60">Pet Type</span>
          <select name="petType" className="w-full rounded-lg border border-black/10 p-2 text-sm">
            {ANIMAL_TYPES.map((a) => <option key={a} value={a}>{a}</option>)}
          </select>
        </label>
      </div>

      <label className="block">
        <span className="mb-1 block text-xs font-semibold text-foreground/60">Notes</span>
        <textarea name="notes" rows={2} className="w-full rounded-lg border border-black/10 p-2 text-sm" />
      </label>

      {error && <p className="text-sm font-medium text-red-600">{error}</p>}
      <button disabled={saving} className="w-full rounded-full bg-brand py-3 font-bold text-white disabled:opacity-50">
        {saving ? "Creating..." : "Create Appointment"}
      </button>
    </form>
  )
}

function Field({ name, label, required }: { name: string; label: string; required?: boolean }) {
  return (
    <label className="block">
      <span className="mb-1 block text-xs font-semibold text-foreground/60">{label}</span>
      <input name={name} required={required} className="w-full rounded-lg border border-black/10 p-2 text-sm" />
    </label>
  )
}
