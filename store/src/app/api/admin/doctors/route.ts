import { NextRequest, NextResponse } from "next/server"
import { prisma } from "@/lib/prisma"
import { getAdminSession } from "@/lib/adminAuth"

export async function POST(req: NextRequest) {
  const session = await getAdminSession()
  if (!session) return NextResponse.json({ error: "Unauthorized" }, { status: 401 })

  const body = await req.json()
  if (!body.nameEn || !body.nameAr) {
    return NextResponse.json({ error: "Name (EN/AR) is required" }, { status: 400 })
  }

  const doctor = await prisma.doctor.create({
    data: {
      nameEn: body.nameEn,
      nameAr: body.nameAr,
      titleEn: body.titleEn || null,
      titleAr: body.titleAr || null,
      isActive: true,
    },
  })

  return NextResponse.json({ id: doctor.id }, { status: 201 })
}
