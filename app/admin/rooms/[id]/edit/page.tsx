import { notFound } from "next/navigation";
import connectDB from "@/lib/mongodb";
import Room from "@/models/Room";
import Hotel from "@/models/Hotel";
import AdminHeader from "@/components/admin/AdminHeader";
import RoomForm from "@/components/admin/RoomForm";

export default async function EditRoomPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;

  await connectDB();
  const [room, hotels] = await Promise.all([
    Room.findById(id).lean(),
    Hotel.find({}).select("_id name").sort({ name: 1 }).lean(),
  ]);

  if (!room) {
    notFound();
  }

  const formattedHotels = hotels.map((h: any) => ({
    _id: h._id.toString(),
    name: h.name,
  }));

  const serializedRoom = JSON.parse(JSON.stringify(room));

  return (
    <div className="flex-1 flex flex-col">
      <AdminHeader
        title={`Edit Room: ${room.name}`}
        subtitle="Update base price, meal plan inclusions, and occupancy"
      />
      <div className="p-3 sm:p-6 lg:p-8">
        <RoomForm
          initialData={serializedRoom}
          hotels={formattedHotels}
          isEditing={true}
        />
      </div>
    </div>
  );
}
