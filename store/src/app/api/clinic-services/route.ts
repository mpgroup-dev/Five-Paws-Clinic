import { NextResponse } from "next/server"
import { prisma } from "@/lib/prisma"

// Public endpoint for the booking widget — only active services.
export async function GET() {
  const categories = await prisma.clinicServiceCategory.findMany({
    include: {
      services: {
        where: { isActive: true },
        include: {
          variants: { orderBy: { sortOrder: "asc" } },
          doctors: { include: { doctor: true }, where: { doctor: { isActive: true } } },
        },
        orderBy: { sortOrder: "asc" },
      },
    },
    orderBy: { sortOrder: "asc" },
  })

  return NextResponse.json({ categories })
}
