import { requireUser } from "@/lib/auth-helpers";
import connectDB from "@/lib/mongodb";
import Booking from "@/models/Booking";
import "@/models/Hotel";
import "@/models/Room";
import Link from "next/link";
import { ShieldCheck } from "lucide-react";
import UserBookingsList from "@/components/account/UserBookingsList";

export default async function AccountPage() {
  const user = await requireUser();
  await connectDB();

  // Find bookings associated with this user or email
  const bookings = await Booking.find({
    $or: [{ userId: user.id }, { "guest.email": user.email }],
  })
    .populate("hotelId", "name slug address photos")
    .populate("roomId", "name bedType")
    .sort({ createdAt: -1 })
    .lean();

  const serializedBookings = JSON.parse(JSON.stringify(bookings));

  return (
    <div className="max-w-6xl mx-auto px-3 sm:px-8 py-6 sm:py-10">
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 pb-8 border-b border-slate-200">
        <div>
          <span className="text-xs uppercase tracking-widest text-[#17428B] font-bold">
            Guest Portal
          </span>
          <h1 className="text-2xl sm:text-3xl font-black text-slate-900 mt-1">
            Welcome, <span className="text-[#17428B]">{user.name}</span>
          </h1>
          <p className="text-xs text-slate-500 mt-1">
            Logged in as {user.email} &bull; Role:{" "}
            <span className="capitalize text-slate-700 font-bold">{user.role}</span>
          </p>
        </div>

        <div className="flex items-center gap-3">
          {user.role === "admin" && (
            <Link
              href="/admin"
              className="py-2.5 px-4 rounded-xl bg-amber-100 border border-amber-300 text-amber-900 text-xs font-bold hover:bg-amber-200 transition-all flex items-center gap-2"
            >
              <ShieldCheck className="w-4 h-4 text-amber-800" />
              Go to Admin Dashboard
            </Link>
          )}
          <Link
            href="/"
            className="py-2.5 px-4 rounded-xl fab-btn-primary text-xs font-bold tracking-wider"
          >
            Explore Hotels
          </Link>
        </div>
      </div>

      <div className="mt-8">
        <UserBookingsList
          initialBookings={serializedBookings}
          userEmail={user.email || ""}
        />
      </div>
    </div>
  );
}
