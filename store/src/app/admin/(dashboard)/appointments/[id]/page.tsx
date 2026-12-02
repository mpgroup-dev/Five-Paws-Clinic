import { prisma } from "@/lib/prisma"
import { notFound } from "next/navigation"
import AppointmentActions from "@/components/admin/AppointmentActions"

export default async function AdminAppointmentDetailPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params
  const appointment = await prisma.appointment.findUnique({
    where: { id },
    include: { service: true, doctor: true, variant: true },
  })
  if (!appointment) notFound()

  return (
    <div className="max-w-2xl">
      <h1 className="mb-1 text-2xl font-bold text-brand-dark">{appointment.appointmentNumber}</h1>
      <p className="mb-6 text-sm text-foreground/50">Booked {new Date(appointment.createdAt).toLocaleString()}</p>

      <div className="grid gap-6 sm:grid-cols-2">
        <div className="rounded-xl border border-black/5 bg-white p-5">
          <h2 className="mb-3 font-bold">Customer</h2>
          <p>{appointment.customerName}</p>
          <p className="text-sm text-foreground/60">{appointment.customerPhone}</p>
          {appointment.customerEmail && <p className="text-sm text-foreground/60">{appointment.customerEmail}</p>}
        </div>
        <div className="rounded-xl border border-black/5 bg-white p-5">
          <h2 className="mb-3 font-bold">Pet</h2>
          <p>{appointment.petName} — {appointment.petType}</p>
          {appointment.petBreed && <p className="text-sm text-foreground/60">Breed: {appointment.petBreed}</p>}
          {appointment.petAge && <p className="text-sm text-foreground/60">Age: {appointment.petAge}</p>}
          {appointment.petGender && <p className="text-sm text-foreground/60">Gender: {appointment.petGender}</p>}
        </div>
      </div>

      <div className="mt-6 rounded-xl border border-black/5 bg-white p-5">
        <h2 className="mb-3 font-bold">Appointment Details</h2>
        <dl className="space-y-1.5 text-sm">
          <Row label="Service" value={`${appointment.service.nameEn}${appointment.variant?.labelEn ? ` (${appointment.variant.labelEn})` : ""}`} />
          <Row label="Doctor" value={appointment.doctor?.nameEn ?? "—"} />
          <Row label="Date & Time" value={new Date(appointment.scheduledAt).toLocaleString()} />
          <Row label="Duration" value={`${appointment.durationMinutes} min`} />
          <Row label="Price" value={appointment.priceSarSnap ? `${Number(appointment.priceSarSnap).toFixed(2)} SAR` : "—"} />
        </dl>
        {appointment.notes && <p className="mt-3 rounded-lg bg-brand-tint/40 p-3 text-sm italic">{appointment.notes}</p>}
        {appointment.cancelReason && <p className="mt-3 rounded-lg bg-red-50 p-3 text-sm text-red-700">Cancelled: {appointment.cancelReason}</p>}
      </div>

      <div className="mt-6 rounded-xl border border-black/5 bg-white p-5">
        <h2 className="mb-3 font-bold">Manage</h2>
        <AppointmentActions
          appointmentId={appointment.id}
          currentStatus={appointment.status}
          currentScheduledAt={appointment.scheduledAt.toISOString()}
        />
      </div>
    </div>
  )
}

function Row({ label, value }: { label: string; value: string }) {
  return (
    <div className="flex justify-between">
      <dt className="text-foreground/60">{label}</dt>
      <dd className="font-semibold">{value}</dd>
    </div>
  )
}
