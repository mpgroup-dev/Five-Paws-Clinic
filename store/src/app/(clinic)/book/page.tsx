import { Suspense } from "react"
import BookingPageContent from "../components/booking/BookingPageContent.jsx"

export const metadata = {
  title: "Book an Appointment | احجز موعداً — Five Paws",
}

export default function BookPage() {
  return (
    <Suspense fallback={null}>
      <BookingPageContent />
    </Suspense>
  )
}
