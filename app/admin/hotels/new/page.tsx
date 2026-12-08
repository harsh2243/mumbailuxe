import connectDB from "@/lib/mongodb";
import Area from "@/models/Area";
import AdminHeader from "@/components/admin/AdminHeader";
import HotelForm from "@/components/admin/HotelForm";

export default async function NewHotelPage() {
  await connectDB();
  const areas = await Area.find({ isActive: true }).select("_id name subcity").sort({ name: 1 }).lean();

  const formattedAreas = areas.map((a: any) => ({
    _id: a._id.toString(),
    name: a.name,
    subcity: a.subcity || "Western Suburbs",
  }));

  return (
    <div className="flex-1 flex flex-col">
      <AdminHeader
        title="Add New Mumbai Hotel"
        subtitle="List a new verified luxury property with photos, pricing, and SEO details"
      />
      <div className="p-3 sm:p-6 lg:p-8">
        <HotelForm areas={formattedAreas} isEditing={false} />
      </div>
    </div>
  );
}
