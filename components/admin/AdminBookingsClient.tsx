"use client";

import { useState } from "react";
import { formatINR, formatDate } from "@/lib/utils";
import BookingActionModal from "./BookingActionModal";
import {
  Search,
  Phone,
  Clock,
  CheckCircle,
  Building2,
  Calendar,
  Filter,
} from "lucide-react";

interface AdminBookingsClientProps {
  initialBookings: any[];
  initialSelectedId?: string;
}

export function AdminBookingsClient({
  initialBookings,
  initialSelectedId,
}: AdminBookingsClientProps) {
  const [bookings] = useState<any[]>(initialBookings);
  const [filterStatus, setFilterStatus] = useState("all");
  const [searchTerm, setSearchTerm] = useState("");
  const [selectedBooking, setSelectedBooking] = useState<any>(
    initialBookings.find((b) => b._id.toString() === initialSelectedId) || null
  );

  const filtered = bookings.filter((b) => {
    const matchesStatus = filterStatus === "all" || b.status === filterStatus;
    const matchesSearch =
      !searchTerm ||
      b.bookingCode?.toLowerCase().includes(searchTerm.toLowerCase()) ||
      b.guest?.name?.toLowerCase().includes(searchTerm.toLowerCase()) ||
      b.guest?.phone?.includes(searchTerm);
    return matchesStatus && matchesSearch;
  });

  const statusColors: Record<string, string> = {
    requested: "bg-amber-500/10 text-amber-300 border-amber-500/30",
    confirmed: "bg-emerald-500/10 text-emerald-300 border-emerald-500/30",
    completed: "bg-blue-500/10 text-blue-300 border-blue-500/30",
    rejected: "bg-red-500/10 text-red-300 border-red-500/30",
    cancelled: "bg-rose-500/15 text-rose-300 border-rose-500/30",
    no_show: "bg-purple-500/10 text-purple-300 border-purple-500/30",
  };

  return (
    <div className="space-y-6">
      {/* Filters bar */}
      <div className="luxury-glass bg-[#111726] border border-[#232d44] p-4 rounded-2xl flex flex-col sm:flex-row items-center justify-between gap-4">
        <div className="flex flex-wrap items-center gap-2">
          {["all", "requested", "confirmed", "completed", "cancelled", "rejected"].map((st) => (
            <button
              key={st}
              onClick={() => setFilterStatus(st)}
              className={`px-3 py-1.5 rounded-xl text-xs font-semibold capitalize transition-colors cursor-pointer ${
                filterStatus === st
                  ? "bg-amber-500/20 text-amber-300 border border-amber-500/40"
                  : "bg-[#0b0f19] text-neutral-400 hover:text-white border border-[#222b40]"
              }`}
            >
              {st === "requested" ? "New Requests" : st === "cancelled" ? "Cancelled by Guest" : st}
            </button>
          ))}
        </div>

        <div className="relative w-full sm:w-72">
          <Search className="w-4 h-4 text-neutral-500 absolute left-3 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            placeholder="Search booking code, guest name, phone..."
            className="w-full bg-[#0b0f19] border border-[#222b40] rounded-xl pl-9 pr-3 py-2 text-xs text-neutral-100 placeholder:text-neutral-500 focus:outline-none focus:border-amber-400"
          />
        </div>
      </div>

      {/* Bookings Table */}
      <div className="luxury-glass bg-[#111726] border border-[#232d44] rounded-2xl overflow-hidden shadow-2xl">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs min-w-[700px]">
            <thead>
              <tr className="border-b border-[#20293d] bg-[#0c111e] text-neutral-400 uppercase tracking-wider text-[10px]">
                <th className="py-3 px-4 font-semibold">Code / Created</th>
                <th className="py-3 px-4 font-semibold">Guest</th>
                <th className="py-3 px-4 font-semibold">Hotel / Manager Phone</th>
                <th className="py-3 px-4 font-semibold">Stay Dates</th>
                <th className="py-3 px-4 font-semibold">Total / Commission</th>
                <th className="py-3 px-4 font-semibold">Status</th>
                <th className="py-3 px-4 font-semibold text-right">Action</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#1b2438]">
              {filtered.length === 0 ? (
                <tr>
                  <td colSpan={7} className="py-8 text-center text-neutral-500">
                    No bookings found matching filter.
                  </td>
                </tr>
              ) : (
                filtered.map((b: any) => (
                  <tr
                    key={b._id.toString()}
                    className="hover:bg-[#151c2e] transition-colors cursor-pointer"
                    onClick={() => setSelectedBooking(b)}
                  >
                    <td className="py-4 px-4 font-mono">
                      <span className="font-bold text-amber-400 block">
                        #{b.bookingCode}
                      </span>
                      <span className="text-[10px] text-neutral-500">
                        {formatDate(b.createdAt)}
                      </span>
                    </td>

                    <td className="py-4 px-4">
                      <span className="font-bold text-white block">
                        {b.guest?.name}
                      </span>
                      <a
                        href={`tel:${b.guest?.phone?.replace(/\s+/g, "")}`}
                        onClick={(e) => e.stopPropagation()}
                        className="text-[11px] text-amber-300 hover:underline flex items-center gap-1 mt-0.5"
                      >
                        <Phone className="w-3 h-3" />
                        {b.guest?.phone}
                      </a>
                    </td>

                    <td className="py-4 px-4">
                      <span className="font-semibold text-neutral-200 block">
                        {b.hotelId?.name || "Hotel"}
                      </span>
                      {b.hotelId?.contactPhone && (
                        <a
                          href={`tel:${b.hotelId.contactPhone.replace(/\s+/g, "")}`}
                          onClick={(e) => e.stopPropagation()}
                          className="text-[10px] text-emerald-400 font-mono hover:underline flex items-center gap-1 mt-0.5"
                        >
                          <Phone className="w-2.5 h-2.5" />
                          Mgr: {b.hotelId.contactPhone}
                        </a>
                      )}
                    </td>

                    <td className="py-4 px-4">
                      {b.stayType === "hourly" ? (
                        <>
                          <span className="text-amber-300 font-bold block text-xs">
                            ⏱️ {b.hours || 3}h Micro-Stay ({formatDate(b.checkIn)})
                          </span>
                          <span className="text-[10px] text-amber-200/80 block">
                            Slot: {b.timeSlot || "Flexible Check-In"} &bull; {b.rooms} room(s)
                          </span>
                        </>
                      ) : (
                        <>
                          <span className="text-neutral-200 font-medium block">
                            {formatDate(b.checkIn)} &rarr; {formatDate(b.checkOut)}
                          </span>
                          <span className="text-[10px] text-neutral-500 block">
                            {b.nights} night(s) &bull; {b.rooms} room(s)
                          </span>
                        </>
                      )}
                    </td>

                    <td className="py-4 px-4">
                      <span className="font-bold text-amber-400 block">
                        {formatINR(b.totalAmount)}
                      </span>
                      <span className="text-[10px] text-emerald-400">
                        Comm: {formatINR(b.commissionAmount)} ({b.commissionPercent}%)
                      </span>
                    </td>

                    <td className="py-4 px-4">
                      <span
                        className={`inline-block px-2.5 py-1 rounded-full text-[10px] font-bold uppercase tracking-wider border ${
                          statusColors[b.status] || "bg-neutral-800 text-neutral-300"
                        }`}
                      >
                        {b.status}
                      </span>
                    </td>

                    <td className="py-4 px-4 text-right">
                      <button
                        onClick={(e) => {
                          e.stopPropagation();
                          setSelectedBooking(b);
                        }}
                        className="gold-gradient-btn px-3 py-1.5 rounded-lg text-[11px] font-bold cursor-pointer"
                      >
                        Review / Action
                      </button>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* Action Decision Modal */}
      {selectedBooking && (
        <BookingActionModal
          booking={selectedBooking}
          onClose={() => setSelectedBooking(null)}
        />
      )}
    </div>
  );
}

export default AdminBookingsClient;
