import { NextRequest, NextResponse } from "next/server"
import { z } from "zod"
import { prisma } from "@/lib/prisma"
import { generateAppointmentNumber, getAvailableSlots } from "@/lib/appointments"
import { createAdminNotification } from "@/lib/notifications"

const schema = z.object({
  serviceId: z.string(),
  variantId: z.string().optional().nullable(),
  doctorId: z.string().optional().nullable(),
  date: z.string(), // "YYYY-MM-DD"
  time: z.string(), // "HH:MM"
  customerName: z.string().min(2),
  customerPhone: z.string().min(8),
  customerEmail: z.string().email().optional().or(z.literal("")),
  petName: z.string().min(1),
  petType: z.string().optional(),
  petBreed: z.string().optional(),
  petAge: z.string().optional(),
  petGender: z.string().optional(),
  notes: z.string().max(500).optional(),
})

export async function POST(req: NextRequest) {
  const body = await req.json()
  const parsed = schema.safeParse(body)
  if (!parsed.success) {
    return NextResponse.json({ error: "Invalid booking data", issues: parsed.error.issues }, { status: 400 })
  }
  const data = parsed.data

  const service = await prisma.clinicService.findUnique({ where: { id: data.serviceId } })
  if (!service || !service.isActive) {
    return NextResponse.json({ error: "Service not available" }, { status: 404 })
  }

  const variant = data.variantId
    ? await prisma.clinicServiceVariant.findUnique({ where: { id: data.variantId } })
    : null

  const duration = service.durationMinutes ?? 30

  // Re-validate availability server-side so two customers can't double-book
  // the same doctor/slot even if their browsers both showed it as free.
  if (service.requiresDoctor) {
    if (!data.doctorId) return NextResponse.json({ error: "A doctor must be selected for this service" }, { status: 400 })
    const slots = await getAvailableSlots({ doctorId: data.doctorId, date: data.date, durationMinutes: duration })
    if (!slots.includes(data.time)) {
      return NextResponse.json({ error: "This time slot is no longer available. Please choose another." }, { status: 409 })
    }
  }

  const scheduledAt = new Date(`${data.date}T${data.time}:00`)

  const appointment = await prisma.appointment.create({
    data: {
      appointmentNumber: generateAppointmentNumber(),
      customerName: data.customerName,
      customerPhone: data.customerPhone,
      customerEmail: data.customerEmail || null,
      petName: data.petName,
      petType: (data.petType as never) || "UNSPECIFIED",
      petBreed: data.petBreed || null,
      petAge: data.petAge || null,
      petGender: data.petGender || null,
      serviceId: service.id,
      variantId: variant?.id ?? null,
      doctorId: data.doctorId || null,
      scheduledAt,
      durationMinutes: duration,
      notes: data.notes || null,
      status: "PENDING",
      priceSarSnap: variant?.priceSar ?? null,
    },
  })

  await createAdminNotification({
    type: "NEW_APPOINTMENT",
    title: "New appointment booked",
    message: `${data.customerName} booked ${service.nameEn} for ${data.petName} on ${scheduledAt.toLocaleString()}`,
    referenceId: appointment.id,
    referenceType: "APPOINTMENT",
  })

  return NextResponse.json({
    appointmentNumber: appointment.appointmentNumber,
    id: appointment.id,
  })
}
