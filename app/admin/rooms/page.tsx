import connectDB from "@/lib/mongodb";
import Room from "@/models/Room";
import Hotel from "@/models/Hotel";
import AdminHeader from "@/components/admin/AdminHeader";
import Link from "next/link";
import { formatINR } from "@/lib/utils";
import { BedDouble, Plus, Edit, Trash2, CheckCircle, XCircle, Users, Building2 } from "lucide-react";

export default async function AdminRoomsPage({
  searchParams,
}: {
  searchParams: Promise<{ hotelId?: string }>;
}) {
  const { hotelId } = await searchParams;

  await connectDB();

  const query: Record<string, unknown> = {};
  if (hotelId) {
    query.hotelId = hotelId;
  }

  const [rooms, hotels] = await Promise.all([
    Room.find(query).populate("hotelId", "name slug").sort({ createdAt: -1 }).lean(),
    Hotel.find({}).select("_id name").sort({ name: 1 }).lean(),
  ]);

  return (
    <div className="flex-1 flex flex-col">
      <AdminHeader
        title="Manage Hotel Rooms & Rates"
        subtitle={`Total ${rooms.length} room types configured in inventory`}
        actionText="Add New Room"
        actionHref={hotelId ? `/admin/rooms/new?hotelId=${hotelId}` : "/admin/rooms/new"}
      />

      <div className="p-3 sm:p-6 lg:p-8 space-y-6 max-w-7xl">
        {/* Filter bar */}
        <div className="luxury-glass bg-[#111726] border border-[#232d44] p-4 rounded-2xl flex flex-col sm:flex-row items-stretch sm:items-center justify-between gap-4">
          <form method="GET" className="flex flex-wrap items-center gap-3">
            <label className="text-xs font-semibold text-neutral-400">
              Filter by Hotel:
            </label>
            <select
              name="hotelId"
              defaultValue={hotelId || ""}
              className="bg-[#0b0f19] border border-[#242f47] rounded-xl px-3 py-2 text-xs text-neutral-200 focus:outline-none focus:border-amber-400 cursor-pointer"
            >
              <option value="">All Hotels</option>
              {hotels.map((h: any) => (
                <option key={h._id.toString()} value={h._id.toString()}>
                  {h.name}
                </option>
              ))}
            </select>
            <button
              type="submit"
              className="px-3.5 py-2 rounded-xl bg-[#1b253b] hover:bg-amber-500/20 text-neutral-200 hover:text-amber-300 text-xs font-semibold border border-neutral-700 transition-colors cursor-pointer"
            >
              Filter
            </button>
          </form>

          {hotelId && (
            <Link
              href="/admin/rooms"
              className="text-xs text-amber-400 hover:underline"
            >
              Clear Filter
            </Link>
          )}
        </div>

        {/* Rooms Table */}
        <div className="luxury-glass bg-[#111726] border border-[#232d44] rounded-2xl overflow-hidden shadow-2xl">
          <div className="overflow-x-auto">
            <table className="w-full min-w-[700px] text-left text-xs">
              <thead>
                <tr className="border-b border-[#20293d] bg-[#0c111e] text-neutral-400 uppercase tracking-wider text-[10px]">
                  <th className="py-3 px-4 font-semibold">Room Type / Name</th>
                  <th className="py-3 px-4 font-semibold">Hotel Property</th>
                  <th className="py-3 px-4 font-semibold">Capacity & Bed</th>
                  <th className="py-3 px-4 font-semibold">Base Price (INR)</th>
                  <th className="py-3 px-4 font-semibold">Meal Plans</th>
                  <th className="py-3 px-4 font-semibold">Status</th>
                  <th className="py-3 px-4 font-semibold text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#1b2438]">
                {rooms.map((r: any) => (
                  <tr key={r._id.toString()} className="hover:bg-[#151c2e] transition-colors">
                    <td className="py-4 px-4">
                      <span className="font-bold text-white text-sm block">
                        {r.name}
                      </span>
                      <span className="text-[11px] text-neutral-400 block line-clamp-1">
                        {r.sizeSqft} sq.ft &bull; {r.totalRooms} rooms total
                      </span>
                    </td>

                    <td className="py-4 px-4">
                      <span className="font-semibold text-neutral-200 flex items-center gap-1">
                        <Building2 className="w-3.5 h-3.5 text-amber-400" />
                        {r.hotelId?.name || "Unassigned"}
                      </span>
                    </td>

                    <td className="py-4 px-4">
                      <span className="font-medium text-neutral-300 block">
                        {r.bedType}
                      </span>
                      <span className="text-[11px] text-neutral-500 flex items-center gap-1 mt-0.5">
                        <Users className="w-3 h-3" />
                        Up to {r.maxGuests} guests
                      </span>
                    </td>

                    <td className="py-4 px-4">
                      <span className="font-bold text-amber-400 text-sm block">
                        {formatINR(r.basePrice)}
                      </span>
                      <span className="text-[10px] text-neutral-500 block">
                        +{r.taxesPercent}% GST
                      </span>
                    </td>

                    <td className="py-4 px-4">
                      <div className="flex flex-wrap gap-1 max-w-xs">
                        {r.mealPlans?.map((meal: string) => (
                          <span
                            key={meal}
                            className="text-[10px] bg-[#161f33] text-neutral-300 px-2 py-0.5 rounded border border-[#232f48]"
                          >
                            {meal}
                          </span>
                        ))}
                      </div>
                    </td>

                    <td className="py-4 px-4">
                      {r.isActive ? (
                        <span className="inline-flex items-center gap-1 text-[10px] font-bold text-emerald-400 bg-emerald-500/10 px-2.5 py-0.5 rounded-full border border-emerald-500/30">
                          <CheckCircle className="w-3 h-3" />
                          Active
                        </span>
                      ) : (
                        <span className="inline-flex items-center gap-1 text-[10px] font-bold text-neutral-400 bg-neutral-800 px-2.5 py-0.5 rounded-full border border-neutral-700">
                          <XCircle className="w-3 h-3" />
                          Inactive
                        </span>
                      )}
                    </td>

                    <td className="py-4 px-4 text-right space-x-1.5 whitespace-nowrap">
                      <Link
                        href={`/admin/rooms/${r._id}/edit`}
                        className="p-2 rounded-lg bg-amber-500/15 text-amber-300 hover:bg-amber-500/25 inline-block"
                        title="Edit room"
                      >
                        <Edit className="w-3.5 h-3.5" />
                      </Link>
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
