import AdminHeader from "@/components/admin/AdminHeader";
import AdminSeedControl from "@/components/admin/AdminSeedControl";
import connectDB from "@/lib/mongodb";
import User from "@/models/User";
import Area from "@/models/Area";
import Hotel from "@/models/Hotel";
import Room from "@/models/Room";
import Booking from "@/models/Booking";
import { Settings, Phone, MessageCircle, Mail, Percent, Shield } from "lucide-react";

export const dynamic = "force-dynamic";

export default async function AdminSettingsPage() {
  const hotline = process.env.NEXT_PUBLIC_HOTLINE_PHONE || "+91 98200 12345";
  const whatsapp = process.env.NEXT_PUBLIC_WHATSAPP_PHONE || "+919820012345";
  const adminEmail = process.env.ADMIN_NOTIFICATION_EMAIL || "admin@mumbaihotels.com";

  let stats = { users: 0, areas: 0, hotels: 0, rooms: 0, bookings: 0 };
  try {
    await connectDB();
    const [users, areas, hotels, rooms, bookings] = await Promise.all([
      User.countDocuments({}),
      Area.countDocuments({}),
      Hotel.countDocuments({}),
      Room.countDocuments({}),
      Booking.countDocuments({}),
    ]);
    stats = { users, areas, hotels, rooms, bookings };
  } catch {
    // Graceful fallback
  }

  return (
    <div className="flex-1 flex flex-col">
      <AdminHeader
        title="Platform & Concierge Settings"
        subtitle="Manage default commission percentages, helpline hotlines, and database sync"
      />

      <div className="p-3 sm:p-6 lg:p-8 space-y-6 max-w-4xl">
        <AdminSeedControl initialStats={stats} />
        <div className="luxury-glass bg-[#111726] border border-[#232d44] p-4 sm:p-6 rounded-2xl space-y-6">
          <div className="space-y-1">
            <h3 className="text-base font-serif font-bold text-white flex items-center gap-2">
              <Settings className="w-4 h-4 text-amber-400" />
              General Concierge Hotlines
            </h3>
            <p className="text-xs text-neutral-400">
              These numbers are prominently displayed across the website for customer call-to-book and WhatsApp interactions.
            </p>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-semibold text-neutral-300 mb-1">
                Concierge Phone Hotline
              </label>
              <div className="flex items-center gap-2 bg-[#0a0e19] border border-[#242f47] rounded-xl px-3.5 py-2.5">
                <Phone className="w-4 h-4 text-amber-400" />
                <span className="text-xs font-mono text-white">{hotline}</span>
              </div>
            </div>

            <div>
              <label className="block text-xs font-semibold text-neutral-300 mb-1">
                WhatsApp Concierge Number
              </label>
              <div className="flex items-center gap-2 bg-[#0a0e19] border border-[#242f47] rounded-xl px-3.5 py-2.5">
                <MessageCircle className="w-4 h-4 text-emerald-400" />
                <span className="text-xs font-mono text-white">{whatsapp}</span>
              </div>
            </div>

            <div>
              <label className="block text-xs font-semibold text-neutral-300 mb-1">
                Admin Notification Alert Email
              </label>
              <div className="flex items-center gap-2 bg-[#0a0e19] border border-[#242f47] rounded-xl px-3.5 py-2.5">
                <Mail className="w-4 h-4 text-amber-400" />
                <span className="text-xs font-mono text-white">{adminEmail}</span>
              </div>
            </div>

            <div>
              <label className="block text-xs font-semibold text-neutral-300 mb-1">
                Default Hotel Commission Rate
              </label>
              <div className="flex items-center gap-2 bg-[#0a0e19] border border-[#242f47] rounded-xl px-3.5 py-2.5">
                <Percent className="w-4 h-4 text-amber-400" />
                <span className="text-xs font-bold text-amber-300">20% per completed stay</span>
              </div>
            </div>
          </div>
        </div>

        {/* Operating Model Note */}
        <div className="luxury-glass bg-[#0d1220] border border-amber-500/20 p-5 rounded-2xl space-y-2">
          <div className="flex items-center gap-2 text-amber-400 text-xs font-bold">
            <Shield className="w-4 h-4" />
            <span>Operating Architecture: Manual Confirmation Model</span>
          </div>
          <p className="text-xs text-neutral-400 leading-relaxed">
            The system operates with role-based segregation: guests send booking requests without requiring an upfront credit card, and only the super administrator confirms reservations manually by calling the hotel manager. Commission is calculated at 20% by default, adjustable per hotel.
          </p>
        </div>
      </div>
    </div>
  );
}
