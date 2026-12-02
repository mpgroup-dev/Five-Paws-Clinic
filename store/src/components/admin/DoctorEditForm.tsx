"use client"

import { useState } from "react"
import { useRouter } from "next/navigation"
import Image from "next/image"

const WEEKDAYS = ["Sunday", "Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday"]

type WorkingHour = { weekday: number; startTime: string; endTime: string; isActive: boolean }

export default function DoctorEditForm({
  doctor,
}: {
  doctor: {
    id: string
    nameEn: string
    nameAr: string
    titleEn: string | null
    titleAr: string | null
    specialtyEn: string | null
    specialtyAr: string | null
    bioEn: string | null
    bioAr: string | null
    photoUrl: string | null
    isActive: boolean
    workingHours: WorkingHour[]
  }
}) {
  const router = useRouter()
  const [form, setForm] = useState({
    nameEn: doctor.nameEn,
    nameAr: doctor.nameAr,
    titleEn: doctor.titleEn ?? "",
    titleAr: doctor.titleAr ?? "",
    specialtyEn: doctor.specialtyEn ?? "",
    specialtyAr: doctor.specialtyAr ?? "",
    bioEn: doctor.bioEn ?? "",
    bioAr: doctor.bioAr ?? "",
    isActive: doctor.isActive,
  })
  const [photoUrl, setPhotoUrl] = useState(doctor.photoUrl)
  const [hours, setHours] = useState<WorkingHour[]>(
    Array.from({ length: 7 }, (_, weekday) => {
      const existing = doctor.workingHours.find((h) => h.weekday === weekday)
      return existing ?? { weekday, startTime: "09:00", endTime: "23:00", isActive: false }
    }),
  )
  const [uploading, setUploading] = useState(false)
  const [saving, setSaving] = useState(false)

  async function uploadPhoto(file: File) {
    setUploading(true)
    const fd = new FormData()
    fd.append("file", file)
    const res = await fetch("/api/admin/doctors/upload-image", { method: "POST", body: fd })
    if (res.ok) setPhotoUrl((await res.json()).url)
    setUploading(false)
  }

  async function save() {
    setSaving(true)
    await fetch(`/api/admin/doctors/${doctor.id}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ ...form, photoUrl, workingHours: hours }),
    })
    setSaving(false)
    router.refresh()
  }

  async function remove() {
    if (!confirm("Delete this doctor? This cannot be undone.")) return
    await fetch(`/api/admin/doctors/${doctor.id}`, { method: "DELETE" })
    router.push("/admin/doctors")
  }

  return (
    <div className="space-y-6">
      <div className="rounded-xl border border-black/5 bg-white p-5">
        <h2 className="mb-3 font-bold">Photo</h2>
        <div className="flex items-center gap-3">
          <div className="relative h-20 w-20 overflow-hidden rounded-full bg-brand-tint/50">
            {photoUrl && <Image src={photoUrl} alt="" fill className="object-cover" />}
          </div>
          <label className="cursor-pointer rounded-full border border-black/10 px-4 py-2 text-sm font-semibold">
            {uploading ? "Uploading..." : "Upload"}
            <input type="file" accept="image/*" className="hidden" onChange={(e) => e.target.files?.[0] && uploadPhoto(e.target.files[0])} />
          </label>
        </div>
      </div>

      <div className="grid grid-cols-2 gap-4 rounded-xl border border-black/5 bg-white p-5">
        <Field label="Name (English)" value={form.nameEn} onChange={(v) => setForm((f) => ({ ...f, nameEn: v }))} />
        <Field label="Name (Arabic)" value={form.nameAr} onChange={(v) => setForm((f) => ({ ...f, nameAr: v }))} dir="rtl" />
        <Field label="Title (English)" value={form.titleEn} onChange={(v) => setForm((f) => ({ ...f, titleEn: v }))} />
        <Field label="Title (Arabic)" value={form.titleAr} onChange={(v) => setForm((f) => ({ ...f, titleAr: v }))} dir="rtl" />
        <Field label="Specialty (English)" value={form.specialtyEn} onChange={(v) => setForm((f) => ({ ...f, specialtyEn: v }))} />
        <Field label="Specialty (Arabic)" value={form.specialtyAr} onChange={(v) => setForm((f) => ({ ...f, specialtyAr: v }))} dir="rtl" />
        <div className="col-span-2"><TextArea label="Bio (English)" value={form.bioEn} onChange={(v) => setForm((f) => ({ ...f, bioEn: v }))} /></div>
        <div className="col-span-2"><TextArea label="Bio (Arabic)" value={form.bioAr} onChange={(v) => setForm((f) => ({ ...f, bioAr: v }))} dir="rtl" /></div>
        <label className="flex items-center gap-2 text-sm"><input type="checkbox" checked={form.isActive} onChange={(e) => setForm((f) => ({ ...f, isActive: e.target.checked }))} /> Active</label>
      </div>

      <div className="rounded-xl border border-black/5 bg-white p-5">
        <h2 className="mb-3 font-bold">Working Hours</h2>
        <div className="space-y-2">
          {hours.map((h, i) => (
            <div key={h.weekday} className="grid grid-cols-4 items-center gap-2">
              <label className="flex items-center gap-2 text-sm font-medium">
                <input type="checkbox" checked={h.isActive} onChange={(e) => setHours((hs) => hs.map((x, j) => j === i ? { ...x, isActive: e.target.checked } : x))} />
                {WEEKDAYS[h.weekday]}
              </label>
              <input type="time" value={h.startTime} disabled={!h.isActive} onChange={(e) => setHours((hs) => hs.map((x, j) => j === i ? { ...x, startTime: e.target.value } : x))} className="rounded-lg border border-black/10 p-2 text-sm disabled:opacity-40" />
              <input type="time" value={h.endTime} disabled={!h.isActive} onChange={(e) => setHours((hs) => hs.map((x, j) => j === i ? { ...x, endTime: e.target.value } : x))} className="rounded-lg border border-black/10 p-2 text-sm disabled:opacity-40" />
            </div>
          ))}
        </div>
      </div>

      <div className="flex items-center justify-between">
        <button onClick={save} disabled={saving} className="rounded-full bg-brand px-6 py-3 font-bold text-white disabled:opacity-50">
          {saving ? "Saving..." : "Save Changes"}
        </button>
        <button onClick={remove} className="text-sm font-semibold text-red-600">Delete Doctor</button>
      </div>
    </div>
  )
}

function Field({ label, value, onChange, dir }: { label: string; value: string; onChange: (v: string) => void; dir?: string }) {
  return (
    <label className="block">
      <span className="mb-1 block text-xs font-semibold text-foreground/60">{label}</span>
      <input value={value} dir={dir} onChange={(e) => onChange(e.target.value)} className="w-full rounded-lg border border-black/10 p-2 text-sm" />
    </label>
  )
}
function TextArea({ label, value, onChange, dir }: { label: string; value: string; onChange: (v: string) => void; dir?: string }) {
  return (
    <label className="block">
      <span className="mb-1 block text-xs font-semibold text-foreground/60">{label}</span>
      <textarea value={value} dir={dir} onChange={(e) => onChange(e.target.value)} rows={2} className="w-full rounded-lg border border-black/10 p-2 text-sm" />
    </label>
  )
}
