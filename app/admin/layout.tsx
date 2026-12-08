import { requireAdmin } from "@/lib/auth-helpers";
import connectDB from "@/lib/mongodb";
import Booking from "@/models/Booking";
import AdminSidebar from "@/components/admin/AdminSidebar";
import { AdminNavProvider } from "@/components/admin/AdminNavContext";

export const metadata = {
  title: "Admin Portal | Mumbai Luxe Stays",
  robots: {
    index: false,
    follow: false,
  },
};

export default async function AdminLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const admin = await requireAdmin();

  let pendingCount = 0;
  try {
    await connectDB();
    pendingCount = await Booking.countDocuments({ status: "requested" });
  } catch {
    // Graceful fallback
  }

  return (
    <AdminNavProvider>
      <div className="min-h-screen bg-[#070b14] flex text-neutral-100 font-sans">
        <AdminSidebar pendingCount={pendingCount} />
        <div className="flex-1 flex flex-col min-w-0 bg-[#0a0e19]">
          {children}
        </div>
      </div>
    </AdminNavProvider>
  );
}
