"use client"

import { useState } from "react"
import { useRouter } from "next/navigation"

const WEEKDAYS = ["Sunday", "Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday"]

type Hour = { weekday: number; isClosed: boolean; startTime: string | null; endTime: string | null }

export default function WorkingHoursForm({ initialHours }: { initialHours: Hour[] }) {
  const router = useRouter()
  const [hours, setHours] = useState<Hour[]>(
    Array.from({ length: 7 }, (_, weekday) => initialHours.find((h) => h.weekday === weekday) ?? { weekday, isClosed: true, startTime: "09:00", endTime: "23:00" }),
  )
  const [saving, setSaving] = useState(false)

  async function save() {
    setSaving(true)
    await fetch("/api/admin/working-hours", {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ hours }),
    })
    setSaving(false)
    router.refresh()
  }

  return (
    <div className="rounded-xl border border-black/5 bg-white p-5">
      <div className="space-y-2">
        {hours.map((h, i) => (
          <div key={h.weekday} className="grid grid-cols-4 items-center gap-2">
            <label className="flex items-center gap-2 text-sm font-medium">
              <input
                type="checkbox"
                checked={!h.isClosed}
                onChange={(e) => setHours((hs) => hs.map((x, j) => j === i ? { ...x, isClosed: !e.target.checked } : x))}
              />
              {WEEKDAYS[h.weekday]}
            </label>
            <input
              type="time"
              value={h.startTime ?? "09:00"}
              disabled={h.isClosed}
              onChange={(e) => setHours((hs) => hs.map((x, j) => j === i ? { ...x, startTime: e.target.value } : x))}
              className="rounded-lg border border-black/10 p-2 text-sm disabled:opacity-40"
            />
            <input
              type="time"
              value={h.endTime ?? "23:00"}
              disabled={h.isClosed}
              onChange={(e) => setHours((hs) => hs.map((x, j) => j === i ? { ...x, endTime: e.target.value } : x))}
              className="rounded-lg border border-black/10 p-2 text-sm disabled:opacity-40"
            />
            {h.isClosed && <span className="text-xs text-foreground/50">Closed</span>}
          </div>
        ))}
      </div>
      <button onClick={save} disabled={saving} className="mt-5 rounded-full bg-brand px-6 py-2.5 text-sm font-bold text-white disabled:opacity-50">
        {saving ? "Saving..." : "Save Hours"}
      </button>
    </div>
  )
}
