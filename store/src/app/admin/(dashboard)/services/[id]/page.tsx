import { prisma } from "@/lib/prisma"
import { notFound } from "next/navigation"
import ServiceEditForm from "@/components/admin/ServiceEditForm"

export default async function AdminServiceEditPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params
  const [service, categories, doctors] = await Promise.all([
    prisma.clinicService.findUnique({
      where: { id },
      include: { variants: { orderBy: { sortOrder: "asc" } }, doctors: { include: { doctor: true } } },
    }),
    prisma.clinicServiceCategory.findMany({ orderBy: { sortOrder: "asc" } }),
    prisma.doctor.findMany({ where: { isActive: true }, orderBy: { nameEn: "asc" } }),
  ])
  if (!service) notFound()

  return (
    <div className="max-w-3xl">
      <h1 className="mb-6 text-2xl font-bold text-brand-dark">Edit Service</h1>
      <ServiceEditForm
        service={{
          ...service,
          variants: service.variants.map((v) => ({ ...v, priceSar: Number(v.priceSar) })),
          doctorIds: service.doctors.map((d) => d.doctorId),
        }}
        categories={categories}
        doctors={doctors}
      />
    </div>
  )
}
