import { prisma } from "@/lib/prisma"
import Link from "next/link"

export default async function AdminServicesPage() {
  const categories = await prisma.clinicServiceCategory.findMany({
    include: { services: { include: { variants: true }, orderBy: { sortOrder: "asc" } } },
    orderBy: { sortOrder: "asc" },
  })

  return (
    <div>
      <div className="mb-6 flex items-center justify-between">
        <h1 className="text-2xl font-bold text-brand-dark">Services</h1>
        <Link href="/admin/services/new" className="rounded-full bg-brand px-5 py-2.5 text-sm font-bold text-white">
          + Add Service
        </Link>
      </div>

      <div className="space-y-6">
        {categories.map((cat) => (
          <div key={cat.id} className="rounded-xl border border-black/5 bg-white p-5">
            <h2 className="mb-3 font-bold">{cat.nameEn} <span className="text-foreground/40">· {cat.nameAr}</span></h2>
            <table className="w-full text-sm">
              <thead className="border-b border-black/5 text-start text-foreground/50">
                <tr>
                  <th className="p-2 text-start">Name</th>
                  <th className="p-2 text-start">Price Range</th>
                  <th className="p-2 text-start">Doctor Required</th>
                  <th className="p-2 text-start">Status</th>
                  <th className="p-2 text-start"></th>
                </tr>
              </thead>
              <tbody>
                {cat.services.map((s) => {
                  const prices = s.variants.map((v) => Number(v.priceSar))
                  return (
                    <tr key={s.id} className="border-b border-black/5 last:border-0">
                      <td className="p-2 font-medium">{s.nameEn}<br /><span className="text-xs text-foreground/50" dir="rtl">{s.nameAr}</span></td>
                      <td className="p-2">{prices.length ? `${Math.min(...prices)}–${Math.max(...prices)} SAR` : "—"}</td>
                      <td className="p-2">{s.requiresDoctor ? "Yes" : "No"}</td>
                      <td className="p-2">
                        <span className={`rounded-full px-2 py-0.5 text-xs font-bold ${s.isActive ? "bg-emerald-100 text-emerald-700" : "bg-black/5 text-foreground/50"}`}>
                          {s.isActive ? "Active" : "Inactive"}
                        </span>
                      </td>
                      <td className="p-2">
                        <Link href={`/admin/services/${s.id}`} className="font-semibold text-brand hover:underline">Edit</Link>
                      </td>
                    </tr>
                  )
                })}
              </tbody>
            </table>
          </div>
        ))}
      </div>
    </div>
  )
}
