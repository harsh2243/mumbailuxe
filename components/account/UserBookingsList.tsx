"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import Image from "next/image";
import { formatINR, formatDate } from "@/lib/utils";
import UserCancelBookingModal from "./UserCancelBookingModal";
import {
  Calendar,
  MapPin,
  Phone,
  Clock,
  XCircle,
  CheckCircle,
  AlertCircle,
  Search,
  Sparkles,
  ArrowRight,
  Filter,
} from "lucide-react";

interface UserBookingsListProps {
  initialBookings: any[];
  userEmail: string;
}

export function UserBookingsList({
  initialBookings,
  userEmail,
}: UserBookingsListProps) {
  const router = useRouter();
  const [bookings, setBookings] = useState<any[]>(initialBookings);
  const [activeTab, setActiveTab] = useState<"all" | "active" | "cancelled" | "completed">("all");
  const [searchCode, setSearchCode] = useState("");
  const [lookupPhone, setLookupPhone] = useState("");
  const [lookupLoading, setLookupLoading] = useState(false);
  const [lookupError, setLookupError] = useState("");
  const [cancelModalBooking, setCancelModalBooking] = useState<any | null>(null);
  const [successBanner, setSuccessBanner] = useState<string | null>(null);

  // Filter bookings based on active tab
  const filteredBookings = bookings.filter((b) => {
    if (activeTab === "active") {
      return b.status === "requested" || b.status === "confirmed";
    }
    if (activeTab === "cancelled") {
      return b.status === "cancelled" || b.status === "rejected";
    }
    if (activeTab === "completed") {
      return b.status === "completed";
    }
    return true;
  });

  // Handle successful cancellation
  const handleCancelSuccess = (updatedInfo: any) => {
    setCancelModalBooking(null);
    setSuccessBanner(
      `Reservation #${updatedInfo.bookingCode} has been cancelled. Your room hold has been released with zero cancellation fee.`
    );

    // Update locally
    setBookings((prev) =>
      prev.map((b) =>
        b._id.toString() === updatedInfo._id
          ? {
              ...b,
              status: "cancelled",
              statusHistory: [
                ...(b.statusHistory || []),
                {
                  status: "cancelled",
                  changedBy: "Guest (You)",
                  note: "Cancelled via Guest Portal",
                  timestamp: new Date(),
                },
              ],
            }
          : b
      )
    );

    router.refresh();
  };

  // Lookup booking by code + phone (e.g. for bookings made with different email)
  const handleLookupBooking = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!searchCode || !lookupPhone) {
      setLookupError("Please enter both Booking Code and Mobile Number.");
      return;
    }

    setLookupLoading(true);
    setLookupError("");

    try {
      const res = await fetch("/api/bookings/lookup", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ bookingCode: searchCode, phone: lookupPhone }),
      });

      const data = await res.json();

      if (!res.ok) {
        setLookupError(data.error || "Reservation not found.");
        setLookupLoading(false);
        return;
      }

      // Add to bookings list if not already present
      const alreadyPresent = bookings.some(
        (b) => b._id.toString() === data.booking._id.toString()
      );

      if (!alreadyPresent) {
        setBookings((prev) => [data.booking, ...prev]);
      }

      setSearchCode("");
      setLookupPhone("");
      setSuccessBanner(`Found booking #${data.booking.bookingCode} for ${data.booking.hotelId?.name || "your hotel stay"}.`);
    } catch {
      setLookupError("Network error while searching for reservation.");
    } finally {
      setLookupLoading(false);
    }
  };

  const statusBadge = (status: string) => {
    switch (status) {
      case "requested":
        return (
          <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-bold bg-amber-50 text-amber-800 border border-amber-200">
            <span className="w-2 h-2 rounded-full bg-amber-500 animate-pulse" />
            <span>Pending Phone Confirmation</span>
          </span>
        );
      case "confirmed":
        return (
          <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-bold bg-emerald-50 text-emerald-800 border border-emerald-200">
            <CheckCircle className="w-3.5 h-3.5 text-emerald-600" />
            <span>Confirmed by Hotel</span>
          </span>
        );
      case "cancelled":
        return (
          <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-bold bg-rose-50 text-rose-700 border border-rose-200">
            <XCircle className="w-3.5 h-3.5 text-rose-600" />
            <span>Cancelled by You</span>
          </span>
        );
      case "completed":
        return (
          <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-bold bg-blue-50 text-blue-800 border border-blue-200">
            <CheckCircle className="w-3.5 h-3.5 text-blue-600" />
            <span>Completed Stay</span>
          </span>
        );
      case "rejected":
        return (
          <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-bold bg-slate-100 text-slate-600 border border-slate-300">
            <XCircle className="w-3.5 h-3.5 text-slate-500" />
            <span>Declined by Property</span>
          </span>
        );
      default:
        return (
          <span className="px-3 py-1 rounded-full text-xs font-bold bg-slate-100 text-slate-700 uppercase">
            {status}
          </span>
        );
    }
  };

  return (
    <div className="space-y-6">
      {/* Success Notification Banner */}
      {successBanner && (
        <div className="p-4 rounded-2xl bg-emerald-50 border border-emerald-200 text-emerald-900 text-xs flex items-center justify-between gap-3 shadow-xs animate-in fade-in">
          <div className="flex items-center gap-2">
            <CheckCircle className="w-4 h-4 text-emerald-600 shrink-0" />
            <span className="font-semibold">{successBanner}</span>
          </div>
          <button
            type="button"
            onClick={() => setSuccessBanner(null)}
            className="text-emerald-700 hover:text-emerald-900 text-xs font-bold shrink-0 cursor-pointer"
          >
            Dismiss
          </button>
        </div>
      )}

      {/* Tabs & Lookup Bar */}
      <div className="bg-white border border-slate-200 p-4 rounded-2xl shadow-xs space-y-4">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          {/* Status Tabs */}
          <div className="flex items-center gap-1.5 overflow-x-auto no-scrollbar py-0.5">
            {[
              { id: "all", label: `All Stays (${bookings.length})` },
              {
                id: "active",
                label: `Active (${bookings.filter((b) => b.status === "requested" || b.status === "confirmed").length})`,
              },
              {
                id: "cancelled",
                label: `Cancelled (${bookings.filter((b) => b.status === "cancelled" || b.status === "rejected").length})`,
              },
              {
                id: "completed",
                label: `Past Stays (${bookings.filter((b) => b.status === "completed").length})`,
              },
            ].map((tab) => (
              <button
                key={tab.id}
                type="button"
                onClick={() => setActiveTab(tab.id as any)}
                className={`px-3.5 py-1.5 rounded-xl text-xs font-bold shrink-0 transition-all cursor-pointer ${
                  activeTab === tab.id
                    ? "bg-[#17428B] text-white shadow-xs"
                    : "bg-slate-100 hover:bg-slate-200 text-slate-700"
                }`}
              >
                {tab.label}
              </button>
            ))}
          </div>

          <span className="text-xs text-slate-500 font-medium hidden md:inline">
            Showing {filteredBookings.length} booking{filteredBookings.length === 1 ? "" : "s"}
          </span>
        </div>

        {/* Quick Booking Lookup Strip */}
        <form
          onSubmit={handleLookupBooking}
          className="pt-3 border-t border-slate-100 flex flex-col md:flex-row items-stretch md:items-center gap-2 text-xs"
        >
          <span className="text-[11px] font-bold uppercase tracking-wider text-slate-500 shrink-0">
            Find Booking by Code:
          </span>
          <div className="flex-1 flex flex-col sm:flex-row items-stretch sm:items-center gap-2">
            <input
              type="text"
              placeholder="e.g. MLX-ABC123"
              value={searchCode}
              onChange={(e) => setSearchCode(e.target.value)}
              className="p-2 rounded-xl border border-slate-200 bg-slate-50 focus:bg-white focus:border-[#17428B] outline-none text-xs text-slate-900 w-full sm:w-1/2 uppercase font-mono"
            />
            <input
              type="tel"
              placeholder="Mobile Number (10 digits)"
              value={lookupPhone}
              onChange={(e) => setLookupPhone(e.target.value)}
              className="p-2 rounded-xl border border-slate-200 bg-slate-50 focus:bg-white focus:border-[#17428B] outline-none text-xs text-slate-900 w-full sm:w-1/2"
            />
          </div>
          <button
            type="submit"
            disabled={lookupLoading}
            className="px-4 py-2 rounded-xl bg-slate-900 hover:bg-slate-800 text-white font-bold text-xs shrink-0 cursor-pointer transition-colors disabled:opacity-50"
          >
            {lookupLoading ? "Searching..." : "Pull Booking"}
          </button>
        </form>

        {lookupError && (
          <p className="text-xs text-rose-600 font-semibold">{lookupError}</p>
        )}
      </div>

      {/* Bookings List */}
      {filteredBookings.length === 0 ? (
        <div className="bg-white border border-slate-200 rounded-3xl p-10 text-center shadow-xs space-y-3">
          <Clock className="w-12 h-12 text-slate-300 mx-auto" />
          <h3 className="text-base font-bold text-slate-900">
            {activeTab === "active"
              ? "No Active Reservations"
              : activeTab === "cancelled"
              ? "No Cancelled Stays"
              : "No Bookings Found"}
          </h3>
          <p className="text-xs text-slate-500 max-w-md mx-auto">
            {activeTab === "active"
              ? "You do not have any upcoming bookings at the moment. Explore handpicked verified hotels in Mumbai with Pay at Hotel certainty."
              : "All your bookings across Mumbai will appear here."}
          </p>
          <Link
            href="/"
            className="inline-flex items-center gap-1.5 px-5 py-2.5 rounded-xl fab-btn-primary text-xs font-bold"
          >
            <span>Explore Mumbai Hotels</span>
            <ArrowRight className="w-3.5 h-3.5" />
          </Link>
        </div>
      ) : (
        <div className="space-y-4">
          {filteredBookings.map((booking: any) => {
            const canCancel =
              booking.status === "requested" || booking.status === "confirmed";
            const hotelSlug = booking.hotelId?.slug || "";
            const coverPhoto =
              booking.hotelId?.photos?.[0]?.url ||
              "https://images.unsplash.com/photo-1566073771259-6a8506099945?auto=format&fit=crop&w=400&q=80";

            return (
              <div
                key={booking._id.toString()}
                className="bg-white border border-slate-200 rounded-2xl p-4 sm:p-5 hover:border-slate-300 shadow-xs transition-all space-y-4"
              >
                {/* Header Row */}
                <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-3 pb-3 border-b border-slate-100">
                  <div className="flex items-start gap-3">
                    <div className="relative w-14 h-14 rounded-xl overflow-hidden shrink-0 bg-slate-100 border border-slate-200 hidden sm:block">
                      <Image
                        src={coverPhoto}
                        alt={booking.hotelId?.name || "Hotel"}
                        fill
                        className="object-cover"
                      />
                    </div>
                    <div>
                      <div className="flex items-center gap-2">
                        <span className="font-mono font-bold text-xs text-[#17428B] bg-blue-50 px-2 py-0.5 rounded">
                          #{booking.bookingCode}
                        </span>
                        <span className="text-[11px] text-slate-400">
                          Placed on {formatDate(booking.createdAt)}
                        </span>
                      </div>

                      {hotelSlug ? (
                        <Link
                          href={`/hotel/${hotelSlug}`}
                          className="hover:underline text-slate-900 group"
                        >
                          <h3 className="text-base sm:text-lg font-bold group-hover:text-[#17428B] transition-colors mt-0.5">
                            {booking.hotelId?.name || "Mumbai Hotel"}
                          </h3>
                        </Link>
                      ) : (
                        <h3 className="text-base sm:text-lg font-bold text-slate-900 mt-0.5">
                          {booking.hotelId?.name || "Mumbai Hotel"}
                        </h3>
                      )}

                      <p className="text-xs text-slate-500 flex items-center gap-1 mt-0.5">
                        <MapPin className="w-3.5 h-3.5 text-[#17428B] shrink-0" />
                        <span className="truncate">{booking.hotelId?.address || "Mumbai"}</span>
                      </p>
                    </div>
                  </div>

                  <div className="shrink-0">{statusBadge(booking.status)}</div>
                </div>

                {/* Details Grid */}
                <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 text-xs bg-slate-50 p-3.5 rounded-xl border border-slate-100">
                  <div>
                    <span className="text-[10px] text-slate-400 block uppercase font-bold">
                      Check-In Date
                    </span>
                    <span className="font-bold text-slate-900">
                      {formatDate(booking.checkIn)}
                    </span>
                  </div>

                  <div>
                    <span className="text-[10px] text-slate-400 block uppercase font-bold">
                      {booking.stayType === "hourly" ? "Micro-Stay Slot" : "Check-Out"}
                    </span>
                    <span className="font-bold text-slate-900">
                      {booking.stayType === "hourly"
                        ? booking.timeSlot || `${booking.hours || 3} Hours Stay`
                        : formatDate(booking.checkOut)}
                    </span>
                  </div>

                  <div>
                    <span className="text-[10px] text-slate-400 block uppercase font-bold">
                      Room & Stay Type
                    </span>
                    <span className="font-bold text-slate-900">
                      {booking.stayType === "hourly"
                        ? `⏱️ ${booking.hours || 3}h (${booking.rooms} Room)`
                        : `🌙 ${booking.nights}N (${booking.rooms} Room)`}
                    </span>
                    <span className="text-[10px] text-slate-500 block truncate">
                      {booking.roomId?.name || "Suite"}
                    </span>
                  </div>

                  <div>
                    <span className="text-[10px] text-slate-400 block uppercase font-bold">
                      Payable at Reception
                    </span>
                    <span className="font-black text-[#17428B] text-base">
                      {formatINR(booking.totalAmount)}
                    </span>
                    <span className="text-[10px] text-emerald-700 block font-semibold">
                      Pay at Check-In
                    </span>
                  </div>
                </div>

                {/* Footer Row with Cancel Action and Concierge Helpline */}
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pt-2">
                  <div className="text-xs text-slate-500 flex items-center gap-3">
                    <a
                      href={`tel:${process.env.NEXT_PUBLIC_HOTLINE_PHONE?.replace(/\s+/g, "") || "+919820012345"}`}
                      className="inline-flex items-center gap-1.5 text-[#17428B] hover:text-[#102C5E] font-bold"
                    >
                      <Phone className="w-3.5 h-3.5" />
                      <span>Concierge Desk: {process.env.NEXT_PUBLIC_HOTLINE_PHONE || "+91 98200 12345"}</span>
                    </a>
                  </div>

                  <div className="flex items-center gap-2 self-end sm:self-auto">
                    {/* Rebook option if cancelled */}
                    {booking.status === "cancelled" && hotelSlug && (
                      <Link
                        href={`/hotel/${hotelSlug}`}
                        className="px-3 py-1.5 rounded-xl bg-blue-50 text-[#17428B] hover:bg-blue-100 text-xs font-bold transition-colors"
                      >
                        Book Room Again &rarr;
                      </Link>
                    )}

                    {/* CANCEL BOOKING BUTTON */}
                    {canCancel ? (
                      <button
                        type="button"
                        onClick={() => setCancelModalBooking(booking)}
                        className="px-3.5 py-1.5 rounded-xl border border-rose-300 hover:border-rose-400 bg-rose-50 hover:bg-rose-100 text-rose-700 text-xs font-bold flex items-center gap-1.5 cursor-pointer transition-colors shadow-2xs"
                      >
                        <XCircle className="w-3.5 h-3.5 text-rose-600" />
                        <span>Cancel Booking</span>
                      </button>
                    ) : (
                      booking.status === "cancelled" && (
                        <span className="text-[11px] text-rose-600 font-medium">
                          Cancelled &bull; Free of charge
                        </span>
                      )
                    )}
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      )}

      {/* Cancel Confirmation Modal */}
      {cancelModalBooking && (
        <UserCancelBookingModal
          booking={cancelModalBooking}
          onClose={() => setCancelModalBooking(null)}
          onSuccess={handleCancelSuccess}
        />
      )}
    </div>
  );
}

export default UserBookingsList;

