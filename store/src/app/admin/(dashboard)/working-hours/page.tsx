import { prisma } from "@/lib/prisma"
import WorkingHoursForm from "@/components/admin/WorkingHoursForm"

export default async function AdminWorkingHoursPage() {
  const hours = await prisma.clinicWorkingHours.findMany({ orderBy: { weekday: "asc" } })

  return (
    <div className="max-w-2xl">
      <h1 className="mb-2 text-2xl font-bold text-brand-dark">Clinic Working Hours</h1>
      <p className="mb-6 text-sm text-foreground/60">
        These are the clinic-wide default hours. Each doctor can also have their own schedule from the Doctors page.
      </p>
      <WorkingHoursForm initialHours={hours} />
    </div>
  )
}
