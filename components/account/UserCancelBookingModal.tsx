"use client";

import { useState } from "react";
import { formatINR, formatDate } from "@/lib/utils";
import {
  X,
  AlertTriangle,
  CheckCircle,
  Building2,
  Calendar,
  Clock,
  Sparkles,
  ShieldCheck,
  XCircle,
} from "lucide-react";

interface UserCancelBookingModalProps {
  booking: any;
  onClose: () => void;
  onSuccess: (updatedBooking: any) => void;
}

const CANCEL_REASONS = [
  "Change of travel dates / plans",
  "Found another hotel accommodation",
  "Flight / Train delayed or cancelled",
  "Booked by mistake / duplicate request",
  "Personal / medical emergency",
  "Budget or financial constraint",
  "Other reason",
];

export function UserCancelBookingModal({
  booking,
  onClose,
  onSuccess,
}: UserCancelBookingModalProps) {
  const [selectedReason, setSelectedReason] = useState(CANCEL_REASONS[0]);
  const [customNote, setCustomNote] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [error, setError] = useState("");

  const handleCancelConfirm = async () => {
    setIsSubmitting(true);
    setError("");

    const fullReason =
      selectedReason === "Other reason"
        ? customNote.trim() || "Other reason"
        : customNote.trim()
        ? `${selectedReason} - ${customNote.trim()}`
        : selectedReason;

    try {
      const res = await fetch(`/api/bookings/${booking._id}/cancel`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          reason: fullReason,
          bookingCode: booking.bookingCode,
          phone: booking.guest?.phone,
        }),
      });

      const data = await res.json();

      if (!res.ok) {
        setError(data.error || "Failed to cancel reservation.");
        setIsSubmitting(false);
        return;
      }

      onSuccess(data.booking);
    } catch {
      setError("Network error while submitting cancellation request. Please try again.");
      setIsSubmitting(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-4 bg-slate-950/70 backdrop-blur-sm animate-in fade-in duration-150">
      <div className="bg-white border border-slate-200 rounded-3xl w-full max-w-lg max-h-[92dvh] overflow-y-auto shadow-2xl p-5 sm:p-6 space-y-5 text-slate-800">
        {/* Header */}
        <div className="flex items-start justify-between pb-3 border-b border-slate-100">
          <div className="flex items-center gap-2.5">
            <div className="w-10 h-10 rounded-2xl bg-rose-50 text-rose-600 border border-rose-200 flex items-center justify-center shrink-0">
              <AlertTriangle className="w-5 h-5 text-rose-600" />
            </div>
            <div>
              <span className="text-[10px] font-bold uppercase tracking-wider text-rose-600">
                Cancel Reservation
              </span>
              <h3 className="text-base sm:text-lg font-black text-slate-900 leading-snug">
                Cancel Booking #{booking.bookingCode}
              </h3>
            </div>
          </div>

          <button
            type="button"
            onClick={onClose}
            disabled={isSubmitting}
            className="p-1.5 rounded-full text-slate-400 hover:text-slate-700 hover:bg-slate-100 cursor-pointer transition-colors"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {error && (
          <div className="p-3 rounded-xl bg-red-50 border border-red-200 text-xs text-red-700 flex items-center gap-2">
            <XCircle className="w-4 h-4 text-red-500 shrink-0" />
            <span>{error}</span>
          </div>
        )}

        {/* Booking Summary Box */}
        <div className="bg-slate-50 border border-slate-200 rounded-2xl p-4 text-xs space-y-2">
          <div className="flex items-center justify-between pb-2 border-b border-slate-200">
            <div>
              <span className="text-[10px] uppercase font-bold text-slate-400 block">Property</span>
              <span className="font-bold text-slate-900 text-sm">
                {booking.hotelId?.name || "Mumbai Hotel"}
              </span>
            </div>
            <span className="text-right font-black text-[#17428B] text-sm">
              {formatINR(booking.totalAmount)}
            </span>
          </div>

          <div className="grid grid-cols-2 gap-2 pt-1 text-slate-600">
            <div>
              <span className="text-[10px] text-slate-400 block">Check-in</span>
              <span className="font-bold text-slate-900">{formatDate(booking.checkIn)}</span>
            </div>
            <div>
              <span className="text-[10px] text-slate-400 block">Room</span>
              <span className="font-bold text-slate-900 truncate block">
                {booking.roomId?.name || "Standard Room"}
              </span>
            </div>
          </div>
        </div>

        {/* Zero Fee Guarantee */}
        <div className="bg-emerald-50 border border-emerald-200 rounded-xl p-3 flex items-start gap-2.5 text-xs text-emerald-900">
          <ShieldCheck className="w-4 h-4 text-emerald-600 shrink-0 mt-0.5" />
          <div>
            <span className="font-bold block">100% Free Cancellation</span>
            <span className="text-[11px] text-emerald-800">
              Zero penalty or cancellation fee under our Pay at Hotel policy. Your room hold will be released immediately.
            </span>
          </div>
        </div>

        {/* Reason Selector */}
        <div className="space-y-2">
          <label className="text-xs font-bold text-slate-900 block">
            Please select a reason for cancellation:
          </label>
          <div className="space-y-1.5">
            {CANCEL_REASONS.map((r) => (
              <label
                key={r}
                className={`flex items-center gap-2.5 p-2.5 rounded-xl border text-xs cursor-pointer transition-colors ${
                  selectedReason === r
                    ? "bg-blue-50/80 border-[#17428B] text-[#17428B] font-bold shadow-2xs"
                    : "bg-slate-50 border-slate-200 text-slate-700 hover:bg-slate-100"
                }`}
              >
                <input
                  type="radio"
                  name="cancelReason"
                  value={r}
                  checked={selectedReason === r}
                  onChange={() => setSelectedReason(r)}
                  className="w-3.5 h-3.5 text-[#17428B] accent-[#17428B]"
                />
                <span>{r}</span>
              </label>
            ))}
          </div>
        </div>

        {/* Optional Note */}
        <div className="space-y-1">
          <label className="text-[11px] font-semibold text-slate-600 block">
            Additional comments (optional):
          </label>
          <textarea
            rows={2}
            value={customNote}
            onChange={(e) => setCustomNote(e.target.value)}
            placeholder="Share any feedback or details with the hotel manager..."
            className="w-full text-xs p-2.5 rounded-xl border border-slate-200 bg-slate-50 focus:outline-none focus:border-[#17428B] focus:bg-white text-slate-900"
          />
        </div>

        {/* Action Buttons */}
        <div className="pt-2 flex flex-col sm:flex-row items-center gap-2.5">
          <button
            type="button"
            onClick={onClose}
            disabled={isSubmitting}
            className="w-full sm:w-1/2 py-2.5 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-700 text-xs font-bold cursor-pointer transition-colors"
          >
            Keep Reservation
          </button>
          <button
            type="button"
            onClick={handleCancelConfirm}
            disabled={isSubmitting}
            className="w-full sm:w-1/2 py-2.5 rounded-xl bg-rose-600 hover:bg-rose-700 text-white text-xs font-bold flex items-center justify-center gap-2 cursor-pointer shadow-sm transition-all disabled:opacity-50"
          >
            {isSubmitting ? (
              <span>Cancelling Booking...</span>
            ) : (
              <>
                <XCircle className="w-4 h-4" />
                <span>Yes, Cancel Booking</span>
              </>
            )}
          </button>
        </div>
      </div>
    </div>
  );
}

export default UserCancelBookingModal;

