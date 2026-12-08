import { getPartnerHotel } from "@/lib/partner-helpers";
import connectDB from "@/lib/mongodb";
import Booking from "@/models/Booking";
import PartnerHeader from "@/components/partner/PartnerHeader";
import { formatINR, formatDate } from "@/lib/utils";
import {
  Percent,
  TrendingUp,
  ShieldCheck,
  Building,
  CreditCard,
  Download,
  Calendar,
  Lock,
  FileCheck,
  CheckCircle,
  Clock,
} from "lucide-react";
import Link from "next/link";

export default async function PartnerEarningsPage() {
  const { hotel } = await getPartnerHotel();
  if (!hotel) return null;

  await connectDB();

  const bookings = await Booking.find({ hotelId: hotel._id })
    .populate("roomId", "name")
    .sort({ createdAt: -1 })
    .lean();

  // Financial aggregates: ONLY count completed/fulfilled stays where customer checked in!
  // Cancelled or rejected bookings contribute ₹0 to commission and payout.
  const completedBookings = bookings.filter((b) => b.status === "completed");
  const totalGross = completedBookings.reduce((sum, b) => sum + (b.totalAmount || 0), 0);
  const totalCommission = completedBookings.reduce((sum, b) => sum + (b.commissionAmount || 0), 0);
  const totalPayout = completedBookings.reduce((sum, b) => sum + (b.hotelPayable || 0), 0);

  const commissionRate = hotel.commissionPercent || 20;

  return (
    <div className="flex-1 flex flex-col">
      <PartnerHeader
        title="Commission & Payout Ledger"
        subtitle="Transparent accounting of booking amounts, platform commission cuts, and net bank payouts"
        hotelName={hotel.name}
        verificationStatus={hotel.verificationStatus || "pending_verification"}
        hotelSlug={hotel.slug}
      />

      <div className="p-4 sm:p-6 lg:p-8 space-y-6 sm:space-y-8 max-w-7xl">
        {hotel.verificationStatus !== "verified" ? (
          <div className="bg-[#0D1B2A] border-2 border-amber-500/40 rounded-3xl p-5 sm:p-8 md:p-12 text-center max-w-2xl mx-auto space-y-5 shadow-2xl">
            <div className="w-16 h-16 rounded-2xl bg-amber-500/20 text-amber-400 border border-amber-500/30 flex items-center justify-center mx-auto">
              <Lock className="w-8 h-8" />
            </div>

            <div className="space-y-2">
              <span className="text-xs uppercase font-bold tracking-widest text-amber-400 bg-amber-500/10 px-3 py-1 rounded-full border border-amber-500/30">
                Paper Verification Required
              </span>
              <h3 className="text-xl sm:text-2xl font-bold text-white">
                Commission & Bank Payout Ledger Locked
              </h3>
              <p className="text-xs sm:text-sm text-slate-300 max-w-lg mx-auto leading-relaxed">
                Bank payouts, net revenue accounting, and platform commission settlement ledgers will unlock once your hotel legal compliance documents (GST, Trade License, Property Lease Deed, Owner ID) are reviewed and approved by the admin team.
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
                <span>3. Direct weekly NEFT / RTGS payouts (Locked)</span>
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
            {/* KPI Cards */}
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-5">
          <div className="bg-[#0D1B2A] border border-[#1b2b40] p-6 rounded-2xl space-y-2">
            <span className="text-xs uppercase font-bold text-slate-400 block tracking-wider">
              Fulfilled Stay Revenue
            </span>
            <span className="text-3xl font-black text-white block">
              {formatINR(totalGross)}
            </span>
            <span className="text-xs text-slate-400">
              From {completedBookings.length} completed customer check-ins
            </span>
          </div>

          <div className="bg-[#0D1B2A] border border-amber-500/30 p-6 rounded-2xl space-y-2">
            <div className="flex items-center justify-between">
              <span className="text-xs uppercase font-bold text-amber-400 tracking-wider">
                Platform Commission Cut
              </span>
              <span className="px-2 py-0.5 rounded-full bg-amber-500/20 text-amber-300 text-xs font-bold">
                {commissionRate}% Flat
              </span>
            </div>
            <span className="text-3xl font-black text-amber-300 block">
              -{formatINR(totalCommission)}
            </span>
            <span className="text-xs text-amber-400/70">
              Only on fulfilled stays (Cancelled: ₹0)
            </span>
          </div>

          <div className="bg-[#0D1B2A] border border-emerald-500/30 p-6 rounded-2xl space-y-2">
            <span className="text-xs uppercase font-bold text-emerald-400 block tracking-wider">
              Net Revenue Paid to Hotel
            </span>
            <span className="text-3xl font-black text-emerald-400 block">
              {formatINR(totalPayout)}
            </span>
            <span className="text-xs text-emerald-300/70">
              Earned payout on completed stays
            </span>
          </div>
        </div>

        {/* Bank & Settlement Schedule Card */}
        <div className="p-6 rounded-3xl bg-[#0D1B2A] border border-[#1b2b40] shadow-xl space-y-4">
          <div className="flex items-center gap-3 pb-3 border-b border-[#1b2b40]">
            <div className="p-2.5 rounded-xl bg-blue-900/30 text-blue-400">
              <CreditCard className="w-5 h-5" />
            </div>
            <div>
              <h3 className="font-bold text-white text-base">
                Direct Bank Payout Account & Schedule
              </h3>
              <p className="text-xs text-slate-400">
                Payouts are processed via NEFT / RTGS on weekly cycles.
              </p>
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-4 gap-4 text-xs">
            <div>
              <span className="text-[10px] uppercase font-bold text-slate-500 block">
                Payout Frequency
              </span>
              <span className="font-bold text-white mt-1 block">
                Weekly (Every Tuesday)
              </span>
            </div>
            <div>
              <span className="text-[10px] uppercase font-bold text-slate-500 block">
                Settlement Cycle
              </span>
              <span className="font-bold text-white mt-1 block">
                T+3 Days Post Check-Out
              </span>
            </div>
            <div>
              <span className="text-[10px] uppercase font-bold text-slate-500 block">
                Beneficiary Name
              </span>
              <span className="font-bold text-white mt-1 block">
                {hotel.name}
              </span>
            </div>
            <div>
              <span className="text-[10px] uppercase font-bold text-slate-500 block">
                Bank Verification
              </span>
              <span className="font-bold text-emerald-400 mt-1 block flex items-center gap-1">
                <ShieldCheck className="w-3.5 h-3.5" />
                Verified via Cancelled Cheque
              </span>
            </div>
          </div>
        </div>

        {/* Transaction History Breakdown */}
        <div className="bg-[#0D1B2A] border border-[#1b2b40] rounded-2xl p-4 sm:p-6 space-y-4">
          <div>
            <h2 className="text-base font-bold text-white">
              Booking Commission Ledger
            </h2>
            <p className="text-xs text-slate-400">
              Per-booking fee calculations and net payable amounts
            </p>
          </div>

          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs min-w-[700px]">
              <thead className="bg-[#142336] text-slate-400 uppercase text-[10px] font-bold tracking-wider">
                <tr>
                  <th className="py-3 px-4">Booking Ref</th>
                  <th className="py-3 px-4">Guest</th>
                  <th className="py-3 px-4">Stay Type</th>
                  <th className="py-3 px-4 text-right">Gross Tariff</th>
                  <th className="py-3 px-4 text-right">Commission Cut ({commissionRate}%)</th>
                  <th className="py-3 px-4 text-right">Net Payout</th>
                  <th className="py-3 px-4 text-center">Settlement Status</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#1b2b40]">
                {bookings.length === 0 ? (
                  <tr>
                    <td colSpan={7} className="py-8 text-center text-slate-500">
                      No transactions recorded yet.
                    </td>
                  </tr>
                ) : (
                  bookings.map((b: any) => (
                    <tr key={b._id.toString()} className="hover:bg-[#112240] transition-colors">
                      <td className="py-3.5 px-4 font-mono font-bold text-[#FBBF24]">
                        #{b.bookingCode}
                      </td>
                      <td className="py-3.5 px-4 font-medium text-white">
                        {b.guest?.name}
                      </td>
                      <td className="py-3.5 px-4 text-slate-300">
                        {b.stayType === "hourly"
                          ? `⏱️ ${b.hours || 3}h Micro-stay`
                          : `🌙 ${b.nights || 1} Night(s)`}
                      </td>
                      <td className="py-3.5 px-4 text-right font-bold text-white">
                        {b.status === "cancelled" || b.status === "rejected" ? (
                          <span className="line-through text-slate-500">{formatINR(b.totalAmount || 0)}</span>
                        ) : (
                          formatINR(b.totalAmount || 0)
                        )}
                      </td>
                      <td className="py-3.5 px-4 text-right font-medium">
                        {b.status === "cancelled" ? (
                          <span className="text-rose-400">₹0 (Cancelled)</span>
                        ) : b.status === "rejected" ? (
                          <span className="text-slate-500">₹0 (Declined)</span>
                        ) : (
                          <span className="text-amber-400">-{formatINR(b.commissionAmount || 0)}</span>
                        )}
                      </td>
                      <td className="py-3.5 px-4 text-right font-bold">
                        {b.status === "cancelled" || b.status === "rejected" ? (
                          <span className="text-slate-500">₹0</span>
                        ) : (
                          <span className="text-emerald-400">{formatINR(b.hotelPayable || 0)}</span>
                        )}
                      </td>
                      <td className="py-3.5 px-4 text-center">
                        {b.status === "cancelled" ? (
                          <span className="px-2 py-0.5 rounded-full text-[10px] font-bold uppercase tracking-wider bg-rose-950 text-rose-300 border border-rose-800">
                            Cancelled by Guest
                          </span>
                        ) : b.status === "rejected" ? (
                          <span className="px-2 py-0.5 rounded-full text-[10px] font-bold uppercase tracking-wider bg-slate-900 text-slate-400 border border-slate-700">
                            Declined
                          </span>
                        ) : (
                          <span className="px-2 py-0.5 rounded-full text-[10px] font-bold uppercase tracking-wider bg-emerald-950 text-emerald-400 border border-emerald-800">
                            {b.commissionStatus || "pending"}
                          </span>
                        )}
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>
        </div>
        </>
        )}
      </div>
    </div>
  );
}

