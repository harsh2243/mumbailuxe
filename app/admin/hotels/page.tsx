import connectDB from "@/lib/mongodb";
import Hotel from "@/models/Hotel";
import Area from "@/models/Area";
import AdminHeader from "@/components/admin/AdminHeader";
import HotelsTableClient from "@/components/admin/HotelsTableClient";

export default async function AdminHotelsPage({
  searchParams,
}: {
  searchParams: Promise<{ search?: string; status?: string; areaId?: string }>;
}) {
  const { search, status, areaId } = await searchParams;

  await connectDB();

  const query: Record<string, unknown> = {};
  if (search) {
    query.$or = [
      { name: { $regex: search, $options: "i" } },
      { address: { $regex: search, $options: "i" } },
    ];
  }
  if (status && status !== "all") {
    query.status = status;
  }
  if (areaId) {
    query.areaId = areaId;
  }

  const [hotels, areas] = await Promise.all([
    Hotel.find(query)
      .populate("areaId", "name slug")
      .populate("ownerId", "name email phone")
      .sort({ createdAt: -1 })
      .lean(),
    Area.find({ isActive: true }).select("_id name slug").lean(),
  ]);

  const serializedHotels = JSON.parse(JSON.stringify(hotels));
  const serializedAreas = JSON.parse(JSON.stringify(areas));

  return (
    <div className="flex-1 flex flex-col">
      <AdminHeader
        title="Manage Mumbai Hotels"
        subtitle={`Total ${hotels.length} hotels listed across Mumbai hubs`}
        actionText="Add New Hotel"
        actionHref="/admin/hotels/new"
      />

      <HotelsTableClient
        initialHotels={serializedHotels}
        areas={serializedAreas}
        initialSearch={search || ""}
        initialStatus={status || "all"}
        initialAreaId={areaId || ""}
      />
    </div>
  );
}
