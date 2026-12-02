import { NextRequest, NextResponse } from "next/server"
import { getAvailableSlots } from "@/lib/appointments"

// Public endpoint — used by both the customer booking flow and the admin's
// manual appointment form, so slots are always computed the same way.
export async function GET(req: NextRequest) {
  const { searchParams } = new URL(req.url)
  const doctorId = searchParams.get("doctorId")
  const date = searchParams.get("date")
  const durationMinutes = Number(searchParams.get("durationMinutes") ?? 30)

  if (!doctorId || !date) {
    return NextResponse.json({ error: "doctorId and date are required" }, { status: 400 })
  }

  const slots = await getAvailableSlots({ doctorId, date, durationMinutes })
  return NextResponse.json({ slots })
}
