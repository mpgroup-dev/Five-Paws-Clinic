"use client"

import { useState } from "react"
import { useRouter } from "next/navigation"
import Image from "next/image"

type Variant = { id: string; labelEn: string | null; labelAr: string | null; priceSar: number; isDefault: boolean }
type Category = { id: string; nameEn: string }
type Doctor = { id: string; nameEn: string }

const ANIMAL_TYPES = ["CAT", "DOG", "CAT_AND_DOG", "BIRD", "FISH", "TURTLE", "SMALL_PET", "OTHER", "UNSPECIFIED"]

export default function ServiceEditForm({
  service,
  categories,
  doctors,
}: {
  service: {
    id: string
    nameEn: string
    nameAr: string
    descriptionEn: string | null
    descriptionAr: string | null
    categoryId: string | null
    animalType: string
    durationMinutes: number | null
    requiresDoctor: boolean
    isActive: boolean
    isFeatured: boolean
    imageUrl: string | null
    variants: Variant[]
    doctorIds: string[]
  }
  categories: Category[]
  doctors: Doctor[]
}) {
  const router = useRouter()
  const [form, setForm] = useState({
    nameEn: service.nameEn,
    nameAr: service.nameAr,
    descriptionEn: service.descriptionEn ?? "",
    descriptionAr: service.descriptionAr ?? "",
    categoryId: service.categoryId ?? "",
    animalType: service.animalType,
    durationMinutes: service.durationMinutes ?? 30,
    requiresDoctor: service.requiresDoctor,
    isActive: service.isActive,
    isFeatured: service.isFeatured,
  })
  const [variants, setVariants] = useState(service.variants)
  const [doctorIds, setDoctorIds] = useState<string[]>(service.doctorIds)
  const [imageUrl, setImageUrl] = useState(service.imageUrl)
  const [uploading, setUploading] = useState(false)
  const [saving, setSaving] = useState(false)

  async function uploadImage(file: File) {
    setUploading(true)
    const fd = new FormData()
    fd.append("file", file)
    fd.append("serviceId", service.id)
    const res = await fetch("/api/admin/services/upload-image", { method: "POST", body: fd })
    if (res.ok) {
      const { url } = await res.json()
      setImageUrl(url)
    }
    setUploading(false)
  }

  function toggleDoctor(id: string) {
    setDoctorIds((prev) => (prev.includes(id) ? prev.filter((d) => d !== id) : [...prev, id]))
  }

  async function save() {
    setSaving(true)
    await fetch(`/api/admin/services/${service.id}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ ...form, imageUrl, variants, doctorIds }),
    })
    setSaving(false)
    router.refresh()
  }

  async function remove() {
    if (!confirm("Delete this service? This cannot be undone.")) return
    await fetch(`/api/admin/services/${service.id}`, { method: "DELETE" })
    router.push("/admin/services")
  }

  return (
    <div className="space-y-6">
      <div className="rounded-xl border border-black/5 bg-white p-5">
        <h2 className="mb-3 font-bold">Image</h2>
        <div className="flex items-center gap-3">
          <div className="relative h-20 w-20 overflow-hidden rounded-lg bg-brand-tint/50">
            {imageUrl && <Image src={imageUrl} alt="" fill className="object-cover" />}
          </div>
          <label className="cursor-pointer rounded-full border border-black/10 px-4 py-2 text-sm font-semibold">
            {uploading ? "Uploading..." : "Upload"}
            <input type="file" accept="image/*" className="hidden" onChange={(e) => e.target.files?.[0] && uploadImage(e.target.files[0])} />
          </label>
        </div>
      </div>

      <div className="grid grid-cols-2 gap-4 rounded-xl border border-black/5 bg-white p-5">
        <Field label="Name (English)" value={form.nameEn} onChange={(v) => setForm((f) => ({ ...f, nameEn: v }))} />
        <Field label="Name (Arabic)" value={form.nameAr} onChange={(v) => setForm((f) => ({ ...f, nameAr: v }))} dir="rtl" />
        <div className="col-span-2"><TextArea label="Description (English)" value={form.descriptionEn} onChange={(v) => setForm((f) => ({ ...f, descriptionEn: v }))} /></div>
        <div className="col-span-2"><TextArea label="Description (Arabic)" value={form.descriptionAr} onChange={(v) => setForm((f) => ({ ...f, descriptionAr: v }))} dir="rtl" /></div>

        <label className="block">
          <span className="mb-1 block text-xs font-semibold text-foreground/60">Category</span>
          <select value={form.categoryId} onChange={(e) => setForm((f) => ({ ...f, categoryId: e.target.value }))} className="w-full rounded-lg border border-black/10 p-2 text-sm">
            <option value="">—</option>
            {categories.map((c) => <option key={c.id} value={c.id}>{c.nameEn}</option>)}
          </select>
        </label>
        <label className="block">
          <span className="mb-1 block text-xs font-semibold text-foreground/60">Animal Type</span>
          <select value={form.animalType} onChange={(e) => setForm((f) => ({ ...f, animalType: e.target.value }))} className="w-full rounded-lg border border-black/10 p-2 text-sm">
            {ANIMAL_TYPES.map((a) => <option key={a} value={a}>{a}</option>)}
          </select>
        </label>
        <label className="block">
          <span className="mb-1 block text-xs font-semibold text-foreground/60">Duration (minutes)</span>
          <input type="number" value={form.durationMinutes} onChange={(e) => setForm((f) => ({ ...f, durationMinutes: Number(e.target.value) }))} className="w-full rounded-lg border border-black/10 p-2 text-sm" />
        </label>
        <div className="flex items-end gap-4">
          <label className="flex items-center gap-2 text-sm"><input type="checkbox" checked={form.requiresDoctor} onChange={(e) => setForm((f) => ({ ...f, requiresDoctor: e.target.checked }))} /> Requires doctor</label>
        </div>
        <label className="flex items-center gap-2 text-sm"><input type="checkbox" checked={form.isActive} onChange={(e) => setForm((f) => ({ ...f, isActive: e.target.checked }))} /> Active</label>
        <label className="flex items-center gap-2 text-sm"><input type="checkbox" checked={form.isFeatured} onChange={(e) => setForm((f) => ({ ...f, isFeatured: e.target.checked }))} /> Featured on homepage</label>
      </div>

      {form.requiresDoctor && (
        <div className="rounded-xl border border-black/5 bg-white p-5">
          <h2 className="mb-3 font-bold">Assigned Doctors</h2>
          <div className="flex flex-wrap gap-2">
            {doctors.map((d) => (
              <button key={d.id} onClick={() => toggleDoctor(d.id)} type="button" className={`rounded-full border px-3 py-1.5 text-sm font-semibold ${doctorIds.includes(d.id) ? "border-brand bg-brand text-white" : "border-black/10"}`}>
                {d.nameEn}
              </button>
            ))}
          </div>
        </div>
      )}

      <div className="rounded-xl border border-black/5 bg-white p-5">
        <div className="mb-3 flex items-center justify-between">
          <h2 className="font-bold">Price Options</h2>
          <button
            type="button"
            onClick={() => setVariants((v) => [...v, { id: `new-${Date.now()}`, labelEn: "", labelAr: "", priceSar: 0, isDefault: v.length === 0 }])}
            className="text-sm font-semibold text-brand hover:underline"
          >
            + Add option
          </button>
        </div>
        <div className="space-y-2">
          {variants.map((v, i) => (
            <div key={v.id} className="grid grid-cols-4 gap-2">
              <input value={v.labelEn ?? ""} onChange={(e) => setVariants((vs) => vs.map((x, j) => j === i ? { ...x, labelEn: e.target.value } : x))} placeholder="Label (EN) — optional" className="rounded-lg border border-black/10 p-2 text-sm" />
              <input value={v.labelAr ?? ""} dir="rtl" onChange={(e) => setVariants((vs) => vs.map((x, j) => j === i ? { ...x, labelAr: e.target.value } : x))} placeholder="التسمية (اختياري)" className="rounded-lg border border-black/10 p-2 text-sm" />
              <input type="number" step="0.01" value={v.priceSar} onChange={(e) => setVariants((vs) => vs.map((x, j) => j === i ? { ...x, priceSar: Number(e.target.value) } : x))} placeholder="Price SAR" className="rounded-lg border border-black/10 p-2 text-sm" />
              <button type="button" onClick={() => setVariants((vs) => vs.filter((_, j) => j !== i))} className="text-sm font-semibold text-red-600">Remove</button>
            </div>
          ))}
        </div>
      </div>

      <div className="flex items-center justify-between">
        <button onClick={save} disabled={saving} className="rounded-full bg-brand px-6 py-3 font-bold text-white disabled:opacity-50">
          {saving ? "Saving..." : "Save Changes"}
        </button>
        <button onClick={remove} className="text-sm font-semibold text-red-600">Delete Service</button>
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
