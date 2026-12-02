import { prisma } from "@/lib/prisma"
import Link from "next/link"
import { Prisma } from "@prisma/client"

export default async function AdminAppointmentsPage({
  searchParams,
}: {
  searchParams: Promise<{ status?: string; doctorId?: string; serviceId?: string; date?: string }>
}) {
  const sp = await searchParams
  const where: Prisma.AppointmentWhereInput = {}
  if (sp.status) where.status = sp.status as Prisma.EnumAppointmentStatusFilter["equals"]
  if (sp.doctorId) where.doctorId = sp.doctorId
  if (sp.serviceId) where.serviceId = sp.serviceId
  if (sp.date) {
    const start = new Date(sp.date)
    const end = new Date(sp.date)
    end.setDate(end.getDate() + 1)
    where.scheduledAt = { gte: start, lt: end }
  }

  const [appointments, doctors, services, statusCounts] = await Promise.all([
    prisma.appointment.findMany({
      where,
      include: { service: true, doctor: true, variant: true },
      orderBy: { scheduledAt: "desc" },
      take: 100,
    }),
    prisma.doctor.findMany({ orderBy: { nameEn: "asc" } }),
    prisma.clinicService.findMany({ orderBy: { nameEn: "asc" } }),
    prisma.appointment.groupBy({ by: ["status"], _count: true }),
  ])

  const countMap = Object.fromEntries(statusCounts.map((c) => [c.status, c._count]))
  const STATUSES = ["PENDING", "CONFIRMED", "COMPLETED", "CANCELLED", "RESCHEDULED"]

  return (
    <div>
      <div className="mb-6 flex items-center justify-between">
        <h1 className="text-2xl font-bold text-brand-dark">Appointments</h1>
        <Link href="/admin/appointments/new" className="rounded-full bg-brand px-5 py-2.5 text-sm font-bold text-white">
          + New Appointment
        </Link>
      </div>

      <div className="mb-4 flex flex-wrap gap-2 text-sm">
        <FilterLink href="/admin/appointments" active={!sp.status} label={`All (${appointments.length})`} />
        {STATUSES.map((s) => (
          <FilterLink key={s} href={`/admin/appointments?status=${s}`} active={sp.status === s} label={`${s} (${countMap[s] ?? 0})`} />
        ))}
      </div>

      <form className="mb-4 flex flex-wrap gap-2 text-sm" method="get">
        <select name="doctorId" defaultValue={sp.doctorId ?? ""} className="rounded-lg border border-black/10 p-2">
          <option value="">All Doctors</option>
          {doctors.map((d) => <option key={d.id} value={d.id}>{d.nameEn}</option>)}
        </select>
        <select name="serviceId" defaultValue={sp.serviceId ?? ""} className="rounded-lg border border-black/10 p-2">
          <option value="">All Services</option>
          {services.map((s) => <option key={s.id} value={s.id}>{s.nameEn}</option>)}
        </select>
        <input type="date" name="date" defaultValue={sp.date ?? ""} className="rounded-lg border border-black/10 p-2" />
        <button className="rounded-lg bg-brand-tint px-4 py-2 font-semibold text-brand-dark">Filter</button>
      </form>

      <div className="overflow-x-auto rounded-xl border border-black/5 bg-white">
        <table className="w-full text-sm">
          <thead className="border-b border-black/5 bg-brand-tint/40">
            <tr>
              {["Ref #", "Customer", "Pet", "Service", "Doctor", "Date & Time", "Status", ""].map((h) => (
                <th key={h} className="p-3 text-start font-semibold">{h}</th>
              ))}
            </tr>
          </thead>
          <tbody>
            {appointments.map((a) => (
              <tr key={a.id} className="border-b border-black/5 last:border-0">
                <td className="p-3 font-semibold">{a.appointmentNumber}</td>
                <td className="p-3">{a.customerName}<br /><span className="text-xs text-foreground/50">{a.customerPhone}</span></td>
                <td className="p-3">{a.petName}</td>
                <td className="p-3">{a.service.nameEn}{a.variant?.labelEn ? ` (${a.variant.labelEn})` : ""}</td>
                <td className="p-3">{a.doctor?.nameEn ?? "—"}</td>
                <td className="p-3">{new Date(a.scheduledAt).toLocaleString()}</td>
                <td className="p-3">
                  <span className={`rounded-full px-2 py-0.5 text-xs font-bold ${statusColor(a.status)}`}>{a.status}</span>
                </td>
                <td className="p-3">
                  <Link href={`/admin/appointments/${a.id}`} className="font-semibold text-brand hover:underline">View</Link>
                </td>
              </tr>
            ))}
            {appointments.length === 0 && (
              <tr><td colSpan={8} className="p-8 text-center text-foreground/50">No appointments found.</td></tr>
            )}
          </tbody>
        </table>
      </div>
    </div>
  )
}

function statusColor(status: string) {
  switch (status) {
    case "CONFIRMED": return "bg-emerald-100 text-emerald-700"
    case "COMPLETED": return "bg-blue-100 text-blue-700"
    case "CANCELLED": return "bg-red-100 text-red-700"
    case "RESCHEDULED": return "bg-purple-100 text-purple-700"
    default: return "bg-amber-100 text-amber-700"
  }
}

function FilterLink({ href, active, label }: { href: string; active: boolean; label: string }) {
  return (
    <Link href={href} className={`rounded-full px-3 py-1.5 font-semibold ${active ? "bg-brand text-white" : "bg-brand-tint text-brand-dark"}`}>
      {label}
    </Link>
  )
}
