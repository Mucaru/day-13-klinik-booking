import { getAllBookings } from "@/features/booking/queries";
import { BookingTable } from "@/features/booking/components/booking-table";

export default async function DashboardPage() {
  const bookings = await getAllBookings();

  return (
    <main className="p-6 md:p-8">
      <div className="mb-6">
        <h1 className="text-2xl font-semibold tracking-tight">
          Dashboard Booking
        </h1>
        <p className="text-muted-foreground text-sm mt-1">
          {bookings.length} total booking
        </p>
      </div>

      <BookingTable bookings={bookings} />
    </main>
  );
}