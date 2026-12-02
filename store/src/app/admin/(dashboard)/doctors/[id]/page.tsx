import { prisma } from "@/lib/prisma"
import { notFound } from "next/navigation"
import DoctorEditForm from "@/components/admin/DoctorEditForm"

export default async function AdminDoctorEditPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params
  const doctor = await prisma.doctor.findUnique({
    where: { id },
    include: { workingHours: { orderBy: { weekday: "asc" } } },
  })
  if (!doctor) notFound()

  return (
    <div className="max-w-2xl">
      <h1 className="mb-6 text-2xl font-bold text-brand-dark">Edit Doctor</h1>
      <DoctorEditForm doctor={doctor} />
    </div>
  )
}
