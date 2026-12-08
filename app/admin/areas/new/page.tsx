import AdminHeader from "@/components/admin/AdminHeader";
import AreaForm from "@/components/admin/AreaForm";

export default function NewAreaPage() {
  return (
    <div className="flex-1 flex flex-col">
      <AdminHeader
        title="Add New Mumbai SEO Area"
        subtitle="Create a new dedicated neighborhood landing page with SEO text and FAQ schema"
      />
      <div className="p-6 sm:p-8">
        <AreaForm isEditing={false} />
      </div>
    </div>
  );
}
