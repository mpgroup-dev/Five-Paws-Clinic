"use client"

import { useEffect, useRef, useState } from "react"
import { useRouter } from "next/navigation"
import { Bell, CalendarDays, ShoppingBag, CheckCheck } from "lucide-react"

type Notification = {
  id: string
  type: string
  title: string
  message: string
  referenceId: string | null
  referenceType: string | null
  isRead: boolean
  createdAt: string
}

const ICONS: Record<string, React.ReactNode> = {
  NEW_APPOINTMENT: <CalendarDays size={16} />,
  APPOINTMENT_CANCELLED: <CalendarDays size={16} />,
  APPOINTMENT_RESCHEDULED: <CalendarDays size={16} />,
  NEW_ORDER: <ShoppingBag size={16} />,
  PAYMENT_SUCCESS: <ShoppingBag size={16} />,
}

export default function NotificationBell() {
  const router = useRouter()
  const [open, setOpen] = useState(false)
  const [items, setItems] = useState<Notification[]>([])
  const [unreadCount, setUnreadCount] = useState(0)
  const ref = useRef<HTMLDivElement>(null)

  async function load() {
    const res = await fetch("/api/admin/notifications")
    if (res.ok) {
      const data = await res.json()
      setItems(data.items)
      setUnreadCount(data.unreadCount)
    }
  }

  useEffect(() => {
    load()
    const interval = setInterval(load, 20000) // near-real-time without a manual refresh
    return () => clearInterval(interval)
  }, [])

  useEffect(() => {
    function onClickOutside(e: MouseEvent) {
      if (ref.current && !ref.current.contains(e.target as Node)) setOpen(false)
    }
    document.addEventListener("mousedown", onClickOutside)
    return () => document.removeEventListener("mousedown", onClickOutside)
  }, [])

  async function markAllRead() {
    await fetch("/api/admin/notifications", { method: "PATCH" })
    setUnreadCount(0)
    setItems((prev) => prev.map((n) => ({ ...n, isRead: true })))
  }

  async function onClickItem(n: Notification) {
    if (!n.isRead) {
      await fetch(`/api/admin/notifications/${n.id}`, { method: "PATCH" })
      setItems((prev) => prev.map((x) => (x.id === n.id ? { ...x, isRead: true } : x)))
      setUnreadCount((c) => Math.max(0, c - 1))
    }
    setOpen(false)
    if (n.referenceType === "APPOINTMENT" && n.referenceId) {
      router.push(`/admin/appointments/${n.referenceId}`)
    } else if (n.referenceType === "ORDER" && n.referenceId) {
      router.push(`/admin/orders/${n.referenceId}`)
    }
  }

  return (
    <div className="relative" ref={ref}>
      <button
        onClick={() => setOpen((v) => !v)}
        className="relative rounded-full p-2 hover:bg-brand-tint"
        aria-label="Notifications"
      >
        <Bell size={19} />
        {unreadCount > 0 && (
          <span className="absolute -top-0.5 -end-0.5 flex h-4 min-w-4 items-center justify-center rounded-full bg-red-500 px-1 text-[10px] font-bold text-white">
            {unreadCount > 9 ? "9+" : unreadCount}
          </span>
        )}
      </button>

      {open && (
        <div className="absolute end-0 z-50 mt-2 w-80 rounded-xl border border-black/10 bg-white shadow-lg">
          <div className="flex items-center justify-between border-b border-black/5 p-3">
            <span className="text-sm font-bold">Notifications</span>
            {unreadCount > 0 && (
              <button onClick={markAllRead} className="flex items-center gap-1 text-xs font-semibold text-brand hover:underline">
                <CheckCheck size={14} /> Mark all read
              </button>
            )}
          </div>
          <div className="max-h-96 overflow-y-auto">
            {items.length === 0 && (
              <p className="p-6 text-center text-sm text-foreground/50">No notifications yet.</p>
            )}
            {items.map((n) => (
              <button
                key={n.id}
                onClick={() => onClickItem(n)}
                className={`flex w-full items-start gap-2.5 border-b border-black/5 p-3 text-start last:border-0 hover:bg-brand-tint/40 ${
                  !n.isRead ? "bg-brand-tint/20" : ""
                }`}
              >
                <span className="mt-0.5 text-brand">{ICONS[n.type] ?? <Bell size={16} />}</span>
                <span className="min-w-0 flex-1">
                  <span className="block text-sm font-semibold">{n.title}</span>
                  <span className="block text-xs text-foreground/60">{n.message}</span>
                  <span className="mt-0.5 block text-[11px] text-foreground/40">
                    {new Date(n.createdAt).toLocaleString()}
                  </span>
                </span>
                {!n.isRead && <span className="mt-1 h-2 w-2 shrink-0 rounded-full bg-brand" />}
              </button>
            ))}
          </div>
        </div>
      )}
    </div>
  )
}
