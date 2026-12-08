"use client";

import { useState } from "react";
import Link from "next/link";
import { formatINR, calculateNights, validateIndianMobileNumber } from "@/lib/utils";
import {
  X,
  Phone,
  Mail,
  User,
  CheckCircle,
  AlertCircle,
  ArrowRight,
  Clock,
  Calendar,
  Sparkles,
} from "lucide-react";

interface BookingModalProps {
  hotel: {
    _id: string;
    name: string;
    address: string;
    commissionPercent: number;
  };
  room: {
    _id: string;
    name: string;
    basePrice: number;
    hourlyPrices?: {
      hours3?: number;
      hours4?: number;
      hours5?: number;
      hours6?: number;
      hours12?: number;
    };
    taxesPercent: number;
    mealPlans: string[];
  };
  initialStayType?: "night" | "hourly";
  initialHours?: number;
  onClose: () => void;
}

export function BookingModal({
  hotel,
  room,
  initialStayType = "night",
  initialHours = 3,
  onClose,
}: BookingModalProps) {
  const [stayType, setStayType] = useState<"night" | "hourly">(initialStayType);
  const [hours, setHours] = useState<number>(initialHours);
  const [checkInTimeSlot, setCheckInTimeSlot] = useState<string>("10:00 AM");

  const [checkIn, setCheckIn] = useState(new Date().toISOString().split("T")[0]);
  const [checkOut, setCheckOut] = useState(
    new Date(Date.now() + 86400000).toISOString().split("T")[0]
  );
  const [nights, setNights] = useState(1);
  const [roomsCount, setRoomsCount] = useState(1);
  const [adults, setAdults] = useState(2);
  const [children, setChildren] = useState(0);

  const [guestName, setGuestName] = useState("");
  const [guestPhone, setGuestPhone] = useState("+91 ");
  const [guestEmail, setGuestEmail] = useState("");
  const [specialRequests, setSpecialRequests] = useState("");

  const [isLoading, setIsLoading] = useState(false);
  const [isSuccess, setIsSuccess] = useState(false);
  const [bookingCode, setBookingCode] = useState("");
  const [error, setError] = useState("");

  const handleDatesChange = (newIn: string, newOut: string) => {
    setCheckIn(newIn);
    setCheckOut(newOut);
    const n = calculateNights(newIn, newOut);
    setNights(n);
  };

  // Hourly duration pricing calculation
  const getHourlyPrice = (h: number): number => {
    if (room.hourlyPrices) {
      if (h === 3 && room.hourlyPrices.hours3) return room.hourlyPrices.hours3;
      if (h === 4 && room.hourlyPrices.hours4) return room.hourlyPrices.hours4;
      if (h === 5 && room.hourlyPrices.hours5) return room.hourlyPrices.hours5;
      if (h === 6 && room.hourlyPrices.hours6) return room.hourlyPrices.hours6;
      if (h === 12 && room.hourlyPrices.hours12) return room.hourlyPrices.hours12;
    }
    // Smart proportional defaults based on FabHotels
    if (h === 3) return Math.round(room.basePrice * 0.45);
    if (h === 4) return Math.round(room.basePrice * 0.55);
    if (h === 5) return Math.round(room.basePrice * 0.65);
    if (h === 6) return Math.round(room.basePrice * 0.75);
    if (h === 12) return Math.round(room.basePrice * 0.88);
    return Math.round(room.basePrice * 0.5);
  };

  // Calculate check-out time from check-in time slot + hours
  const calculateEndTime = (startSlot: string, durationHours: number): string => {
    const [time, modifier] = startSlot.split(" ");
    let [rawHours, minutes] = time.split(":").map(Number);
    if (modifier === "PM" && rawHours < 12) rawHours += 12;
    if (modifier === "AM" && rawHours === 12) rawHours = 0;

    const totalHours = (rawHours + durationHours) % 24;
    const endModifier = totalHours >= 12 ? "PM" : "AM";
    let endHours = totalHours % 12;
    if (endHours === 0) endHours = 12;
    const endMinutes = minutes < 10 ? `0${minutes}` : minutes;

    return `${endHours}:${endMinutes} ${endModifier}`;
  };

  const calculatedEndTime = calculateEndTime(checkInTimeSlot, hours);

  // Subtotal and tax calculations
  const unitPrice = stayType === "hourly" ? getHourlyPrice(hours) : room.basePrice;
  const roomSubtotal =
    stayType === "hourly"
      ? unitPrice * roomsCount
      : room.basePrice * nights * roomsCount;
  const taxAmount = Math.round((roomSubtotal * (room.taxesPercent || 12)) / 100);
  const totalPayable = roomSubtotal + taxAmount;

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsLoading(true);
    setError("");

    // Validate phone number
    const phoneCheck = validateIndianMobileNumber(guestPhone);
    if (!phoneCheck.isValid) {
      setError(
        phoneCheck.error ||
          "Please enter a valid 10-digit Indian mobile number for phone confirmation."
      );
      setIsLoading(false);
      return;
    }

    const payload = {
      hotelId: hotel._id,
      roomId: room._id,
      stayType,
      hours: stayType === "hourly" ? hours : undefined,
      timeSlot:
        stayType === "hourly"
          ? `${checkInTimeSlot} – ${calculatedEndTime} (${hours} Hours)`
          : undefined,
      guest: {
        name: guestName,
        phone: phoneCheck.formatted || guestPhone,
        email: guestEmail,
      },
      checkIn: new Date(checkIn),
      checkOut: stayType === "hourly" ? new Date(checkIn) : new Date(checkOut),
      nights: stayType === "hourly" ? 0 : nights,
      rooms: roomsCount,
      adults,
      children,
      specialRequests,
      totalAmount: totalPayable,
      source: "website",
    };

    try {
      const res = await fetch("/api/bookings", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });

      const data = await res.json();

      if (!res.ok) {
        setError(data.error || "Failed to submit booking request");
        setIsLoading(false);
        return;
      }

      setBookingCode(data.bookingCode);
      setIsSuccess(true);
    } catch {
      setError("An unexpected network error occurred. Please try again.");
      setIsLoading(false);
    }
  };

  const timeSlots = [
    "08:00 AM",
    "09:00 AM",
    "10:00 AM",
    "11:00 AM",
    "12:00 PM",
    "01:00 PM",
    "02:00 PM",
    "03:00 PM",
    "04:00 PM",
    "05:00 PM",
    "06:00 PM",
    "07:00 PM",
    "08:00 PM",
    "09:00 PM",
  ];

  const hourlyOptions = [
    { label: "3 Hours", value: 3, note: "Quick Refresh" },
    { label: "4 Hours", value: 4, note: "Standard Rest" },
    { label: "5 Hours", value: 5, note: "Extended Rest" },
    { label: "6 Hours", value: 6, note: "Half-Day Stays" },
    { label: "12 Hours", value: 12, note: "Day Use / Transit" },
  ];

  const hotline = process.env.NEXT_PUBLIC_HOTLINE_PHONE || "+91 98200 12345";

  return (
    <div className="fixed inset-0 z-50 flex items-end sm:items-center justify-center p-0 sm:p-4 bg-slate-900/60 backdrop-blur-sm animate-in fade-in duration-150">
      <div className="bg-white border border-slate-200 rounded-t-3xl sm:rounded-2xl w-full max-w-xl max-h-[92dvh] overflow-y-auto shadow-2xl p-4 sm:p-6 space-y-4 sm:space-y-5 text-slate-800 pb-[max(1rem,env(safe-area-inset-bottom))]">
        {/* Header */}
        <div className="flex items-center justify-between pb-3 border-b border-slate-100">
          <div>
            <span className="text-[11px] font-bold uppercase tracking-wider text-[#17428B] flex items-center gap-1.5">
              <Sparkles className="w-3.5 h-3.5 text-[#FBBF24]" />
              Reservation Request &bull; Pay at Hotel Check-In
            </span>
            <h3 className="text-xl font-bold text-slate-900 mt-0.5">
              {hotel.name}
            </h3>
            <span className="text-xs text-slate-500 block font-medium">
              {room.name}
            </span>
          </div>

          <button
            onClick={onClose}
            className="p-1.5 rounded-lg text-slate-400 hover:text-slate-700 hover:bg-slate-100 transition-colors cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {isSuccess ? (
          /* Success Screen */
          <div className="text-center py-6 space-y-4 animate-in zoom-in-95 duration-200">
            <div className="w-16 h-16 rounded-full bg-emerald-100 flex items-center justify-center mx-auto text-[#00A251] shadow-sm">
              <CheckCircle className="w-8 h-8" />
            </div>

            <div className="space-y-1">
              <span className="text-xs font-mono font-bold text-[#17428B] block">
                Booking Reference: #{bookingCode}
              </span>
              <h2 className="text-2xl font-bold text-slate-900">
                Request Placed Successfully!
              </h2>
              <p className="text-xs text-slate-600 max-w-md mx-auto leading-relaxed pt-1">
                Our Mumbai concierge is contacting the property manager right now to hold your room. We will phone you at{" "}
                <span className="font-bold text-[#17428B]">{guestPhone}</span> within 10 to 15 minutes to confirm.
              </p>
            </div>

            <div className="bg-slate-50 border border-slate-200 p-4 rounded-xl text-left text-xs space-y-2">
              <div className="flex justify-between text-slate-600">
                <span>Stay Type:</span>
                <span className="text-slate-900 font-bold">
                  {stayType === "hourly" ? `⏱️ Hourly Stay (${hours} Hours)` : "🌙 Full Day / Night Stay"}
                </span>
              </div>
              {stayType === "hourly" ? (
                <>
                  <div className="flex justify-between text-slate-600">
                    <span>Date:</span>
                    <span className="text-slate-900 font-bold">{checkIn}</span>
                  </div>
                  <div className="flex justify-between text-slate-600">
                    <span>Slot:</span>
                    <span className="text-slate-900 font-bold">
                      {checkInTimeSlot} to {calculatedEndTime} ({hours} Hours)
                    </span>
                  </div>
                </>
              ) : (
                <>
                  <div className="flex justify-between text-slate-600">
                    <span>Check-In:</span>
                    <span className="text-slate-900 font-bold">{checkIn}</span>
                  </div>
                  <div className="flex justify-between text-slate-600">
                    <span>Check-Out:</span>
                    <span className="text-slate-900 font-bold">
                      {checkOut} ({nights} Night{nights > 1 ? "s" : ""})
                    </span>
                  </div>
                </>
              )}
              <div className="flex justify-between text-slate-600 pt-1 border-t border-slate-200">
                <span>Total Payable at Reception:</span>
                <span className="text-[#17428B] font-black text-sm">{formatINR(totalPayable)}</span>
              </div>
            </div>

            <div className="pt-2 flex flex-col gap-2">
              <a
                href={`tel:${hotline.replace(/\s+/g, "")}`}
                className="w-full py-3 rounded-xl fab-btn-accent text-xs font-black uppercase tracking-wider flex items-center justify-center gap-2 shadow-sm"
              >
                <Phone className="w-4 h-4 text-slate-950" />
                <span>Call Concierge Now ({hotline})</span>
              </a>
              <Link
                href="/account"
                onClick={onClose}
                className="w-full py-2.5 rounded-xl bg-blue-50 hover:bg-blue-100 text-[#17428B] border border-blue-200 text-xs font-bold text-center block transition-colors"
              >
                View & Manage Stays in My Account &rarr;
              </Link>
              <button
                onClick={onClose}
                className="w-full py-2.5 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-700 text-xs font-semibold cursor-pointer"
              >
                Close Window
              </button>
            </div>
          </div>
        ) : (
          /* Booking Form */
          <form onSubmit={handleSubmit} className="space-y-4">
            {error && (
              <div className="p-3 rounded-xl bg-red-50 border border-red-200 text-xs text-red-600 flex items-center gap-2">
                <AlertCircle className="w-4 h-4 text-red-500 shrink-0" />
                <span>{error}</span>
              </div>
            )}

            {/* Stay Type Selection Tabs (FabHotels Hourly vs Overnight) */}
            <div className="space-y-1.5">
              <label className="block text-[11px] uppercase font-bold text-slate-600">
                Choose Stay Option
              </label>
              <div className="grid grid-cols-2 gap-2">
                <button
                  type="button"
                  onClick={() => setStayType("night")}
                  className={`p-2.5 rounded-xl text-xs font-bold transition-all cursor-pointer flex items-center justify-center gap-2 ${
                    stayType === "night"
                      ? "bg-[#17428B] text-white shadow-sm"
                      : "bg-slate-100 text-slate-700 hover:bg-slate-200"
                  }`}
                >
                  <span>🌙 Overnight Stay</span>
                </button>
                <button
                  type="button"
                  onClick={() => setStayType("hourly")}
                  className={`p-2.5 rounded-xl text-xs font-bold transition-all cursor-pointer flex items-center justify-center gap-2 ${
                    stayType === "hourly"
                      ? "bg-[#17428B] text-white shadow-sm"
                      : "bg-amber-50 text-amber-900 border border-amber-200 hover:bg-amber-100"
                  }`}
                >
                  <Clock className="w-3.5 h-3.5 text-amber-500" />
                  <span>⏱️ Hourly Stay (3h, 4h, 6h+)</span>
                </button>
              </div>
            </div>

            {/* Hourly Stay Configuration */}
            {stayType === "hourly" ? (
              <div className="p-3.5 bg-amber-50/70 border border-amber-200 rounded-2xl space-y-3 animate-in fade-in duration-150">
                <div>
                  <label className="block text-[11px] uppercase font-bold text-amber-950 mb-1.5 flex items-center justify-between">
                    <span>Select Duration (Min 3 Hours)</span>
                    <span className="text-[10px] text-amber-700 font-semibold lowercase">
                      flexible check-in slots
                    </span>
                  </label>
                  <div className="grid grid-cols-3 sm:grid-cols-5 gap-1.5">
                    {hourlyOptions.map((opt) => (
                      <button
                        key={opt.value}
                        type="button"
                        onClick={() => setHours(opt.value)}
                        className={`p-2 rounded-xl text-center transition-all cursor-pointer border ${
                          hours === opt.value
                            ? "bg-[#17428B] text-white border-[#17428B] shadow-sm font-bold"
                            : "bg-white text-slate-800 border-slate-200 hover:border-amber-400"
                        }`}
                      >
                        <span className="block text-xs font-bold">{opt.label}</span>
                        <span
                          className={`block text-[10px] font-semibold ${
                            hours === opt.value ? "text-amber-300" : "text-slate-500"
                          }`}
                        >
                          {formatINR(getHourlyPrice(opt.value))}
                        </span>
                      </button>
                    ))}
                  </div>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 pt-1">
                  <div>
                    <label className="block text-[11px] uppercase font-bold text-amber-950 mb-1">
                      Stay Date *
                    </label>
                    <input
                      type="date"
                      required
                      value={checkIn}
                      min={new Date().toISOString().split("T")[0]}
                      onChange={(e) => setCheckIn(e.target.value)}
                      className="w-full bg-white border border-amber-200 rounded-xl px-3 py-2 text-xs text-slate-900 focus:outline-none focus:border-[#17428B] font-medium"
                    />
                  </div>

                  <div>
                    <label className="block text-[11px] uppercase font-bold text-amber-950 mb-1">
                      Check-In Time Slot *
                    </label>
                    <select
                      value={checkInTimeSlot}
                      onChange={(e) => setCheckInTimeSlot(e.target.value)}
                      className="w-full bg-white border border-amber-200 rounded-xl px-3 py-2 text-xs text-slate-900 focus:outline-none focus:border-[#17428B] font-bold cursor-pointer"
                    >
                      {timeSlots.map((slot) => (
                        <option key={slot} value={slot}>
                          {slot}
                        </option>
                      ))}
                    </select>
                  </div>
                </div>

                {/* Auto Calculated Check-out Preview */}
                <div className="bg-white/80 border border-amber-200/80 p-2.5 rounded-xl flex items-center justify-between text-xs">
                  <span className="text-slate-600 font-medium">
                    Calculated Check-Out:
                  </span>
                  <span className="font-bold text-[#17428B]">
                    {calculatedEndTime} ({hours} Hours Slot)
                  </span>
                </div>
              </div>
            ) : (
              /* Overnight Dates */
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-[11px] uppercase font-bold text-slate-600 mb-1">
                    Check-In Date *
                  </label>
                  <input
                    type="date"
                    required
                    value={checkIn}
                    min={new Date().toISOString().split("T")[0]}
                    onChange={(e) => handleDatesChange(e.target.value, checkOut)}
                    className="w-full bg-slate-50 border border-slate-200 rounded-xl px-3 py-2 text-xs text-slate-900 focus:outline-none focus:border-[#17428B] focus:bg-white font-medium"
                  />
                </div>

                <div>
                  <label className="block text-[11px] uppercase font-bold text-slate-600 mb-1">
                    Check-Out Date *
                  </label>
                  <input
                    type="date"
                    required
                    value={checkOut}
                    min={checkIn}
                    onChange={(e) => handleDatesChange(checkIn, e.target.value)}
                    className="w-full bg-slate-50 border border-slate-200 rounded-xl px-3 py-2 text-xs text-slate-900 focus:outline-none focus:border-[#17428B] focus:bg-white font-medium"
                  />
                </div>
              </div>
            )}

            {/* Rooms and Guests Count */}
            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="block text-[11px] uppercase font-bold text-slate-600 mb-1">
                  Rooms
                </label>
                <select
                  value={roomsCount}
                  onChange={(e) => setRoomsCount(Number(e.target.value))}
                  className="w-full bg-slate-50 border border-slate-200 rounded-xl px-3 py-2 text-xs text-slate-900 focus:outline-none focus:border-[#17428B] focus:bg-white font-medium cursor-pointer"
                >
                  <option value={1}>1 Room</option>
                  <option value={2}>2 Rooms</option>
                  <option value={3}>3 Rooms</option>
                </select>
              </div>

              <div>
                <label className="block text-[11px] uppercase font-bold text-slate-600 mb-1">
                  Guests (Adults)
                </label>
                <select
                  value={adults}
                  onChange={(e) => setAdults(Number(e.target.value))}
                  className="w-full bg-slate-50 border border-slate-200 rounded-xl px-3 py-2 text-xs text-slate-900 focus:outline-none focus:border-[#17428B] focus:bg-white font-medium cursor-pointer"
                >
                  <option value={1}>1 Adult</option>
                  <option value={2}>2 Adults (Couple)</option>
                  <option value={3}>3 Adults</option>
                  <option value={4}>4 Adults</option>
                </select>
              </div>
            </div>

            {/* Guest Contact Details */}
            <div className="space-y-3 pt-2 border-t border-slate-100">
              <span className="text-xs font-bold text-[#17428B] block">
                Guest Contact for Instant Confirmation
              </span>

              <div>
                <label className="block text-[11px] uppercase font-bold text-slate-600 mb-1">
                  Full Name *
                </label>
                <div className="relative">
                  <User className="w-3.5 h-3.5 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
                  <input
                    type="text"
                    required
                    value={guestName}
                    onChange={(e) => setGuestName(e.target.value)}
                    placeholder="e.g. Rahul Sharma"
                    className="w-full bg-slate-50 border border-slate-200 rounded-xl pl-9 pr-3 py-2 text-xs text-slate-900 focus:outline-none focus:border-[#17428B] focus:bg-white font-medium"
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="block text-[11px] uppercase font-bold text-slate-600 mb-1">
                    Phone (We will call to confirm) *
                  </label>
                  <div className="relative">
                    <Phone className="w-3.5 h-3.5 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
                    <input
                      type="tel"
                      required
                      value={guestPhone}
                      onChange={(e) => setGuestPhone(e.target.value)}
                      placeholder="+91 98200 12345"
                      className="w-full bg-slate-50 border border-slate-200 rounded-xl pl-9 pr-3 py-2 text-xs text-slate-900 focus:outline-none focus:border-[#17428B] focus:bg-white font-medium"
                    />
                  </div>
                </div>

                <div>
                  <label className="block text-[11px] uppercase font-bold text-slate-600 mb-1">
                    Email Address *
                  </label>
                  <div className="relative">
                    <Mail className="w-3.5 h-3.5 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
                    <input
                      type="email"
                      required
                      value={guestEmail}
                      onChange={(e) => setGuestEmail(e.target.value)}
                      placeholder="name@example.com"
                      className="w-full bg-slate-50 border border-slate-200 rounded-xl pl-9 pr-3 py-2 text-xs text-slate-900 focus:outline-none focus:border-[#17428B] focus:bg-white font-medium"
                    />
                  </div>
                </div>
              </div>

              <div>
                <label className="block text-[11px] uppercase font-bold text-slate-600 mb-1">
                  Special Requests (Optional)
                </label>
                <input
                  type="text"
                  value={specialRequests}
                  onChange={(e) => setSpecialRequests(e.target.value)}
                  placeholder="e.g. Flight transit, quiet room, late arrival..."
                  className="w-full bg-slate-50 border border-slate-200 rounded-xl px-3 py-2 text-xs text-slate-900 focus:outline-none focus:border-[#17428B] focus:bg-white font-medium"
                />
              </div>
            </div>

            {/* Price Summary Breakdown */}
            <div className="p-3.5 rounded-xl bg-slate-50 border border-slate-200 space-y-1.5 text-xs">
              <div className="flex justify-between text-slate-600">
                <span>
                  {stayType === "hourly"
                    ? `${formatINR(unitPrice)} × ${hours} Hours Slot × ${roomsCount} Room`
                    : `${formatINR(unitPrice)} × ${nights} Night(s) × ${roomsCount} Room`}
                </span>
                <span className="text-slate-900 font-semibold">
                  {formatINR(roomSubtotal)}
                </span>
              </div>
              <div className="flex justify-between text-slate-600 text-[11px]">
                <span>Taxes & GST ({room.taxesPercent || 12}%)</span>
                <span className="text-slate-900 font-semibold">
                  {formatINR(taxAmount)}
                </span>
              </div>
              <div className="flex justify-between items-baseline pt-2 border-t border-slate-200 text-slate-900">
                <span className="font-bold">Total Payable at Hotel Reception:</span>
                <span className="text-base font-black text-[#17428B]">
                  {formatINR(totalPayable)}
                </span>
              </div>
            </div>

            <button
              type="submit"
              disabled={isLoading}
              className="w-full py-3 rounded-xl fab-btn-primary text-xs font-bold uppercase tracking-wider flex items-center justify-center gap-2 shadow-sm cursor-pointer disabled:opacity-50"
            >
              {isLoading ? (
                <span>Submitting Request...</span>
              ) : (
                <>
                  <span>Request Booking &bull; Pay at Hotel Check-In</span>
                  <ArrowRight className="w-4 h-4" />
                </>
              )}
            </button>
          </form>
        )}
      </div>
    </div>
  );
}

export default BookingModal;
