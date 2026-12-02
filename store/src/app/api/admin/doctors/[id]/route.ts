import { NextRequest, NextResponse } from "next/server"
import { prisma } from "@/lib/prisma"
import { getAdminSession } from "@/lib/adminAuth"

export async function PATCH(req: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  const session = await getAdminSession()
  if (!session) return NextResponse.json({ error: "Unauthorized" }, { status: 401 })

  const { id } = await params
  const { workingHours, ...fields } = await req.json()

  await prisma.doctor.update({
    where: { id },
    data: {
      nameEn: fields.nameEn,
      nameAr: fields.nameAr,
      titleEn: fields.titleEn || null,
      titleAr: fields.titleAr || null,
      specialtyEn: fields.specialtyEn || null,
      specialtyAr: fields.specialtyAr || null,
      bioEn: fields.bioEn || null,
      bioAr: fields.bioAr || null,
      photoUrl: fields.photoUrl || null,
      isActive: fields.isActive,
    },
  })

  if (Array.isArray(workingHours)) {
    await prisma.doctorWorkingHours.deleteMany({ where: { doctorId: id } })
    await prisma.doctorWorkingHours.createMany({
      data: workingHours
        .filter((h: { isActive: boolean }) => h.isActive)
        .map((h: { weekday: number; startTime: string; endTime: string }) => ({
          doctorId: id,
          weekday: h.weekday,
          startTime: h.startTime,
          endTime: h.endTime,
          isActive: true,
        })),
    })
  }

  return NextResponse.json({ ok: true })
}

export async function DELETE(_req: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  const session = await getAdminSession()
  if (!session) return NextResponse.json({ error: "Unauthorized" }, { status: 401 })
  const { id } = await params
  await prisma.doctor.delete({ where: { id } })
  return NextResponse.json({ ok: true })
}
