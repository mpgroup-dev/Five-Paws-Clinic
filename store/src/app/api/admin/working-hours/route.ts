import { NextRequest, NextResponse } from "next/server"
import { prisma } from "@/lib/prisma"
import { getAdminSession } from "@/lib/adminAuth"

export async function PATCH(req: NextRequest) {
  const session = await getAdminSession()
  if (!session) return NextResponse.json({ error: "Unauthorized" }, { status: 401 })

  const { hours } = await req.json()
  if (!Array.isArray(hours)) return NextResponse.json({ error: "hours array required" }, { status: 400 })

  for (const h of hours) {
    await prisma.clinicWorkingHours.upsert({
      where: { weekday: h.weekday },
      update: { isClosed: h.isClosed, startTime: h.startTime, endTime: h.endTime },
      create: { weekday: h.weekday, isClosed: h.isClosed, startTime: h.startTime, endTime: h.endTime },
    })
  }

  return NextResponse.json({ ok: true })
}
