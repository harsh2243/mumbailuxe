import Link from "next/link";
import { getPartnerHotel } from "@/lib/partner-helpers";
import connectDB from "@/lib/mongodb";
import Booking from "@/models/Booking";
import Room from "@/models/Room";
import PartnerHeader from "@/components/partner/PartnerHeader";
import { formatINR, formatDate } from "@/lib/utils";
import {
  CalendarCheck,
  TrendingUp,
  Percent,
  BedDouble,
  Clock,
  ShieldCheck,
  AlertTriangle,
  ArrowRight,
  FileCheck,
  Building2,
  Users,
  CheckCircle,
  ExternalLink,
  Plus,
} from "lucide-react";

export default async function PartnerDashboardPage() {
  const { hotel, user } = await getPartnerHotel();
  if (!hotel) {
    return (
      <div className="p-8 max-w-2xl mx-auto my-12 bg-[#0d1829] border border-[#1b2f4f] rounded-2xl text-center space-y-4">
        <Building2 className="w-12 h-12 text-[#FBBF24] mx-auto" />
        <h2 className="text-xl font-bold text-white">Partner Hotel Setup in Progress</h2>
        <p className="text-xs text-slate-300 leading-relaxed">
          Welcome, <strong>{user?.name || "Partner"}</strong>. Your account is active, but your hotel property profile is currently being initialized by the Mumbai Luxe admin team.
        </p>
        <p className="text-xs text-slate-400">
          Once the admin assigns your property, your room inventory, booking metrics, and tariff controls will be visible here.
        </p>
      </div>
    );
  }

  await connectDB();

  // Fetch metrics for this hotel
  const [bookings, roomsCount] = await Promise.all([
    Booking.find({ hotelId: hotel._id })
      .populate("roomId", "name basePrice")
      .sort({ createdAt: -1 })
      .lean(),
    Room.countDocuments({ hotelId: hotel._id }),
  ]);

  const totalBookings = bookings.length;
  const completedBookings = bookings.filter((b) => b.status === "completed");
  const cancelledBookings = bookings.filter((b) => b.status === "cancelled" || b.status === "rejected");
  const pendingBookings = bookings.filter((b) => b.status === "requested");
  const recentBookings = bookings.slice(0, 5);

  // Financial aggregates: ONLY count completed/fulfilled customer check-ins!
  // Cancelled, rejected, or pending bookings do NOT accrue commission or payouts.
  const grossVolume = completedBookings.reduce((sum, b) => sum + (b.totalAmount || 0), 0);
  const commissionCut = completedBookings.reduce((sum, b) => sum + (b.commissionAmount || 0), 0);
  const netHotelPayout = completedBookings.reduce((sum, b) => sum + (b.hotelPayable || 0), 0);

  const isVerified = hotel.verificationStatus === "verified";
  const isPending = hotel.verificationStatus === "pending_verification";
  const isRejected = hotel.verificationStatus === "rejected";

  const requiredDocTypes = [
    { type: "gst", name: "GST Certificate" },
    { type: "trade_license", name: "Trade / FSSAI License" },
    { type: "property_lease", name: "Property Lease / Deed" },
    { type: "owner_id", name: "Owner ID Proof" },
    { type: "bank_cheque", name: "Cancelled Cheque" },
  ];

  const uploadedDocTypes = (hotel.documents || []).map((d: any) => d.type);
  const missingDocs = requiredDocTypes.filter((d) => !uploadedDocTypes.includes(d.type));

  return (
    <div className="flex-1 flex flex-col">
      <PartnerHeader
        title="Hotel Partner Dashboard"
        subtitle="Manage room rates, hourly stay slots, reservations, and platform commission cuts"
        hotelName={hotel.name}
        verificationStatus={hotel.verificationStatus || "pending_verification"}
        hotelSlug={hotel.slug}
      />

      <div className="p-4 sm:p-6 lg:p-8 space-y-6 sm:space-y-8 max-w-7xl">
        {/* Verification Status Alert Banner */}
        {isPending && (
          <div className="p-5 rounded-2xl bg-amber-950/40 border border-amber-600/50 text-amber-200 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 shadow-lg">
            <div className="flex items-start gap-3">
              <div className="p-2.5 rounded-xl bg-amber-500/20 text-amber-400 shrink-0">
                <Clock className="w-5 h-5 animate-pulse" />
              </div>
              <div className="space-y-1">
                <h3 className="font-bold text-white text-sm">
                  Property Under Verification (Not Yet Live)
                </h3>
                <p className="text-xs text-amber-300 leading-relaxed max-w-2xl">
                  {missingDocs.length > 0 ? (
                    <>
                      Please upload your required compliance documents ({missingDocs.length} pending:{" "}
                      {missingDocs.map((d) => d.name).join(", ")}). Once verified by the Mumbai Luxe compliance team, your hotel will automatically be displayed in public search.
                    </>
                  ) : (
                    <>
                      All documents uploaded! Our compliance team is verifying your registration. Your hotel will automatically go live on the main website once approved.
                    </>
                  )}
                </p>
              </div>
            </div>

            <Link
              href="/hotel-partner/documents"
              className="px-4 py-2.5 rounded-xl bg-[#FBBF24] hover:bg-[#F59E0B] text-slate-950 font-bold text-xs uppercase tracking-wider shrink-0 flex items-center gap-1.5 shadow-md"
            >
              <FileCheck className="w-4 h-4" />
              <span>Upload Documents ({missingDocs.length} Needed)</span>
            </Link>
          </div>
        )}

        {isRejected && (
          <div className="p-5 rounded-2xl bg-rose-950/40 border border-rose-600/50 text-rose-200 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 shadow-lg">
            <div className="flex items-start gap-3">
              <div className="p-2.5 rounded-xl bg-rose-500/20 text-rose-400 shrink-0">
                <AlertTriangle className="w-5 h-5" />
              </div>
              <div className="space-y-1">
                <h3 className="font-bold text-white text-sm">
                  Action Required: Verification Rejected
                </h3>
                <p className="text-xs text-rose-300 leading-relaxed max-w-2xl">
                  {hotel.verificationNotes || "Please review notes and re-upload valid government documentation to complete verification."}
                </p>
              </div>
            </div>

            <Link
              href="/hotel-partner/documents"
              className="px-4 py-2.5 rounded-xl bg-rose-600 hover:bg-rose-500 text-white font-bold text-xs uppercase tracking-wider shrink-0 flex items-center gap-1.5"
            >
              <FileCheck className="w-4 h-4" />
              <span>Review Documents</span>
            </Link>
          </div>
        )}

        {isVerified && (
          <div className="p-4 rounded-2xl bg-emerald-950/30 border border-emerald-500/40 text-emerald-300 flex items-center justify-between gap-4">
            <div className="flex items-center gap-3">
              <div className="p-2 rounded-xl bg-emerald-500/20 text-emerald-400">
                <ShieldCheck className="w-5 h-5" />
              </div>
              <div className="text-xs">
                <span className="font-bold text-white block">
                  Property Verified & Published Live
                </span>
                <span>
                  Your hotel is receiving bookings on the Mumbai Luxe customer network.
                </span>
              </div>
            </div>

            <Link
              href={`/hotel/${hotel.slug}`}
              target="_blank"
              className="px-3 py-1.5 rounded-lg bg-emerald-900/60 hover:bg-emerald-900 text-emerald-200 border border-emerald-600/50 text-xs font-semibold flex items-center gap-1"
            >
              <span>View Property</span>
              <ExternalLink className="w-3.5 h-3.5" />
            </Link>
          </div>
        )}

        {/* 4 Financial & Booking KPI Cards */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
          {/* 1. Total Bookings */}
          <div className="bg-[#0D1B2A] border border-[#1b2b40] p-5 rounded-2xl space-y-3">
            <div className="flex items-center justify-between">
              <span className="text-xs uppercase font-bold text-slate-400 tracking-wider">
                Total Bookings
              </span>
              <div className="p-2 rounded-lg bg-blue-500/10 text-blue-400">
                <CalendarCheck className="w-4 h-4" />
              </div>
            </div>
            <div>
              <span className="text-3xl font-black text-white">
                {totalBookings}
              </span>
              <p className="text-xs text-slate-400 mt-1">
                {completedBookings.length} fulfilled &bull; {cancelledBookings.length} cancelled
              </p>
            </div>
          </div>

          {/* 2. Total Gross Booking Amount */}
          <div className="bg-[#0D1B2A] border border-[#1b2b40] p-5 rounded-2xl space-y-3">
            <div className="flex items-center justify-between">
              <span className="text-xs uppercase font-bold text-blue-400 tracking-wider">
                Fulfilled Stay Volume
              </span>
              <div className="p-2 rounded-lg bg-blue-500/10 text-blue-400">
                <TrendingUp className="w-4 h-4" />
              </div>
            </div>
            <div>
              <span className="text-3xl font-black text-white">
                {formatINR(grossVolume)}
              </span>
              <p className="text-xs text-slate-400 mt-1">
                From {completedBookings.length} completed check-ins
              </p>
            </div>
          </div>

          {/* 3. Platform Commission Cut */}
          <div className="bg-[#0D1B2A] border border-amber-500/30 p-5 rounded-2xl space-y-3">
            <div className="flex items-center justify-between">
              <span className="text-xs uppercase font-bold text-amber-400 tracking-wider">
                Platform Commission ({hotel.commissionPercent || 20}%)
              </span>
              <div className="p-2 rounded-lg bg-amber-500/10 text-amber-400">
                <Percent className="w-4 h-4" />
              </div>
            </div>
            <div>
              <span className="text-3xl font-black text-amber-300">
                {formatINR(commissionCut)}
              </span>
              <p className="text-xs text-amber-400/80 mt-1">
                From fulfilled stays only (Cancelled: ₹0)
              </p>
            </div>
          </div>

          {/* 4. Net Hotel Payout */}
          <div className="bg-[#0D1B2A] border border-emerald-500/30 p-5 rounded-2xl space-y-3">
            <div className="flex items-center justify-between">
              <span className="text-xs uppercase font-bold text-emerald-400 tracking-wider">
                Net Hotel Payout
              </span>
              <div className="p-2 rounded-lg bg-emerald-500/10 text-emerald-400">
                <ShieldCheck className="w-4 h-4" />
              </div>
            </div>
            <div>
              <span className="text-3xl font-black text-emerald-400">
                {formatINR(netHotelPayout)}
              </span>
              <p className="text-xs text-emerald-300/80 mt-1">
                Earned payout on completed stays
              </p>
            </div>
          </div>
        </div>

        {/* Room Inventory Management Action Strip */}
        <div className="p-4 sm:p-5 rounded-2xl bg-gradient-to-r from-[#0D1B2A] to-[#142336] border border-[#1b2b40] flex flex-col sm:flex-row sm:items-center justify-between gap-4 shadow-lg">
          <div className="flex items-center gap-3.5">
            <div className="w-11 h-11 rounded-xl bg-amber-500/10 border border-amber-500/30 text-amber-400 flex items-center justify-center shrink-0">
              <BedDouble className="w-6 h-6" />
            </div>
            <div>
              <h3 className="text-sm font-bold text-white flex items-center gap-2">
                <span>Room Categories & Tariffs</span>
                <span className="text-[11px] font-semibold text-amber-400 bg-amber-500/10 px-2.5 py-0.5 rounded-full border border-amber-500/20">
                  {roomsCount} {roomsCount === 1 ? "Category" : "Categories"} Configured
                </span>
              </h3>
              <p className="text-xs text-slate-400 mt-0.5">
                Add standard, deluxe, suite, or hourly microstay room types anytime with custom rates.
              </p>
            </div>
          </div>
          <div className="flex items-center gap-2.5 shrink-0">
            <Link
              href="/hotel-partner/rooms"
              className="px-4 py-2.5 rounded-xl bg-[#142336] hover:bg-[#1b2b40] text-slate-200 border border-[#223650] font-bold text-xs transition-colors flex items-center gap-1.5"
            >
              <BedDouble className="w-4 h-4" />
              <span>Manage Rooms</span>
            </Link>
            <Link
              href="/hotel-partner/rooms?add=true"
              className="gold-gradient-bg text-neutral-950 px-4 py-2.5 rounded-xl font-bold text-xs uppercase tracking-wider flex items-center gap-1.5 shadow-md hover:opacity-95 transition-transform hover:scale-[1.02]"
            >
              <Plus className="w-4 h-4" />
              <span>+ Add Room Type</span>
            </Link>
          </div>
        </div>

        {/* Quick Management Shortcuts */}
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
          <Link
            href="/hotel-partner/rooms"
            className="p-5 rounded-2xl bg-[#0D1B2A] border border-[#1b2b40] hover:border-[#17428B] transition-all group flex items-center justify-between shadow-md"
          >
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-xl flex items-center justify-center bg-blue-900/40 text-blue-400">
                <BedDouble className="w-5 h-5" />
              </div>
              <div>
                <span className="text-sm font-bold text-white block group-hover:text-blue-300 transition-colors">
                  Rooms & Hourly Pricing
                </span>
                <span className="text-xs text-slate-400">
                  {roomsCount > 0 ? `${roomsCount} room categories active` : "Add room categories & set tariffs"}
                </span>
              </div>
            </div>
            <ArrowRight className="w-4 h-4 text-slate-500 group-hover:text-white transition-colors" />
          </Link>

          <Link
            href="/hotel-partner/documents"
            className="p-5 rounded-2xl bg-[#0D1B2A] border border-amber-500/40 hover:border-amber-400 transition-all group flex items-center justify-between shadow-md"
          >
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-xl bg-amber-500/20 text-amber-400 flex items-center justify-center">
                <FileCheck className="w-5 h-5" />
              </div>
              <div>
                <span className="text-sm font-bold text-white block group-hover:text-amber-300 transition-colors">
                  Documents & Verification
                </span>
                <span className="text-xs text-amber-300/80">
                  {isVerified ? "5 / 5 Approved & Verified ✅" : `${hotel.documents?.length || 0} / 5 Uploaded (Action Required)`}
                </span>
              </div>
            </div>
            <ArrowRight className="w-4 h-4 text-slate-500 group-hover:text-white transition-colors" />
          </Link>

          <Link
            href={isVerified ? "/hotel-partner/bookings" : "/hotel-partner/documents"}
            className={`p-5 rounded-2xl bg-[#0D1B2A] border transition-all group flex items-center justify-between ${
              isVerified
                ? "border-[#1b2b40] hover:border-[#17428B]"
                : "border-amber-500/30 bg-[#0c1626]"
            }`}
          >
            <div className="flex items-center gap-3">
              <div
                className={`w-10 h-10 rounded-xl flex items-center justify-center ${
                  isVerified ? "bg-emerald-900/40 text-emerald-400" : "bg-neutral-800 text-neutral-400"
                }`}
              >
                <CalendarCheck className="w-5 h-5" />
              </div>
              <div>
                <span className="text-sm font-bold text-white block group-hover:text-emerald-300 transition-colors">
                  {isVerified ? "Guest Bookings" : "Guest Bookings (Locked 🔒)"}
                </span>
                <span className="text-xs text-slate-400">
                  {isVerified
                    ? `${pendingBookings.length} pending confirmations`
                    : "Unlocks after paper verification"}
                </span>
              </div>
            </div>
            <ArrowRight className="w-4 h-4 text-slate-500 group-hover:text-white transition-colors" />
          </Link>
        </div>

        {/* Recent Bookings Section */}
        <div className="bg-[#0D1B2A] border border-[#1b2b40] rounded-2xl p-4 sm:p-6 space-y-4">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
            <div>
              <h2 className="text-base font-bold text-white">
                Recent Guest Reservations
              </h2>
              <p className="text-xs text-slate-400">
                Latest customer bookings with booking amount, commission cut, and net payout
              </p>
            </div>
            <Link
              href="/hotel-partner/bookings"
              className="text-xs font-bold text-[#FBBF24] hover:underline flex items-center gap-1"
            >
              <span>View All Bookings</span>
              <ArrowRight className="w-3.5 h-3.5" />
            </Link>
          </div>

          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs min-w-[700px]">
              <thead className="bg-[#142336] text-slate-400 uppercase text-[10px] font-bold tracking-wider">
                <tr>
                  <th className="py-3 px-4">Booking Ref</th>
                  <th className="py-3 px-4">Guest</th>
                  <th className="py-3 px-4">Stay Type & Slot</th>
                  <th className="py-3 px-4">Room</th>
                  <th className="py-3 px-4 text-right">Gross Amount</th>
                  <th className="py-3 px-4 text-right">Commission Cut</th>
                  <th className="py-3 px-4 text-right">Net Payout</th>
                  <th className="py-3 px-4 text-center">Status</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#1b2b40]">
                {!isVerified ? (
                  <tr>
                    <td colSpan={8} className="py-12 text-center text-slate-400">
                      <div className="max-w-md mx-auto space-y-2">
                        <span className="text-sm font-bold text-white block">
                          🔒 Bookings Access Locked (Paper Verification Required)
                        </span>
                        <p className="text-xs text-slate-400">
                          Your property must be verified by the admin team before receiving guest reservations. Once paper verification is approved, bookings will display here.
                        </p>
                        <div className="pt-2">
                          <Link
                            href="/hotel-partner/documents"
                            className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-amber-500/20 text-amber-300 border border-amber-500/40 text-xs font-bold hover:bg-amber-500/30 transition-colors"
                          >
                            <span>Go to Document Upload &rarr;</span>
                          </Link>
                        </div>
                      </div>
                    </td>
                  </tr>
                ) : recentBookings.length === 0 ? (
                  <tr>
                    <td colSpan={8} className="py-8 text-center text-slate-500">
                      No bookings received yet. Your property is live and ready for reservations.
                    </td>
                  </tr>
                ) : (
                  recentBookings.map((b: any) => (
                    <tr key={b._id.toString()} className="hover:bg-[#112240] transition-colors">
                      <td className="py-3.5 px-4 font-mono font-bold text-[#FBBF24]">
                        #{b.bookingCode}
                      </td>
                      <td className="py-3.5 px-4 font-medium text-white">
                        <div>{b.guest?.name}</div>
                        <div className="text-[11px] text-slate-400">{b.guest?.phone}</div>
                      </td>
                      <td className="py-3.5 px-4">
                        {b.stayType === "hourly" ? (
                          <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded bg-amber-950/60 text-amber-300 font-bold border border-amber-800/80 text-[11px]">
                            <Clock className="w-3 h-3" />
                            {b.hours || 3} Hours Micro-stay ({b.timeSlot || "Flexible"})
                          </span>
                        ) : (
                          <span className="text-slate-300">
                            🌙 {b.nights || 1} Night(s) &bull; {formatDate(b.checkIn)}
                          </span>
                        )}
                      </td>
                      <td className="py-3.5 px-4 text-slate-300">
                        {b.roomId?.name || "Suite"}
                      </td>
                      <td className="py-3.5 px-4 text-right font-bold text-white">
                        {formatINR(b.totalAmount || 0)}
                      </td>
                      <td className="py-3.5 px-4 text-right font-medium text-amber-400">
                        -{formatINR(b.commissionAmount || 0)}
                      </td>
                      <td className="py-3.5 px-4 text-right font-bold text-emerald-400">
                        {formatINR(b.hotelPayable || 0)}
                      </td>
                      <td className="py-3.5 px-4 text-center">
                        <span
                          className={`inline-block px-2.5 py-1 rounded-full text-[10px] font-bold uppercase tracking-wider ${
                            b.status === "confirmed"
                              ? "bg-emerald-950 text-emerald-400 border border-emerald-800"
                              : b.status === "requested"
                              ? "bg-amber-950 text-amber-300 border border-amber-800"
                              : b.status === "completed"
                              ? "bg-blue-950 text-blue-300 border border-blue-800"
                              : "bg-slate-800 text-slate-400"
                          }`}
                        >
                          {b.status}
                        </span>
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>
        </div>
      </div>
    </div>
  );
}

