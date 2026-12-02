import { prisma } from "@/lib/prisma"
import NewAppointmentForm from "@/components/admin/NewAppointmentForm"

export default async function NewAppointmentPage() {
  const services = await prisma.clinicService.findMany({
    where: { isActive: true },
    include: { variants: true, doctors: { include: { doctor: true } } },
    orderBy: { nameEn: "asc" },
  })

  return (
    <div className="max-w-xl">
      <h1 className="mb-6 text-2xl font-bold text-brand-dark">New Appointment</h1>
      <NewAppointmentForm
        services={services.map((s) => ({
          ...s,
          variants: s.variants.map((v) => ({ ...v, priceSar: Number(v.priceSar) })),
          doctors: s.doctors.map((ds) => ds.doctor),
        }))}
      />
    </div>
  )
}
