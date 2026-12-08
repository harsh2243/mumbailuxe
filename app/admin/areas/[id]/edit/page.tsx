import { notFound } from "next/navigation";
import connectDB from "@/lib/mongodb";
import Area from "@/models/Area";
import AdminHeader from "@/components/admin/AdminHeader";
import AreaForm from "@/components/admin/AreaForm";

export default async function EditAreaPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;

  await connectDB();
  const area = await Area.findById(id).lean();

  if (!area) {
    notFound();
  }

  const serializedArea = JSON.parse(JSON.stringify(area));

  return (
    <div className="flex-1 flex flex-col">
      <AdminHeader
        title={`Edit Area: ${area.name}`}
        subtitle={`Tune SEO copy, FAQs, and Google metadata for /hotels-in-${area.slug}`}
        actionText="View Live Page"
        actionHref={`/hotels-in-${area.slug}`}
      />
      <div className="p-6 sm:p-8">
        <AreaForm initialData={serializedArea} isEditing={true} />
      </div>
    </div>
  );
}
