import { prisma } from "@/lib/prisma"
import NewServiceForm from "@/components/admin/NewServiceForm"

export default async function NewServicePage() {
  const categories = await prisma.clinicServiceCategory.findMany({ orderBy: { sortOrder: "asc" } })
  return (
    <div className="max-w-lg">
      <h1 className="mb-6 text-2xl font-bold text-brand-dark">Add Service</h1>
      <NewServiceForm categories={categories} />
    </div>
  )
}
