"use client";

import { useState, useEffect } from "react";
import PartnerHeader from "@/components/partner/PartnerHeader";
import { formatINR, formatDate } from "@/lib/utils";
import {
  CalendarCheck,
  Clock,
  User,
  Phone,
  Mail,
  CheckCircle,
  XCircle,
  AlertCircle,
  Search,
  Filter,
  Percent,
  Lock,
  FileCheck,
} from "lucide-react";
import Link from "next/link";

interface BookingItem {
  _id: string;
  bookingCode: string;
  guest: {
    name: string;
    phone: string;
    email: string;
  };
  stayType?: "night" | "hourly";
  hours?: number;
  timeSlot?: string;
  checkIn: string;
  checkOut: string;
  nights: number;
  rooms: number;
  adults: number;
  totalAmount: number;
  commissionPercent: number;
  commissionAmount: number;
  hotelPayable: number;
  status: "requested" | "confirmed" | "completed" | "rejected" | "cancelled";
  specialRequests?: string;
  roomId?: {
    name: string;
  };
  createdAt: string;
}

export default function PartnerBookingsPage() {
  const [bookings, setBookings] = useState<BookingItem[]>([]);
  const [stats, setStats] = useState({
    totalBookings: 0,
    completedStaysCount: 0,
    totalGrossVolume: 0,
    totalCommissionCut: 0,
    totalNetHotelPayout: 0,
    commissionRate: 20,
  });

  const [hotelName, setHotelName] = useState("My Hotel");
  const [verificationStatus, setVerificationStatus] = useState("pending_verification");
  const [hotelSlug, setHotelSlug] = useState("");
  const [statusFilter, setStatusFilter] = useState("all");
  const [stayTypeFilter, setStayTypeFilter] = useState("all");
  const [searchQuery, setSearchQuery] = useState("");
  const [loading, setLoading] = useState(true);

  const [actionLoading, setActionLoading] = useState<string | null>(null);

  const fetchBookings = async () => {
    try {
      setLoading(true);
      const url = new URL("/api/hotel-partner/bookings", window.location.origin);
      if (statusFilter !== "all") url.searchParams.set("status", statusFilter);
      if (stayTypeFilter !== "all") url.searchParams.set("stayType", stayTypeFilter);

      const res = await fetch(url.toString());
      const data = await res.json();
      if (res.ok) {
        setBookings(data.bookings || []);
        if (data.stats) setStats(data.stats);
      }

      const hotelRes = await fetch("/api/hotel-partner/hotel");
      const hotelData = await hotelRes.json();
      if (hotelRes.ok && hotelData.hotel) {
        setHotelName(hotelData.hotel.name);
        setVerificationStatus(hotelData.hotel.verificationStatus || "pending_verification");
        setHotelSlug(hotelData.hotel.slug);
      }
    } catch (err) {
      console.error("Failed to load partner bookings", err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchBookings();
  }, [statusFilter, stayTypeFilter]);

  const handleStatusAction = async (bookingId: string, action: string) => {
    try {
      setActionLoading(bookingId);
      const res = await fetch(`/api/hotel-partner/bookings/${bookingId}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ action }),
      });

      if (res.ok) {
        await fetchBookings();
      }
    } catch (err) {
      console.error("Failed to update status", err);
    } finally {
      setActionLoading(null);
    }
  };

  const filteredBookings = bookings.filter((b) => {
    if (!searchQuery) return true;
    const q = searchQuery.toLowerCase();
    return (
      b.bookingCode.toLowerCase().includes(q) ||
      b.guest.name.toLowerCase().includes(q) ||
      b.guest.phone.includes(q)
    );
  });

  return (
    <div className="flex-1 flex flex-col">
      <PartnerHeader
        title="Reservations & Commission Ledger"
        subtitle="Manage incoming guest reservations, hourly micro-stays, and view platform commission deductions"
        hotelName={hotelName}
        verificationStatus={verificationStatus as any}
        hotelSlug={hotelSlug}
      />

      <div className="p-4 sm:p-6 lg:p-8 space-y-4 sm:space-y-6 max-w-7xl">
        {verificationStatus !== "verified" ? (
          <div className="bg-[#0D1B2A] border-2 border-amber-500/40 rounded-3xl p-5 sm:p-8 md:p-12 text-center max-w-2xl mx-auto space-y-5 shadow-2xl">
            <div className="w-16 h-16 rounded-2xl bg-amber-500/20 text-amber-400 border border-amber-500/30 flex items-center justify-center mx-auto">
              <Lock className="w-8 h-8" />
            </div>

            <div className="space-y-2">
              <span className="text-xs uppercase font-bold tracking-widest text-amber-400 bg-amber-500/10 px-3 py-1 rounded-full border border-amber-500/30">
                Paper Verification Required
              </span>
              <h3 className="text-xl sm:text-2xl font-bold text-white">
                Guest Bookings & Reservation Access Locked
              </h3>
              <p className="text-xs sm:text-sm text-slate-300 max-w-lg mx-auto leading-relaxed">
                Customer reservations, guest contact details, and commission payout ledgers are currently locked. Once your compliance documents (GST, Trade License, Property Lease Deed, Owner ID) are reviewed and approved by the admin team, real customer reservations will appear here.
              </p>
            </div>

            <div className="p-4 bg-[#112240] rounded-xl border border-[#1b345d] text-left text-xs space-y-2.5 max-w-md mx-auto">
              <div className="font-bold text-slate-200">Onboarding Process:</div>
              <div className="flex items-center gap-2 text-slate-300">
                <CheckCircle className="w-4 h-4 text-emerald-400 shrink-0" />
                <span>1. Partner credentials issued by admin</span>
              </div>
              <div className="flex items-center gap-2 text-amber-300 font-semibold">
                <Clock className="w-4 h-4 text-amber-400 shrink-0 animate-pulse" />
                <span>2. Upload legal certificates (Pending Review)</span>
              </div>
              <div className="flex items-center gap-2 text-slate-500">
                <Lock className="w-4 h-4 shrink-0" />
                <span>3. Live customer bookings & payouts (Locked)</span>
              </div>
            </div>

            <div className="pt-2">
              <Link
                href="/hotel-partner/documents"
                className="gold-gradient-bg text-neutral-950 px-6 py-3 rounded-xl font-bold text-xs uppercase tracking-wider inline-flex items-center gap-2 hover:opacity-95 shadow-lg transition-transform hover:scale-[1.02]"
              >
                <FileCheck className="w-4 h-4" />
                <span>Upload Required Paper Documents Now &rarr;</span>
              </Link>
            </div>
          </div>
        ) : (
          <>
            {/* Financial Commission Summary Strip */}
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
          <div className="bg-[#0D1B2A] border border-[#1b2b40] p-4 rounded-2xl">
            <span className="text-[11px] uppercase font-bold text-slate-400 block tracking-wider">
              Fulfilled Stay Value (Gross)
            </span>
            <span className="text-2xl font-black text-white mt-1 block">
              {formatINR(stats.totalGrossVolume)}
            </span>
            <span className="text-[11px] text-slate-400">
              From completed check-ins ({stats.completedStaysCount || 0} stays)
            </span>
          </div>

          <div className="bg-[#0D1B2A] border border-amber-500/30 p-4 rounded-2xl">
            <span className="text-[11px] uppercase font-bold text-amber-400 block tracking-wider flex items-center justify-between">
              <span>Platform Commission Cut</span>
              <span className="px-1.5 py-0.2 rounded bg-amber-500/20 text-amber-300 text-[10px]">
                {stats.commissionRate}% Flat
              </span>
            </span>
            <span className="text-2xl font-black text-amber-300 mt-1 block">
              -{formatINR(stats.totalCommissionCut)}
            </span>
            <span className="text-[11px] text-amber-400/70">
              Only on fulfilled stays (Cancelled: ₹0)
            </span>
          </div>

          <div className="bg-[#0D1B2A] border border-emerald-500/30 p-4 rounded-2xl">
            <span className="text-[11px] uppercase font-bold text-emerald-400 block tracking-wider">
              Net Hotel Payout
            </span>
            <span className="text-2xl font-black text-emerald-400 mt-1 block">
              {formatINR(stats.totalNetHotelPayout)}
            </span>
            <span className="text-[11px] text-emerald-300/70">
              Earned on completed stays
            </span>
          </div>
        </div>

        {/* Filter Bar */}
        <div className="bg-[#0D1B2A] border border-[#1b2b40] p-4 rounded-2xl flex flex-col md:flex-row md:items-center justify-between gap-4">
          {/* Status Tabs */}
          <div className="flex flex-wrap items-center gap-1.5 text-xs">
            {[
              { label: "All Bookings", value: "all" },
              { label: "Action Required", value: "requested" },
              { label: "Confirmed", value: "confirmed" },
              { label: "Completed", value: "completed" },
              { label: "Cancelled / Rejected", value: "cancelled" },
            ].map((tab) => (
              <button
                key={tab.value}
                onClick={() => setStatusFilter(tab.value)}
                className={`px-3 py-1.5 rounded-xl font-bold transition-all cursor-pointer ${
                  statusFilter === tab.value
                    ? "bg-[#17428B] text-white shadow-sm"
                    : "bg-[#142336] text-slate-400 hover:text-white"
                }`}
              >
                {tab.label}
              </button>
            ))}
          </div>

          <div className="flex flex-wrap items-center gap-2">
            {/* Stay Type Filter */}
            <select
              value={stayTypeFilter}
              onChange={(e) => setStayTypeFilter(e.target.value)}
              className="bg-[#142336] border border-[#223650] text-xs text-slate-300 rounded-xl px-3 py-2 font-semibold focus:outline-none focus:border-[#17428B] cursor-pointer"
            >
              <option value="all">All Stay Types</option>
              <option value="night">🌙 Overnight Stays</option>
              <option value="hourly">⏱️ Hourly Stays (3h/4h/6h)</option>
            </select>

            {/* Search Input */}
            <div className="relative">
              <Search className="w-3.5 h-3.5 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
              <input
                type="text"
                placeholder="Search guest or code..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="bg-[#142336] border border-[#223650] text-xs text-white placeholder:text-slate-500 rounded-xl pl-9 pr-3 py-2 focus:outline-none focus:border-[#17428B]"
              />
            </div>
          </div>
        </div>

        {/* Bookings List Cards */}
        <div className="space-y-4">
          {filteredBookings.length === 0 ? (
            <div className="p-12 text-center bg-[#0D1B2A] border border-[#1b2b40] rounded-2xl text-slate-500 text-xs">
              No reservations found matching the current filters.
            </div>
          ) : (
            filteredBookings.map((b) => (
              <div
                key={b._id}
                className="p-5 rounded-2xl bg-[#0D1B2A] border border-[#1b2b40] hover:border-[#223650] transition-colors space-y-4"
              >
                {/* Header Row */}
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 pb-3 border-b border-[#1b2b40]">
                  <div className="flex items-center gap-3">
                    <span className="font-mono font-bold text-sm text-[#FBBF24]">
                      #{b.bookingCode}
                    </span>
                    <span className="text-[11px] text-slate-400">
                      Booked on {formatDate(b.createdAt)}
                    </span>
                  </div>

                  <div className="flex items-center gap-2">
                    <span
                      className={`inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full text-[10px] font-bold uppercase tracking-wider ${
                        b.status === "confirmed"
                          ? "bg-emerald-950 text-emerald-400 border border-emerald-800"
                          : b.status === "requested"
                          ? "bg-amber-950 text-amber-300 border border-amber-800"
                          : b.status === "completed"
                          ? "bg-blue-950 text-blue-300 border border-blue-800"
                          : b.status === "cancelled"
                          ? "bg-rose-950/80 text-rose-300 border border-rose-800"
                          : "bg-slate-800 text-slate-400 border border-slate-700"
                      }`}
                    >
                      {b.status === "cancelled" ? (
                        <>
                          <XCircle className="w-3 h-3 text-rose-400" />
                          <span>Cancelled by Guest</span>
                        </>
                      ) : b.status === "rejected" ? (
                        <>
                          <XCircle className="w-3 h-3 text-slate-400" />
                          <span>Declined</span>
                        </>
                      ) : (
                        b.status
                      )}
                    </span>
                  </div>
                </div>

                {/* Body Details Grid */}
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 text-xs">
                  {/* Guest Info */}
                  <div className="space-y-1">
                    <span className="text-[10px] uppercase font-bold text-slate-500 block">
                      Guest Details
                    </span>
                    <div className="font-bold text-white flex items-center gap-1.5">
                      <User className="w-3.5 h-3.5 text-blue-400" />
                      <span>{b.guest?.name}</span>
                    </div>
                    <div className="text-slate-400 flex items-center gap-1.5">
                      <Phone className="w-3.5 h-3.5 text-slate-500" />
                      <a href={`tel:${b.guest?.phone}`} className="hover:underline text-slate-300">
                        {b.guest?.phone}
                      </a>
                    </div>
                    <div className="text-slate-400 flex items-center gap-1.5 truncate">
                      <Mail className="w-3.5 h-3.5 text-slate-500" />
                      <span className="truncate">{b.guest?.email}</span>
                    </div>
                  </div>

                  {/* Stay Details */}
                  <div className="space-y-1">
                    <span className="text-[10px] uppercase font-bold text-slate-500 block">
                      Stay Configuration
                    </span>
                    {b.stayType === "hourly" ? (
                      <div className="space-y-1">
                        <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded bg-amber-950/60 text-amber-300 font-bold border border-amber-800/80 text-[11px]">
                          <Clock className="w-3 h-3 text-amber-400" />
                          {b.hours || 3} Hours Micro-stay
                        </span>
                        <div className="text-slate-300">
                          Date: {formatDate(b.checkIn)}
                        </div>
                        <div className="text-amber-200/90 text-[11px]">
                          Slot: {b.timeSlot || "Flexible Check-In"}
                        </div>
                      </div>
                    ) : (
                      <div className="space-y-1">
                        <span className="font-bold text-white">
                          🌙 {b.nights || 1} Night(s) Stay
                        </span>
                        <div className="text-slate-300">
                          In: {formatDate(b.checkIn)}
                        </div>
                        <div className="text-slate-300">
                          Out: {formatDate(b.checkOut)}
                        </div>
                      </div>
                    )}
                  </div>

                  {/* Room & Units */}
                  <div className="space-y-1">
                    <span className="text-[10px] uppercase font-bold text-slate-500 block">
                      Room Category
                    </span>
                    <span className="font-bold text-white block">
                      {b.roomId?.name || "Suite"}
                    </span>
                    <div className="text-slate-400">
                      {b.rooms} Room(s) &bull; {b.adults} Guest(s)
                    </div>
                    {b.specialRequests && (
                      <div className="text-[11px] text-amber-300/80 italic">
                        Note: &quot;{b.specialRequests}&quot;
                      </div>
                    )}
                  </div>

                  {/* Financial Breakdown */}
                  <div className="space-y-1 p-3 rounded-xl bg-[#142336] border border-[#223650]">
                    <span className="text-[10px] uppercase font-bold text-slate-400 block">
                      Financial Breakdown
                    </span>
                    {b.status === "cancelled" ? (
                      <>
                        <div className="flex justify-between text-slate-400">
                          <span>Original Value:</span>
                          <span className="line-through">{formatINR(b.totalAmount)}</span>
                        </div>
                        <div className="flex justify-between text-rose-400 text-[11px]">
                          <span>Commission:</span>
                          <span>₹0 (Cancelled)</span>
                        </div>
                        <div className="flex justify-between text-rose-300 font-bold pt-1 border-t border-[#223650]">
                          <span>Net Payout:</span>
                          <span>₹0</span>
                        </div>
                      </>
                    ) : b.status === "rejected" ? (
                      <>
                        <div className="flex justify-between text-slate-400">
                          <span>Original Value:</span>
                          <span className="line-through">{formatINR(b.totalAmount)}</span>
                        </div>
                        <div className="flex justify-between text-slate-400 text-[11px]">
                          <span>Commission:</span>
                          <span>₹0 (Declined)</span>
                        </div>
                        <div className="flex justify-between text-slate-400 font-bold pt-1 border-t border-[#223650]">
                          <span>Net Payout:</span>
                          <span>₹0</span>
                        </div>
                      </>
                    ) : (
                      <>
                        <div className="flex justify-between text-slate-300">
                          <span>Booking Amount:</span>
                          <span className="font-bold text-white">{formatINR(b.totalAmount)}</span>
                        </div>
                        <div className="flex justify-between text-amber-400 text-[11px]">
                          <span>Commission ({b.commissionPercent || 20}%):</span>
                          <span>-{formatINR(b.commissionAmount)}</span>
                        </div>
                        <div className="flex justify-between text-emerald-400 font-bold pt-1 border-t border-[#223650]">
                          <span>Net Hotel Payout:</span>
                          <span>{formatINR(b.hotelPayable)}</span>
                        </div>
                      </>
                    )}
                  </div>
                </div>

                {/* Footer Action Buttons */}
                <div className="pt-2 border-t border-[#1b2b40] flex flex-wrap items-center justify-end gap-2">
                  {b.status === "cancelled" && (
                    <div className="flex items-center gap-1.5 text-xs text-rose-400 font-semibold py-1">
                      <XCircle className="w-3.5 h-3.5" />
                      <span>Reservation was cancelled by the guest. Room hold released.</span>
                    </div>
                  )}

                  {b.status === "requested" && (
                    <>
                      <button
                        disabled={actionLoading === b._id}
                        onClick={() => handleStatusAction(b._id, "confirmed")}
                        className="px-3.5 py-1.5 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white font-bold text-xs flex items-center gap-1.5 shadow-sm cursor-pointer disabled:opacity-50"
                      >
                        <CheckCircle className="w-3.5 h-3.5" />
                        <span>Confirm Reservation</span>
                      </button>
                      <button
                        disabled={actionLoading === b._id}
                        onClick={() => handleStatusAction(b._id, "rejected")}
                        className="px-3.5 py-1.5 rounded-xl bg-rose-950 hover:bg-rose-900 text-rose-300 border border-rose-800 text-xs font-semibold cursor-pointer disabled:opacity-50"
                      >
                        <XCircle className="w-3.5 h-3.5" />
                        <span>Reject</span>
                      </button>
                    </>
                  )}

                  {b.status === "confirmed" && (
                    <button
                      disabled={actionLoading === b._id}
                      onClick={() => handleStatusAction(b._id, "completed")}
                      className="px-3.5 py-1.5 rounded-xl bg-blue-600 hover:bg-blue-500 text-white font-bold text-xs flex items-center gap-1.5 shadow-sm cursor-pointer disabled:opacity-50"
                    >
                      <CheckCircle className="w-3.5 h-3.5" />
                      <span>Mark Guest Checked-Out (Completed)</span>
                    </button>
                  )}
                </div>
              </div>
            ))
          )}
        </div>
        </>
        )}
      </div>
    </div>
  );
}

