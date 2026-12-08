import connectDB from "@/lib/mongodb";
import Booking from "@/models/Booking";
import Hotel from "@/models/Hotel";
import Room from "@/models/Room";
import Area from "@/models/Area";
import PartnerApplication from "@/models/PartnerApplication";
import User from "@/models/User";
import AdminHeader from "@/components/admin/AdminHeader";
import AdminQuickActionsBar from "@/components/admin/AdminQuickActionsBar";
import Link from "next/link";
import { formatINR, formatDate } from "@/lib/utils";
import {
  Clock,
  CheckCircle,
  Building2,
  MapPin,
  TrendingUp,
  Percent,
  Phone,
  ArrowRight,
  AlertTriangle,
  Calendar,
  Sparkles,
  UserPlus,
  ShieldCheck,
  KeyRound,
  FileCheck,
} from "lucide-react";

export default async function AdminDashboardPage() {
  await connectDB();

  // Metrics aggregation
  const [
    totalHotels,
    totalRooms,
    totalAreas,
    pendingRequests,
    confirmedBookings,
    completedBookings,
    pendingPartnerApps,
    totalAdmins,
  ] = await Promise.all([
    Hotel.countDocuments({}),
    Room.countDocuments({}),
    Area.countDocuments({}),
    Booking.find({ status: "requested" })
      .populate("hotelId", "name slug contactPhone address")
      .populate("roomId", "name basePrice")
      .sort({ createdAt: -1 })
      .lean(),
    Booking.countDocuments({ status: "confirmed" }),
    Booking.find({ status: "completed" }).lean(),
    PartnerApplication.find({ status: { $in: ["pending", "contacted"] } })
      .sort({ createdAt: -1 })
      .limit(6)
      .lean(),
    User.countDocuments({ role: "admin" }),
  ]);

  // Financial aggregates
  const totalVolume = completedBookings.reduce((sum, b) => sum + (b.totalAmount || 0), 0);
  const totalCommission = completedBookings.reduce((sum, b) => sum + (b.commissionAmount || 0), 0);

  // Top hotels
  const topHotels = await Hotel.find({ status: "published" })
    .populate("areaId", "name")
    .sort({ avgRating: -1 })
    .limit(4)
    .lean();

  return (
    <div className="flex-1 flex flex-col">
      <AdminHeader
        title="Admin Control Center"
        subtitle="Manage Mumbai hotels, room inventory, SEO areas, and manual phone confirmations"
        actionText="Add New Hotel"
        actionHref="/admin/hotels/new"
      />

      <div className="p-6 sm:p-8 space-y-8 max-w-7xl">
        {/* Direct Action Hub: Create New Admin & Create Partner Hotel Login */}
        <AdminQuickActionsBar
          totalAdmins={totalAdmins}
          pendingPartnerApps={pendingPartnerApps.length}
        />

        {/* KPI Metric Cards */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
          {/* 1. Pending Confirmations */}
          <div className="luxury-glass bg-[#121828] border border-amber-500/30 p-5 rounded-2xl relative overflow-hidden">
            <div className="flex items-center justify-between">
              <span className="text-xs uppercase font-bold text-amber-400 tracking-wider">
                Action Required
              </span>
              <div className="p-2 rounded-lg bg-amber-500/10 text-amber-400">
                <Clock className="w-4 h-4 animate-pulse" />
              </div>
            </div>
            <div className="mt-3">
              <span className="text-3xl font-serif font-bold text-white">
                {pendingRequests.length}
              </span>
              <p className="text-xs text-neutral-400 mt-1">
                Pending Phone Confirmations
              </p>
            </div>
            {pendingRequests.length > 0 && (
              <div className="mt-3 pt-3 border-t border-[#1e273e] text-[11px] text-amber-300 font-semibold flex items-center gap-1">
                <AlertTriangle className="w-3.5 h-3.5 text-amber-400" />
                Hotel manager calls needed
              </div>
            )}
          </div>

          {/* 2. Confirmed Bookings */}
          <div className="luxury-glass bg-[#121828] border border-[#20293d] p-5 rounded-2xl">
            <div className="flex items-center justify-between">
              <span className="text-xs uppercase font-bold text-emerald-400 tracking-wider">
                Confirmed Stays
              </span>
              <div className="p-2 rounded-lg bg-emerald-500/10 text-emerald-400">
                <CheckCircle className="w-4 h-4" />
              </div>
            </div>
            <div className="mt-3">
              <span className="text-3xl font-serif font-bold text-white">
                {confirmedBookings}
              </span>
              <p className="text-xs text-neutral-400 mt-1">
                Successfully Confirmed by Admin
              </p>
            </div>
          </div>

          {/* 3. Estimated Commission */}
          <div className="luxury-glass bg-[#121828] border border-[#20293d] p-5 rounded-2xl">
            <div className="flex items-center justify-between">
              <span className="text-xs uppercase font-bold text-amber-400 tracking-wider">
                Earned Commission
              </span>
              <div className="p-2 rounded-lg bg-amber-500/10 text-amber-400">
                <Percent className="w-4 h-4" />
              </div>
            </div>
            <div className="mt-3">
              <span className="text-3xl font-serif font-bold text-amber-400">
                {formatINR(totalCommission)}
              </span>
              <p className="text-xs text-neutral-400 mt-1">
                From {completedBookings.length} completed stays ({formatINR(totalVolume)})
              </p>
            </div>
          </div>

          {/* 4. Active Catalog */}
          <div className="luxury-glass bg-[#121828] border border-[#20293d] p-5 rounded-2xl">
            <div className="flex items-center justify-between">
              <span className="text-xs uppercase font-bold text-neutral-400 tracking-wider">
                Mumbai Inventory
              </span>
              <div className="p-2 rounded-lg bg-neutral-800 text-neutral-300">
                <Building2 className="w-4 h-4" />
              </div>
            </div>
            <div className="mt-3">
              <span className="text-3xl font-serif font-bold text-white">
                {totalHotels}
              </span>
              <p className="text-xs text-neutral-400 mt-1">
                Hotels &bull; {totalRooms} Rooms &bull; {totalAreas} Areas
              </p>
            </div>
          </div>
        </div>

        {/* 1. URGENT: HOTEL LISTING APPLICATIONS (APPROVE & CREATE LOGIN ID/PASSWORD) */}
        <div className="luxury-glass bg-[#0d1322] border-2 border-amber-500/40 rounded-2xl p-6 space-y-4 shadow-xl">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-3 border-b border-[#1b2336]">
            <div>
              <div className="inline-flex items-center gap-1.5 text-xs uppercase font-bold text-amber-400 tracking-wider">
                <Building2 className="w-4 h-4" />
                <span>Partner Hotel Onboarding</span>
                <span className="bg-amber-500 text-neutral-950 px-2 py-0.2 rounded-full font-black text-[10px]">
                  {pendingPartnerApps.length} Pending
                </span>
              </div>
              <h2 className="text-lg font-serif font-bold text-white mt-1">
                Hotel Listing Applications — Approve & Create Hotelier Login ID / Password
              </h2>
              <p className="text-xs text-neutral-400 mt-0.5">
                Hotels that submitted the website footer form. Click &ldquo;Approve & Create Login&rdquo; to issue their email/password. They will then log in and upload legal papers for final verification.
              </p>
            </div>

            <div className="flex items-center gap-2">
              <Link
                href="/admin/partners"
                className="gold-gradient-bg text-neutral-950 px-4 py-2 rounded-xl text-xs font-bold flex items-center gap-1.5 hover:opacity-90 shadow-sm transition-all"
              >
                <span>View All Leads ({pendingPartnerApps.length})</span>
                <ArrowRight className="w-3.5 h-3.5" />
              </Link>
            </div>
          </div>

          {pendingPartnerApps.length === 0 ? (
            <div className="py-6 text-center bg-[#131a2c]/60 rounded-xl border border-[#1b2336] text-xs text-neutral-400">
              <Building2 className="w-8 h-8 text-neutral-600 mx-auto mb-2" />
              <p className="text-white font-semibold">No Pending Listing Applications</p>
              <p className="text-[11px] mt-0.5 text-neutral-500">
                When hoteliers apply via the &ldquo;List Your Hotel&rdquo; form in the footer, they appear here instantly.
              </p>
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-3.5">
              {pendingPartnerApps.map((app: any) => (
                <div
                  key={app._id.toString()}
                  className="bg-[#131a2c] border border-[#22304d] hover:border-amber-500/50 rounded-xl p-4 space-y-3 transition-all"
                >
                  <div className="flex items-start justify-between gap-2">
                    <div>
                      <h3 className="font-bold text-white text-sm">{app.hotelName}</h3>
                      <p className="text-[11px] text-amber-400 flex items-center gap-1 mt-0.5">
                        <MapPin className="w-3 h-3" />
                        <span>{app.area} &bull; {app.roomCount} Rooms</span>
                      </p>
                    </div>
                    <span className="text-[10px] font-bold uppercase tracking-wider px-2 py-0.5 rounded-full bg-amber-500/20 text-amber-300 border border-amber-500/40">
                      New Lead
                    </span>
                  </div>

                  <div className="grid grid-cols-2 gap-2 text-[11px] text-neutral-300 bg-[#0b101c] p-2.5 rounded-lg border border-[#18233a]">
                    <div>
                      <span className="text-neutral-500 block text-[10px]">Contact Person</span>
                      <span className="font-semibold">{app.ownerName}</span>
                    </div>
                    <div>
                      <span className="text-neutral-500 block text-[10px]">Phone / WhatsApp</span>
                      <a href={`tel:${app.phone}`} className="font-semibold text-amber-400 hover:underline">
                        {app.phone}
                      </a>
                    </div>
                    <div className="col-span-2">
                      <span className="text-neutral-500 block text-[10px]">Email</span>
                      <span className="font-mono text-neutral-300 truncate block">{app.email}</span>
                    </div>
                  </div>

                  {app.notes && (
                    <p className="text-[10px] text-neutral-400 italic line-clamp-1">
                      &ldquo;{app.notes}&rdquo;
                    </p>
                  )}

                  <div className="pt-2 border-t border-[#1e2b45] flex items-center justify-between">
                    <span className="text-[10px] text-neutral-500">
                      Applied: {formatDate(app.createdAt)}
                    </span>
                    <Link
                      href={`/admin/partners?appId=${app._id}`}
                      className="px-3.5 py-1.5 rounded-lg gold-gradient-bg text-neutral-950 text-xs font-bold flex items-center gap-1.5 hover:opacity-90 shadow-sm cursor-pointer"
                    >
                      <KeyRound className="w-3.5 h-3.5" />
                      <span>Approve & Create Login ID/Password &rarr;</span>
                    </Link>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>

        {/* 2. ADMIN PROFILES & TEAM MANAGEMENT BAR */}
        <div className="bg-[#0e1627] border border-[#213050] rounded-2xl p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-amber-500/20 text-amber-400 border border-amber-500/30 flex items-center justify-center shrink-0">
              <ShieldCheck className="w-5 h-5" />
            </div>
            <div>
              <div className="flex items-center gap-2">
                <h3 className="font-bold text-white text-sm">
                  Super Administrator Team ({totalAdmins} Profiles Active)
                </h3>
                <span className="text-[10px] font-bold px-2 py-0.5 rounded bg-emerald-500/20 text-emerald-300 border border-emerald-500/30">
                  Role-Protected
                </span>
              </div>
              <p className="text-xs text-neutral-400 mt-0.5">
                Admin profiles have full permissions to verify hotel legal papers, configure tariffs, and manage bookings.
              </p>
            </div>
          </div>

          <Link
            href="/admin/admins"
            className="px-4 py-2.5 rounded-xl bg-[#17233d] hover:bg-[#202f50] border border-[#2b3c63] text-amber-300 text-xs font-bold flex items-center gap-2 whitespace-nowrap self-start sm:self-auto cursor-pointer transition-colors shadow-md"
          >
            <UserPlus className="w-4 h-4 text-amber-400" />
            <span>+ Add New Admin Profile</span>
          </Link>
        </div>

        {/* Urgent Action Center: Pending Booking Requests */}
        <div className="luxury-glass bg-[#111726] border border-[#242f47] rounded-2xl p-6 space-y-4">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
            <div>
              <div className="inline-flex items-center gap-1.5 text-xs uppercase font-bold text-amber-400 tracking-wider">
                <Clock className="w-3.5 h-3.5" />
                Urgent Action Required
              </div>
              <h2 className="text-lg font-serif font-bold text-white mt-1">
                New Booking Requests Awaiting Manual Confirmation
              </h2>
            </div>
            <Link
              href="/admin/bookings"
              className="text-xs font-semibold text-amber-400 hover:text-amber-300 flex items-center gap-1"
            >
              <span>View All Bookings</span>
              <ArrowRight className="w-3.5 h-3.5" />
            </Link>
          </div>

          {pendingRequests.length === 0 ? (
            <div className="py-8 text-center bg-[#0d121f] rounded-xl border border-[#1b2336]">
              <CheckCircle className="w-8 h-8 text-emerald-400 mx-auto mb-2" />
              <p className="text-sm font-medium text-white">All Clear! No Pending Requests</p>
              <p className="text-xs text-neutral-500 mt-0.5">
                New user bookings will appear here immediately for phone verification.
              </p>
            </div>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full text-left text-xs">
                <thead>
                  <tr className="border-b border-[#20293d] text-neutral-400 uppercase tracking-wider text-[10px]">
                    <th className="pb-3 font-semibold">Code / Time</th>
                    <th className="pb-3 font-semibold">Guest Details</th>
                    <th className="pb-3 font-semibold">Target Hotel & Room</th>
                    <th className="pb-3 font-semibold">Stay Dates</th>
                    <th className="pb-3 font-semibold">Payable</th>
                    <th className="pb-3 font-semibold text-right">Concierge Action</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[#1b2336]">
                  {pendingRequests.map((req: any) => (
                    <tr key={req._id.toString()} className="hover:bg-[#141b2e] transition-colors">
                      <td className="py-3.5 pr-4 font-mono">
                        <span className="font-bold text-amber-400 block">
                          #{req.bookingCode}
                        </span>
                        <span className="text-[10px] text-neutral-500 block">
                          {formatDate(req.createdAt)}
                        </span>
                      </td>

                      <td className="py-3.5 pr-4">
                        <span className="font-semibold text-neutral-200 block">
                          {req.guest?.name}
                        </span>
                        <a
                          href={`tel:${req.guest?.phone?.replace(/\s+/g, "")}`}
                          className="text-[11px] text-amber-300 hover:underline flex items-center gap-1 mt-0.5"
                        >
                          <Phone className="w-3 h-3" />
                          {req.guest?.phone}
                        </a>
                      </td>

                      <td className="py-3.5 pr-4">
                        <span className="font-semibold text-white block">
                          {req.hotelId?.name || "Hotel"}
                        </span>
                        <span className="text-[11px] text-neutral-400 block">
                          {req.roomId?.name || "Standard Room"}
                        </span>
                        {req.hotelId?.contactPhone && (
                          <span className="text-[10px] text-emerald-400 flex items-center gap-1 mt-0.5 font-mono">
                            <Phone className="w-2.5 h-2.5" />
                            Manager: {req.hotelId.contactPhone}
                          </span>
                        )}
                      </td>

                      <td className="py-3.5 pr-4">
                        <span className="text-neutral-200 block font-medium">
                          {formatDate(req.checkIn)} &rarr; {formatDate(req.checkOut)}
                        </span>
                        <span className="text-[10px] text-neutral-500">
                          {req.nights} night(s) &bull; {req.rooms} room(s)
                        </span>
                      </td>

                      <td className="py-3.5 pr-4">
                        <span className="font-bold text-amber-400 block">
                          {formatINR(req.totalAmount)}
                        </span>
                        <span className="text-[10px] text-emerald-400">
                          Comm: {formatINR(req.commissionAmount)} ({req.commissionPercent}%)
                        </span>
                      </td>

                      <td className="py-3.5 text-right space-x-2">
                        <Link
                          href={`/admin/bookings?selected=${req._id}`}
                          className="gold-gradient-btn px-3 py-1.5 rounded-lg text-[11px] font-bold inline-flex items-center gap-1"
                        >
                          <span>Process & Confirm</span>
                          <ArrowRight className="w-3 h-3" />
                        </Link>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>

        {/* Quick Management Shortcuts */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
          {/* Quick link: Hotels */}
          <div className="luxury-card bg-[#111726] p-5 rounded-2xl border border-[#232d44] space-y-3">
            <div className="flex items-center justify-between">
              <Building2 className="w-6 h-6 text-amber-400" />
              <Link
                href="/admin/hotels/new"
                className="text-xs text-amber-400 hover:underline font-semibold"
              >
                + Add Hotel
              </Link>
            </div>
            <h3 className="font-semibold text-white text-base">Hotel Inventory</h3>
            <p className="text-xs text-neutral-400 leading-relaxed">
              Add new properties, edit room photos, adjust commission percentage, or hide unverified stays.
            </p>
            <Link
              href="/admin/hotels"
              className="inline-flex items-center gap-1 text-xs text-amber-300 font-semibold hover:gap-2 transition-all pt-2"
            >
              <span>Manage Hotels ({totalHotels})</span>
              <ArrowRight className="w-3.5 h-3.5" />
            </Link>
          </div>

          {/* Quick link: Rooms */}
          <div className="luxury-card bg-[#111726] p-5 rounded-2xl border border-[#232d44] space-y-3">
            <div className="flex items-center justify-between">
              <Calendar className="w-6 h-6 text-amber-400" />
              <Link
                href="/admin/rooms/new"
                className="text-xs text-amber-400 hover:underline font-semibold"
              >
                + Add Room
              </Link>
            </div>
            <h3 className="font-semibold text-white text-base">Rooms & Rates</h3>
            <p className="text-xs text-neutral-400 leading-relaxed">
              Update base prices in INR, adjust meal plans, set max occupancy, and configure seasonal pricing.
            </p>
            <Link
              href="/admin/rooms"
              className="inline-flex items-center gap-1 text-xs text-amber-300 font-semibold hover:gap-2 transition-all pt-2"
            >
              <span>Manage Rooms ({totalRooms})</span>
              <ArrowRight className="w-3.5 h-3.5" />
            </Link>
          </div>

          {/* Quick link: Mumbai SEO Areas */}
          <div className="luxury-card bg-[#111726] p-5 rounded-2xl border border-[#232d44] space-y-3">
            <div className="flex items-center justify-between">
              <MapPin className="w-6 h-6 text-amber-400" />
              <Link
                href="/admin/areas/new"
                className="text-xs text-amber-400 hover:underline font-semibold"
              >
                + Add Area
              </Link>
            </div>
            <h3 className="font-semibold text-white text-base">Mumbai SEO Hubs</h3>
            <p className="text-xs text-neutral-400 leading-relaxed">
              Create and optimize dedicated area landing pages with rich descriptions, landmarks, and Google FAQ schema.
            </p>
            <Link
              href="/admin/areas"
              className="inline-flex items-center gap-1 text-xs text-amber-300 font-semibold hover:gap-2 transition-all pt-2"
            >
              <span>Manage Areas ({totalAreas})</span>
              <ArrowRight className="w-3.5 h-3.5" />
            </Link>
          </div>
        </div>
      </div>
    </div>
  );
}
