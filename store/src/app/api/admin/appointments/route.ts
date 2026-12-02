import { NextRequest, NextResponse } from "next/server"
import { prisma } from "@/lib/prisma"
import { getAdminSession } from "@/lib/adminAuth"
import { generateAppointmentNumber } from "@/lib/appointments"

export async function POST(req: NextRequest) {
  const session = await getAdminSession()
  if (!session) return NextResponse.json({ error: "Unauthorized" }, { status: 401 })

  const body = await req.json()
  const variant = body.variantId
    ? await prisma.clinicServiceVariant.findUnique({ where: { id: body.variantId } })
    : null

  const appointment = await prisma.appointment.create({
    data: {
      appointmentNumber: generateAppointmentNumber(),
      customerName: body.customerName,
      customerPhone: body.customerPhone,
      customerEmail: body.customerEmail || null,
      petName: body.petName,
      petType: body.petType || "UNSPECIFIED",
      petBreed: body.petBreed || null,
      petAge: body.petAge || null,
      petGender: body.petGender || null,
      serviceId: body.serviceId,
      variantId: body.variantId || null,
      doctorId: body.doctorId || null,
      scheduledAt: new Date(body.scheduledAt),
      durationMinutes: body.durationMinutes || 30,
      notes: body.notes || null,
      status: "CONFIRMED", // admin-created appointments are confirmed immediately
      priceSarSnap: variant?.priceSar ?? null,
    },
  })

  return NextResponse.json({ id: appointment.id }, { status: 201 })
}
