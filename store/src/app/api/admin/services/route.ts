import { NextRequest, NextResponse } from "next/server"
import { prisma } from "@/lib/prisma"
import { getAdminSession } from "@/lib/adminAuth"

export async function POST(req: NextRequest) {
  const session = await getAdminSession()
  if (!session) return NextResponse.json({ error: "Unauthorized" }, { status: 401 })

  const body = await req.json()
  if (!body.nameEn || !body.nameAr || !body.priceSar) {
    return NextResponse.json({ error: "Name (EN/AR) and price are required" }, { status: 400 })
  }

  const service = await prisma.clinicService.create({
    data: {
      nameEn: body.nameEn,
      nameAr: body.nameAr,
      categoryId: body.categoryId || null,
      requiresDoctor: true,
      isActive: false,
      variants: { create: [{ priceSar: Number(body.priceSar), isDefault: true }] },
    },
  })

  return NextResponse.json({ id: service.id }, { status: 201 })
}
