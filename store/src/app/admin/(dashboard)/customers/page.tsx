import { prisma } from "@/lib/prisma"
import Link from "next/link"

export default async function AdminCustomersPage() {
  const appointments = await prisma.appointment.findMany({
    select: { customerName: true, customerPhone: true, customerEmail: true, petName: true, scheduledAt: true, id: true },
    orderBy: { scheduledAt: "desc" },
  })

  const byPhone = new Map<string, { name: string; phone: string; email: string | null; pets: Set<string>; count: number; last: Date; lastId: string }>()
  for (const a of appointments) {
    const existing = byPhone.get(a.customerPhone)
    if (existing) {
      existing.count++
      existing.pets.add(a.petName)
      if (a.scheduledAt > existing.last) { existing.last = a.scheduledAt; existing.lastId = a.id }
    } else {
      byPhone.set(a.customerPhone, {
        name: a.customerName,
        phone: a.customerPhone,
        email: a.customerEmail,
        pets: new Set([a.petName]),
        count: 1,
        last: a.scheduledAt,
        lastId: a.id,
      })
    }
  }
  const customers = Array.from(byPhone.values()).sort((a, b) => b.last.getTime() - a.last.getTime())

  return (
    <div>
      <h1 className="mb-6 text-2xl font-bold text-brand-dark">Customers</h1>
      <div className="overflow-x-auto rounded-xl border border-black/5 bg-white">
        <table className="w-full text-sm">
          <thead className="border-b border-black/5 bg-brand-tint/40">
            <tr>
              {["Name", "Phone", "Email", "Pets", "Appointments", "Last Visit", ""].map((h) => (
                <th key={h} className="p-3 text-start font-semibold">{h}</th>
              ))}
            </tr>
          </thead>
          <tbody>
            {customers.map((c) => (
              <tr key={c.phone} className="border-b border-black/5 last:border-0">
                <td className="p-3 font-medium">{c.name}</td>
                <td className="p-3">{c.phone}</td>
                <td className="p-3">{c.email ?? "—"}</td>
                <td className="p-3">{Array.from(c.pets).join(", ")}</td>
                <td className="p-3">{c.count}</td>
                <td className="p-3">{c.last.toLocaleDateString()}</td>
                <td className="p-3">
                  <Link href={`/admin/appointments/${c.lastId}`} className="font-semibold text-brand hover:underline">View Last</Link>
                </td>
              </tr>
            ))}
            {customers.length === 0 && (
              <tr><td colSpan={7} className="p-8 text-center text-foreground/50">No customers yet.</td></tr>
            )}
          </tbody>
        </table>
      </div>
    </div>
  )
}
