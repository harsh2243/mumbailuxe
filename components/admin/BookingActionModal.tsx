"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { formatINR, formatDate } from "@/lib/utils";
import {
  X,
  Phone,
  Mail,
  Calendar,
  Building2,
  CheckCircle,
  XCircle,
  Clock,
  Percent,
  Save,
  AlertTriangle,
  History,
} from "lucide-react";

interface BookingActionModalProps {
  booking: any;
  onClose: () => void;
}

export function BookingActionModal({ booking, onClose }: BookingActionModalProps) {
  const router = useRouter();

  const [status, setStatus] = useState(booking.status);
  const [note, setNote] = useState("");
  const [adminNotes, setAdminNotes] = useState(booking.adminNotes || "");
  const [commissionStatus, setCommissionStatus] = useState(booking.commissionStatus || "pending");
  const [isUpdating, setIsUpdating] = useState(false);
  const [message, setMessage] = useState("");

  const handleUpdate = async (newStatus?: string) => {
    setIsUpdating(true);
    setMessage("");

    const targetStatus = newStatus || status;

    try {
      const res = await fetch(`/api/admin/bookings/${booking._id}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          status: targetStatus,
          note: note || `Admin updated status to ${targetStatus}`,
          adminNotes,
          commissionStatus,
        }),
      });

      const data = await res.json();

      if (!res.ok) {
        alert(data.error || "Failed to update booking");
        setIsUpdating(false);
        return;
      }

      setStatus(targetStatus);
      setMessage(`Booking #${booking.bookingCode} successfully updated!`);
      setTimeout(() => {
        router.refresh();
        onClose();
      }, 1000);
    } catch {
      alert("Network error updating booking");
      setIsUpdating(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-4 bg-black/80 backdrop-blur-sm animate-in fade-in duration-150">
      <div className="luxury-glass bg-[#101626] border border-[#26324d] rounded-2xl w-full max-w-2xl max-h-[92dvh] overflow-y-auto shadow-2xl p-4 sm:p-6 space-y-4 sm:space-y-6">
        {/* Header */}
        <div className="flex items-center justify-between pb-4 border-b border-[#20293d]">
          <div>
            <div className="flex items-center gap-2">
              <span className="font-mono text-sm font-bold text-amber-400">
                #{booking.bookingCode}
              </span>
              <span
                className={`text-[10px] font-bold uppercase tracking-wider px-2.5 py-0.5 rounded-full border ${
                  status === "cancelled"
                    ? "bg-rose-500/20 text-rose-300 border-rose-500/30"
                    : status === "confirmed"
                    ? "bg-emerald-500/20 text-emerald-300 border-emerald-500/30"
                    : status === "completed"
                    ? "bg-blue-500/20 text-blue-300 border-blue-500/30"
                    : "bg-amber-500/20 text-amber-300 border-amber-500/30"
                }`}
              >
                {status === "cancelled" ? "Cancelled by Guest" : status}
              </span>
            </div>
            <span className="text-xs text-neutral-400 mt-0.5 block">
              Received on {formatDate(booking.createdAt)} via {booking.source}
            </span>
          </div>

          <button
            onClick={onClose}
            className="p-1.5 rounded-lg text-neutral-400 hover:text-white hover:bg-neutral-800 transition-colors cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {message && (
          <div className="p-3 rounded-xl bg-emerald-500/10 border border-emerald-500/30 text-emerald-300 text-xs font-semibold flex items-center gap-2">
            <CheckCircle className="w-4 h-4 text-emerald-400" />
            <span>{message}</span>
          </div>
        )}

        {/* Verification Call Action Buttons */}
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 p-4 rounded-xl bg-[#0c101c] border border-amber-500/20">
          <div>
            <span className="text-[10px] uppercase font-bold text-neutral-400 tracking-wider block mb-1">
              Step 1: Call Hotel Manager
            </span>
            <div className="flex items-center justify-between">
              <div>
                <span className="text-xs font-bold text-white block">
                  {booking.hotelId?.name}
                </span>
                <span className="text-xs text-emerald-400 font-mono font-semibold">
                  {booking.hotelId?.contactPhone || "Phone not listed"}
                </span>
              </div>
              {booking.hotelId?.contactPhone && (
                <a
                  href={`tel:${booking.hotelId.contactPhone.replace(/\s+/g, "")}`}
                  className="px-3 py-1.5 rounded-lg bg-emerald-600 hover:bg-emerald-500 text-white font-bold text-xs flex items-center gap-1 shadow"
                >
                  <Phone className="w-3 h-3" />
                  <span>Call Hotel</span>
                </a>
              )}
            </div>
          </div>

          <div className="sm:border-l sm:border-[#20293d] sm:pl-3">
            <span className="text-[10px] uppercase font-bold text-neutral-400 tracking-wider block mb-1">
              Step 2: Confirm with Guest
            </span>
            <div className="flex items-center justify-between">
              <div>
                <span className="text-xs font-bold text-white block">
                  {booking.guest?.name}
                </span>
                <span className="text-xs text-amber-300 font-mono font-semibold">
                  {booking.guest?.phone}
                </span>
              </div>
              <a
                href={`tel:${booking.guest?.phone?.replace(/\s+/g, "")}`}
                className="px-3 py-1.5 rounded-lg gold-gradient-btn font-bold text-xs flex items-center gap-1 shadow"
              >
                <Phone className="w-3 h-3" />
                <span>Call Guest</span>
              </a>
            </div>
          </div>
        </div>

        {/* Stay Details */}
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 text-xs bg-[#0c101c] p-3.5 rounded-xl border border-[#1b2336]">
          <div>
            <span className="text-neutral-500 block">Check-In</span>
            <span className="font-semibold text-neutral-200">{formatDate(booking.checkIn)}</span>
          </div>
          <div>
            <span className="text-neutral-500 block">Check-Out</span>
            <span className="font-semibold text-neutral-200">{formatDate(booking.checkOut)}</span>
          </div>
          <div>
            <span className="text-neutral-500 block">Duration</span>
            <span className="font-semibold text-neutral-200">
              {booking.nights}N &bull; {booking.rooms} Room &bull; {booking.adults}A
            </span>
          </div>
          <div>
            <span className="text-neutral-500 block">Total Amount</span>
            <span className="font-bold text-amber-400 text-sm">{formatINR(booking.totalAmount)}</span>
          </div>
        </div>

        {/* Commission Box */}
        <div className="flex items-center justify-between p-3.5 rounded-xl bg-[#131b2e] border border-[#24314c] text-xs">
          <div>
            <span className="text-neutral-400 block">Platform Commission ({booking.commissionPercent || 20}%)</span>
            <span className="text-base font-bold text-amber-400">
              {booking.status === "cancelled" ? (
                <span className="text-rose-400">₹0 (Cancelled)</span>
              ) : (
                formatINR(booking.commissionAmount || 0)
              )}
            </span>
            <span className="text-[10px] text-neutral-500 block">
              Hotel Net Payable: {booking.status === "cancelled" ? "₹0" : formatINR(booking.hotelPayable || 0)}
            </span>
          </div>

          <div>
            <label className="text-[10px] uppercase font-bold text-neutral-400 block mb-1">
              Commission Collection
            </label>
            <select
              value={commissionStatus}
              onChange={(e) => setCommissionStatus(e.target.value)}
              className="bg-[#0b0f19] border border-[#25324e] rounded-lg px-2.5 py-1.5 text-xs text-white focus:outline-none focus:border-amber-400"
            >
              <option value="pending">Pending from Hotel</option>
              <option value="invoiced">Invoiced</option>
              <option value="received">Received in Bank</option>
            </select>
          </div>
        </div>

        {/* Action Decision Buttons */}
        <div className="space-y-2">
          <label className="block text-xs font-semibold text-neutral-300">
            Concierge Call Note (e.g. &quot;Spoke with Hotel Manager Rajesh. Room 204 confirmed.&quot;)
          </label>
          <input
            type="text"
            value={note}
            onChange={(e) => setNote(e.target.value)}
            placeholder="Enter verification notes from phone call..."
            className="w-full bg-[#0a0e19] border border-[#232c42] rounded-xl px-3.5 py-2 text-xs text-white focus:outline-none focus:border-amber-400"
          />

          <div className="flex flex-wrap gap-2 pt-2">
            <button
              type="button"
              disabled={isUpdating}
              onClick={() => handleUpdate("confirmed")}
              className="flex-1 py-2.5 px-3 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white font-bold text-xs flex items-center justify-center gap-1.5 shadow cursor-pointer disabled:opacity-50"
            >
              <CheckCircle className="w-4 h-4" />
              <span>Confirm Booking</span>
            </button>

            <button
              type="button"
              disabled={isUpdating}
              onClick={() => handleUpdate("rejected")}
              className="py-2.5 px-4 rounded-xl bg-red-600/80 hover:bg-red-600 text-white font-semibold text-xs flex items-center justify-center gap-1.5 cursor-pointer disabled:opacity-50"
            >
              <XCircle className="w-4 h-4" />
              <span>Reject (No Rooms)</span>
            </button>

            <button
              type="button"
              disabled={isUpdating}
              onClick={() => handleUpdate("completed")}
              className="py-2.5 px-4 rounded-xl bg-blue-600 hover:bg-blue-500 text-white font-semibold text-xs flex items-center justify-center gap-1.5 cursor-pointer disabled:opacity-50"
            >
              <span>Mark Completed</span>
            </button>

            <button
              type="button"
              disabled={isUpdating}
              onClick={() => handleUpdate("cancelled")}
              className="py-2.5 px-3 rounded-xl bg-rose-900/60 hover:bg-rose-800 text-rose-200 border border-rose-700/60 text-xs cursor-pointer font-medium flex items-center justify-center gap-1 disabled:opacity-50"
            >
              <XCircle className="w-3.5 h-3.5" />
              <span>Cancel</span>
            </button>

            <button
              type="button"
              disabled={isUpdating}
              onClick={() => handleUpdate("no_show")}
              className="py-2.5 px-3 rounded-xl bg-neutral-800 hover:bg-neutral-700 text-neutral-300 text-xs cursor-pointer"
            >
              <span>No-Show</span>
            </button>
          </div>
        </div>

        {/* Timeline History */}
        {booking.statusHistory?.length > 0 && (
          <div className="space-y-2 pt-2 border-t border-[#1b2336]">
            <span className="text-[11px] font-semibold text-neutral-400 flex items-center gap-1">
              <History className="w-3.5 h-3.5 text-neutral-500" />
              Status Audit Timeline
            </span>
            <div className="space-y-1.5 max-h-36 overflow-y-auto text-xs">
              {booking.statusHistory.map((h: any, i: number) => (
                <div
                  key={i}
                  className="p-2 rounded-lg bg-[#0a0e19] border border-[#1b2336] flex items-center justify-between text-[11px]"
                >
                  <div>
                    <span className="font-semibold text-amber-300 capitalize mr-2">
                      {h.status}
                    </span>
                    <span className="text-neutral-400">{h.note}</span>
                  </div>
                  <span className="text-[10px] text-neutral-500 shrink-0">
                    {formatDate(h.timestamp)}
                  </span>
                </div>
              ))}
            </div>
          </div>
        )}
      </div>
    </div>
  );
}

export default BookingActionModal;
