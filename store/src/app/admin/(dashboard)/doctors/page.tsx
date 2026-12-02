import { prisma } from "@/lib/prisma"
import Link from "next/link"
import Image from "next/image"

export default async function AdminDoctorsPage() {
  const doctors = await prisma.doctor.findMany({
    include: { services: true, _count: { select: { appointments: true } } },
    orderBy: { nameEn: "asc" },
  })

  return (
    <div>
      <div className="mb-6 flex items-center justify-between">
        <h1 className="text-2xl font-bold text-brand-dark">Doctors</h1>
        <Link href="/admin/doctors/new" className="rounded-full bg-brand px-5 py-2.5 text-sm font-bold text-white">
          + Add Doctor
        </Link>
      </div>

      <div className="grid gap-4 sm:grid-cols-2">
        {doctors.map((d) => (
          <Link key={d.id} href={`/admin/doctors/${d.id}`} className="flex items-center gap-4 rounded-xl border border-black/5 bg-white p-4 hover:border-brand">
            <div className="relative h-14 w-14 shrink-0 overflow-hidden rounded-full bg-brand-tint/50">
              {d.photoUrl && <Image src={d.photoUrl} alt="" fill className="object-cover" />}
            </div>
            <div className="min-w-0 flex-1">
              <p className="font-semibold">{d.nameEn}</p>
              <p className="text-xs text-foreground/50">{d.titleEn} · {d.services.length} services · {d._count.appointments} appointments</p>
            </div>
            <span className={`rounded-full px-2 py-0.5 text-xs font-bold ${d.isActive ? "bg-emerald-100 text-emerald-700" : "bg-black/5 text-foreground/50"}`}>
              {d.isActive ? "Active" : "Inactive"}
            </span>
          </Link>
        ))}
      </div>
    </div>
  )
}
