"use client"

import { useState } from "react"
import { useRouter } from "next/navigation"

const STATUSES = ["PENDING", "CONFIRMED", "COMPLETED", "CANCELLED", "RESCHEDULED"]

export default function AppointmentActions({
  appointmentId,
  currentStatus,
  currentScheduledAt,
}: {
  appointmentId: string
  currentStatus: string
  currentScheduledAt: string
}) {
  const router = useRouter()
  const [status, setStatus] = useState(currentStatus)
  const [scheduledAt, setScheduledAt] = useState(toLocalInput(currentScheduledAt))
  const [cancelReason, setCancelReason] = useState("")
  const [saving, setSaving] = useState(false)

  async function save() {
    setSaving(true)
    await fetch(`/api/admin/appointments/${appointmentId}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        status,
        scheduledAt: new Date(scheduledAt).toISOString(),
        cancelReason: status === "CANCELLED" ? cancelReason : undefined,
      }),
    })
    setSaving(false)
    router.refresh()
  }

  return (
    <div className="space-y-3">
      <label className="block">
        <span className="mb-1 block text-xs font-semibold text-foreground/60">Status</span>
        <select value={status} onChange={(e) => setStatus(e.target.value)} className="w-full rounded-lg border border-black/10 p-2 text-sm">
          {STATUSES.map((s) => <option key={s} value={s}>{s}</option>)}
        </select>
      </label>

      <label className="block">
        <span className="mb-1 block text-xs font-semibold text-foreground/60">Date & Time (reschedule)</span>
        <input type="datetime-local" value={scheduledAt} onChange={(e) => setScheduledAt(e.target.value)} className="w-full rounded-lg border border-black/10 p-2 text-sm" />
      </label>

      {status === "CANCELLED" && (
        <label className="block">
          <span className="mb-1 block text-xs font-semibold text-foreground/60">Cancellation Reason</span>
          <input value={cancelReason} onChange={(e) => setCancelReason(e.target.value)} className="w-full rounded-lg border border-black/10 p-2 text-sm" />
        </label>
      )}

      <button onClick={save} disabled={saving} className="rounded-full bg-brand px-5 py-2 text-sm font-bold text-white disabled:opacity-50">
        {saving ? "Saving..." : "Save"}
      </button>
    </div>
  )
}

function toLocalInput(iso: string) {
  const d = new Date(iso)
  const pad = (n: number) => String(n).padStart(2, "0")
  return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}T${pad(d.getHours())}:${pad(d.getMinutes())}`
}
