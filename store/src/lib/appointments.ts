import { customAlphabet } from "nanoid"
import { prisma } from "./prisma"

const numeric = customAlphabet("0123456789", 6)

export function generateAppointmentNumber(): string {
  return `FPC-${numeric()}`
}

/**
 * Returns the list of "HH:MM" slots available for a given doctor/service on a
 * given date, honoring the doctor's weekly working hours, one-off time off,
 * and existing appointments (so double-booking is impossible).
 */
export async function getAvailableSlots(args: {
  doctorId: string
  date: string // "YYYY-MM-DD"
  durationMinutes: number
}): Promise<string[]> {
  const date = new Date(args.date + "T00:00:00")
  const weekday = date.getDay()

  const [workingHours, timeOff, existing] = await Promise.all([
    prisma.doctorWorkingHours.findFirst({ where: { doctorId: args.doctorId, weekday, isActive: true } }),
    prisma.doctorTimeOff.findFirst({
      where: {
        OR: [{ doctorId: args.doctorId }, { doctorId: null }],
        date: { gte: date, lt: new Date(date.getTime() + 86400000) },
      },
    }),
    prisma.appointment.findMany({
      where: {
        doctorId: args.doctorId,
        status: { in: ["PENDING", "CONFIRMED", "RESCHEDULED"] },
        scheduledAt: { gte: date, lt: new Date(date.getTime() + 86400000) },
      },
      select: { scheduledAt: true, durationMinutes: true },
    }),
  ])

  if (!workingHours || timeOff) return []

  const [startH, startM] = workingHours.startTime.split(":").map(Number)
  const [endH, endM] = workingHours.endTime.split(":").map(Number)
  const dayStart = startH * 60 + startM
  const dayEnd = endH * 60 + endM
  const step = 30 // slot granularity in minutes

  const busyRanges = existing.map((a) => {
    const start = a.scheduledAt.getHours() * 60 + a.scheduledAt.getMinutes()
    return { start, end: start + a.durationMinutes }
  })

  const slots: string[] = []
  const now = new Date()
  const isToday = date.toDateString() === now.toDateString()
  const nowMinutes = now.getHours() * 60 + now.getMinutes()

  for (let t = dayStart; t + args.durationMinutes <= dayEnd; t += step) {
    if (isToday && t <= nowMinutes) continue
    const overlaps = busyRanges.some((b) => t < b.end && t + args.durationMinutes > b.start)
    if (!overlaps) {
      const h = Math.floor(t / 60)
      const m = t % 60
      slots.push(`${String(h).padStart(2, "0")}:${String(m).padStart(2, "0")}`)
    }
  }
  return slots
}
