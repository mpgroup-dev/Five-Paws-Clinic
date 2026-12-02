import { prisma } from "@/lib/prisma"
import Link from "next/link"
import { DollarSign, ShoppingBag, Clock, AlertTriangle, CalendarDays, CheckCircle2 } from "lucide-react"

export default async function AdminDashboardPage() {
  const todayStart = new Date()
  todayStart.setHours(0, 0, 0, 0)
  const todayEnd = new Date(todayStart)
  todayEnd.setDate(todayEnd.getDate() + 1)

  const [
    totalOrders,
    pendingOrders,
    paidOrders,
    lowStock,
    draftProducts,
    totalAppointments,
    todaysAppointments,
    pendingAppointments,
    confirmedAppointments,
    completedAppointments,
    cancelledAppointments,
    recentAppointments,
    recentOrders,
  ] = await Promise.all([
    prisma.order.count(),
    prisma.order.count({ where: { status: "PENDING_PAYMENT" } }),
    prisma.order.findMany({ where: { paymentStatus: "PAID" }, select: { totalSar: true } }),
    prisma.productVariant.count({ where: { stock: { lte: 5, gt: 0 } } }),
    prisma.product.count({ where: { status: "DRAFT" } }),
    prisma.appointment.count(),
    prisma.appointment.count({ where: { scheduledAt: { gte: todayStart, lt: todayEnd } } }),
    prisma.appointment.count({ where: { status: "PENDING" } }),
    prisma.appointment.count({ where: { status: "CONFIRMED" } }),
    prisma.appointment.count({ where: { status: "COMPLETED" } }),
    prisma.appointment.count({ where: { status: "CANCELLED" } }),
    prisma.appointment.findMany({ orderBy: { createdAt: "desc" }, take: 5, include: { service: true } }),
    prisma.order.findMany({ orderBy: { createdAt: "desc" }, take: 5 }),
  ])

  const totalRevenue = paidOrders.reduce((sum, o) => sum + Number(o.totalSar), 0)

  return (
    <div>
      <h1 className="mb-6 text-2xl font-bold text-brand-dark">Dashboard</h1>

      <h2 className="mb-3 text-sm font-bold uppercase tracking-wide text-foreground/50">Clinic</h2>
      <div className="mb-8 grid gap-4 sm:grid-cols-2 lg:grid-cols-5">
        <Stat icon={<CalendarDays size={20} />} label="Total Appointments" value={totalAppointments} />
        <Stat icon={<CalendarDays size={20} />} label="Today's Appointments" value={todaysAppointments} />
        <Stat icon={<Clock size={20} />} label="Pending" value={pendingAppointments} warn={pendingAppointments > 0} />
        <Stat icon={<CheckCircle2 size={20} />} label="Confirmed" value={confirmedAppointments} />
        <Stat icon={<CheckCircle2 size={20} />} label="Completed" value={completedAppointments} />
      </div>

      <h2 className="mb-3 text-sm font-bold uppercase tracking-wide text-foreground/50">Store</h2>
      <div className="mb-8 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <Stat icon={<DollarSign size={20} />} label="Total Revenue (Paid)" value={`${totalRevenue.toFixed(2)} SAR`} />
        <Stat icon={<ShoppingBag size={20} />} label="Total Orders" value={totalOrders} />
        <Stat icon={<Clock size={20} />} label="Pending Payment" value={pendingOrders} />
        <Stat icon={<AlertTriangle size={20} />} label="Low Stock Variants" value={lowStock} warn />
      </div>

      <div className="grid gap-4 sm:grid-cols-2">
        <div className="rounded-xl border border-black/5 bg-white p-5">
          <h3 className="mb-3 font-bold">Recent Bookings</h3>
          <div className="space-y-2 text-sm">
            {recentAppointments.map((a) => (
              <Link key={a.id} href={`/admin/appointments/${a.id}`} className="flex justify-between border-b border-black/5 pb-2 last:border-0 hover:text-brand-dark">
                <span>{a.customerName} — {a.service.nameEn}</span>
                <span className="text-foreground/50">{new Date(a.scheduledAt).toLocaleDateString()}</span>
              </Link>
            ))}
            {recentAppointments.length === 0 && <p className="text-foreground/50">No appointments yet.</p>}
          </div>
        </div>
        <div className="rounded-xl border border-black/5 bg-white p-5">
          <h3 className="mb-3 font-bold">Recent Orders</h3>
          <div className="space-y-2 text-sm">
            {recentOrders.map((o) => (
              <Link key={o.id} href={`/admin/orders/${o.id}`} className="flex justify-between border-b border-black/5 pb-2 last:border-0 hover:text-brand-dark">
                <span>{o.orderNumber} — {o.guestFullName}</span>
                <span className="text-foreground/50">{Number(o.totalSar).toFixed(2)} SAR</span>
              </Link>
            ))}
            {recentOrders.length === 0 && <p className="text-foreground/50">No orders yet.</p>}
          </div>
        </div>
      </div>

      {draftProducts > 0 && (
        <div className="mt-6 rounded-xl border border-amber-200 bg-amber-50 p-4 text-sm text-amber-800">
          <strong>{draftProducts} products</strong> are currently in <strong>Draft</strong> status (missing image,
          price, category or species confirmation) and are not visible on the storefront. Review them under{" "}
          <a href="/admin/products?status=DRAFT" className="underline">Products</a>.
        </div>
      )}
    </div>
  )
}

function Stat({ icon, label, value, warn }: { icon: React.ReactNode; label: string; value: string | number; warn?: boolean }) {
  return (
    <div className="rounded-2xl border border-black/5 bg-white p-5">
      <span className={warn ? "text-amber-500" : "text-brand"}>{icon}</span>
      <p className="mt-2 text-2xl font-bold">{value}</p>
      <p className="text-xs text-foreground/50">{label}</p>
    </div>
  )
}
