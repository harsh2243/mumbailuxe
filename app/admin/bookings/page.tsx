import connectDB from "@/lib/mongodb";
import Booking from "@/models/Booking";
import AdminHeader from "@/components/admin/AdminHeader";
import AdminBookingsClient from "@/components/admin/AdminBookingsClient";

export default async function AdminBookingsPage({
  searchParams,
}: {
  searchParams: Promise<{ selected?: string }>;
}) {
  const { selected } = await searchParams;

  await connectDB();
  const bookings = await Booking.find({})
    .populate("hotelId", "name slug contactPhone address")
    .populate("roomId", "name basePrice")
    .sort({ createdAt: -1 })
    .lean();

  const serializedBookings = JSON.parse(JSON.stringify(bookings));

  return (
    <div className="flex-1 flex flex-col">
      <AdminHeader
        title="Bookings & Manual Confirmations"
        subtitle="Review booking requests, phone hotel managers, and confirm reservations"
      />
      <div className="p-3 sm:p-6 lg:p-8 max-w-7xl">
        <AdminBookingsClient
          initialBookings={serializedBookings}
          initialSelectedId={selected}
        />
      </div>
    </div>
  );
}
