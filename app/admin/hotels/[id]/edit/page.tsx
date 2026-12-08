import { notFound } from "next/navigation";
import connectDB from "@/lib/mongodb";
import Hotel from "@/models/Hotel";
import Area from "@/models/Area";
import AdminHeader from "@/components/admin/AdminHeader";
import HotelForm from "@/components/admin/HotelForm";

export default async function EditHotelPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;

  await connectDB();
  const [hotel, areas] = await Promise.all([
    Hotel.findById(id).lean(),
    Area.find({ isActive: true }).select("_id name subcity").sort({ name: 1 }).lean(),
  ]);

  if (!hotel) {
    notFound();
  }

  const formattedAreas = areas.map((a: any) => ({
    _id: a._id.toString(),
    name: a.name,
    subcity: a.subcity || "Western Suburbs",
  }));

  const serializedHotel = JSON.parse(JSON.stringify(hotel));

  return (
    <div className="flex-1 flex flex-col">
      <AdminHeader
        title={`Edit: ${hotel.name}`}
        subtitle={`Update photos, policies, amenities, and commission rates`}
        actionText="Manage Rooms"
        actionHref={`/admin/rooms?hotelId=${hotel._id}`}
      />
      <div className="p-3 sm:p-6 lg:p-8">
        <HotelForm initialData={serializedHotel} areas={formattedAreas} isEditing={true} />
      </div>
    </div>
  );
}
