import connectDB from "@/lib/mongodb";
import Booking from "@/models/Booking";
import Hotel from "@/models/Hotel";
import AdminHeader from "@/components/admin/AdminHeader";
import { formatINR } from "@/lib/utils";
import { Percent, Building2, CheckCircle, Clock, FileSpreadsheet, AlertCircle } from "lucide-react";

export default async function AdminCommissionsPage() {
  await connectDB();

  // Find all fulfilled / completed stays where customer checked in
  const bookings = await Booking.find({
    status: "completed",
  })
    .populate("hotelId", "name contactPhone")
    .sort({ createdAt: -1 })
    .lean();

  // Aggregate by hotel
  const hotelAggregates: Record<
    string,
    {
      hotelName: string;
      contactPhone: string;
      bookingCount: number;
      totalVolume: number;
      commissionEarned: number;
      pendingCommission: number;
      receivedCommission: number;
    }
  > = {};

  let grandTotalVolume = 0;
  let grandTotalCommission = 0;
  let grandPendingCommission = 0;
  let grandReceivedCommission = 0;

  for (const b of bookings) {
    const hotelIdStr = b.hotelId?._id?.toString() || "unknown";
    const hotelName = (b.hotelId as any)?.name || "Mumbai Hotel";
    const contactPhone = (b.hotelId as any)?.contactPhone || "";

    if (!hotelAggregates[hotelIdStr]) {
      hotelAggregates[hotelIdStr] = {
        hotelName,
        contactPhone,
        bookingCount: 0,
        totalVolume: 0,
        commissionEarned: 0,
        pendingCommission: 0,
        receivedCommission: 0,
      };
    }

    const volume = b.totalAmount || 0;
    const comm = b.commissionAmount || 0;

    hotelAggregates[hotelIdStr].bookingCount += 1;
    hotelAggregates[hotelIdStr].totalVolume += volume;
    hotelAggregates[hotelIdStr].commissionEarned += comm;

    if (b.commissionStatus === "received") {
      hotelAggregates[hotelIdStr].receivedCommission += comm;
      grandReceivedCommission += comm;
    } else {
      hotelAggregates[hotelIdStr].pendingCommission += comm;
      grandPendingCommission += comm;
    }

    grandTotalVolume += volume;
    grandTotalCommission += comm;
  }

  const hotelList = Object.values(hotelAggregates);

  return (
    <div className="flex-1 flex flex-col">
      <AdminHeader
        title="Commission & Financial Reports"
        subtitle="Track fulfilled revenue volume, commission earnings from completed stays, and receivables per hotel"
      />

      <div className="p-3 sm:p-6 lg:p-8 space-y-6 sm:space-y-8 max-w-7xl">
        {/* Metric Cards */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
          <div className="luxury-glass bg-[#121828] border border-[#20293d] p-5 rounded-2xl">
            <span className="text-xs uppercase font-bold text-neutral-400 tracking-wider">
              Fulfilled Stays Volume
            </span>
            <div className="text-2xl font-serif font-bold text-white mt-2">
              {formatINR(grandTotalVolume)}
            </div>
            <p className="text-[11px] text-neutral-500 mt-1">From completed customer check-ins ({bookings.length})</p>
          </div>

          <div className="luxury-glass bg-[#121828] border border-amber-500/30 p-5 rounded-2xl">
            <span className="text-xs uppercase font-bold text-amber-400 tracking-wider">
              Earned Commission
            </span>
            <div className="text-2xl font-serif font-bold text-amber-400 mt-2">
              {formatINR(grandTotalCommission)}
            </div>
            <p className="text-[11px] text-neutral-500 mt-1">Realized on completed check-ins</p>
          </div>

          <div className="luxury-glass bg-[#121828] border border-[#20293d] p-5 rounded-2xl">
            <span className="text-xs uppercase font-bold text-amber-300 tracking-wider">
              Pending from Hotels
            </span>
            <div className="text-2xl font-serif font-bold text-amber-300 mt-2">
              {formatINR(grandPendingCommission)}
            </div>
            <p className="text-[11px] text-neutral-500 mt-1">To be invoiced or collected</p>
          </div>

          <div className="luxury-glass bg-[#121828] border border-[#20293d] p-5 rounded-2xl">
            <span className="text-xs uppercase font-bold text-emerald-400 tracking-wider">
              Received in Bank
            </span>
            <div className="text-2xl font-serif font-bold text-emerald-400 mt-2">
              {formatINR(grandReceivedCommission)}
            </div>
            <p className="text-[11px] text-neutral-500 mt-1">Collected and verified</p>
          </div>
        </div>

        {/* Hotel Breakdown Table */}
        <div className="luxury-glass bg-[#111726] border border-[#232d44] rounded-2xl overflow-hidden shadow-2xl">
          <div className="p-5 border-b border-[#20293d] flex items-center justify-between">
            <div>
              <h3 className="font-serif font-bold text-white text-base">
                Commission Breakdown by Mumbai Hotel Property
              </h3>
              <p className="text-xs text-neutral-400 mt-0.5">
                Amounts payable to the business upon guest checkout
              </p>
            </div>
          </div>

          <div className="overflow-x-auto">
            <table className="w-full min-w-[700px] text-left text-xs">
              <thead>
                <tr className="border-b border-[#20293d] bg-[#0c111e] text-neutral-400 uppercase tracking-wider text-[10px]">
                  <th className="py-3 px-4 font-semibold">Hotel Property</th>
                  <th className="py-3 px-4 font-semibold">Contact Phone</th>
                  <th className="py-3 px-4 font-semibold">Completed Stays</th>
                  <th className="py-3 px-4 font-semibold">Total Guest Pay</th>
                  <th className="py-3 px-4 font-semibold">Commission (20%)</th>
                  <th className="py-3 px-4 font-semibold">Pending Collection</th>
                  <th className="py-3 px-4 font-semibold text-right">Received</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#1b2438]">
                {hotelList.map((h, i) => (
                  <tr key={i} className="hover:bg-[#151c2e] transition-colors">
                    <td className="py-4 px-4 font-semibold text-white">
                      {h.hotelName}
                    </td>
                    <td className="py-4 px-4 font-mono text-neutral-300">
                      {h.contactPhone || "—"}
                    </td>
                    <td className="py-4 px-4 font-medium text-neutral-200">
                      {h.bookingCount} bookings
                    </td>
                    <td className="py-4 px-4 font-semibold text-neutral-200">
                      {formatINR(h.totalVolume)}
                    </td>
                    <td className="py-4 px-4 font-bold text-amber-400">
                      {formatINR(h.commissionEarned)}
                    </td>
                    <td className="py-4 px-4">
                      {h.pendingCommission > 0 ? (
                        <span className="text-amber-300 font-bold">
                          {formatINR(h.pendingCommission)}
                        </span>
                      ) : (
                        <span className="text-neutral-500">₹0</span>
                      )}
                    </td>
                    <td className="py-4 px-4 text-right font-bold text-emerald-400">
                      {formatINR(h.receivedCommission)}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      </div>
    </div>
  );
}
