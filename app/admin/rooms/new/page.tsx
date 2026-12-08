import connectDB from "@/lib/mongodb";
import Hotel from "@/models/Hotel";
import AdminHeader from "@/components/admin/AdminHeader";
import RoomForm from "@/components/admin/RoomForm";

export default async function NewRoomPage({
  searchParams,
}: {
  searchParams: Promise<{ hotelId?: string }>;
}) {
  const { hotelId } = await searchParams;

  await connectDB();
  const hotels = await Hotel.find({}).select("_id name").sort({ name: 1 }).lean();

  const formattedHotels = hotels.map((h: any) => ({
    _id: h._id.toString(),
    name: h.name,
  }));

  return (
    <div className="flex-1 flex flex-col">
      <AdminHeader
        title="Add New Room Type"
        subtitle="Configure bed configuration, capacity, base prices in INR, and meal inclusions"
      />
      <div className="p-3 sm:p-6 lg:p-8">
        <RoomForm
          hotels={formattedHotels}
          preselectedHotelId={hotelId}
          isEditing={false}
        />
      </div>
    </div>
  );
}
