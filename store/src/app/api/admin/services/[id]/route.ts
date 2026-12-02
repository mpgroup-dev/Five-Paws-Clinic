import { NextRequest, NextResponse } from "next/server"
import { prisma } from "@/lib/prisma"
import { getAdminSession } from "@/lib/adminAuth"

export async function PATCH(req: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  const session = await getAdminSession()
  if (!session) return NextResponse.json({ error: "Unauthorized" }, { status: 401 })

  const { id } = await params
  const body = await req.json()
  const { variants, doctorIds, ...fields } = body

  await prisma.clinicService.update({
    where: { id },
    data: {
      nameEn: fields.nameEn,
      nameAr: fields.nameAr,
      descriptionEn: fields.descriptionEn || null,
      descriptionAr: fields.descriptionAr || null,
      categoryId: fields.categoryId || null,
      animalType: fields.animalType,
      durationMinutes: fields.durationMinutes || null,
      requiresDoctor: fields.requiresDoctor,
      isActive: fields.isActive,
      isFeatured: fields.isFeatured,
      imageUrl: fields.imageUrl || null,
    },
  })

  if (Array.isArray(variants)) {
    const keepIds = variants.filter((v) => !String(v.id).startsWith("new-")).map((v) => v.id)
    await prisma.clinicServiceVariant.deleteMany({ where: { serviceId: id, id: { notIn: keepIds.length ? keepIds : ["__none__"] } } })
    for (const v of variants) {
      if (String(v.id).startsWith("new-")) {
        await prisma.clinicServiceVariant.create({
          data: { serviceId: id, labelEn: v.labelEn || null, labelAr: v.labelAr || null, priceSar: v.priceSar, isDefault: v.isDefault ?? false },
        })
      } else {
        await prisma.clinicServiceVariant.update({
          where: { id: v.id },
          data: { labelEn: v.labelEn || null, labelAr: v.labelAr || null, priceSar: v.priceSar },
        })
      }
    }
  }

  if (Array.isArray(doctorIds)) {
    await prisma.doctorService.deleteMany({ where: { serviceId: id } })
    for (const doctorId of doctorIds) {
      await prisma.doctorService.create({ data: { serviceId: id, doctorId } })
    }
  }

  return NextResponse.json({ ok: true })
}

export async function DELETE(_req: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  const session = await getAdminSession()
  if (!session) return NextResponse.json({ error: "Unauthorized" }, { status: 401 })
  const { id } = await params
  await prisma.clinicService.delete({ where: { id } })
  return NextResponse.json({ ok: true })
}
