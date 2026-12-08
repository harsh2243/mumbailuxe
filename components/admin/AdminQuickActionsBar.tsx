"use client";

import { useState } from "react";
import Link from "next/link";
import {
  UserPlus,
  KeyRound,
  ShieldCheck,
  Building2,
  FileCheck,
  ArrowRight,
  Sparkles,
} from "lucide-react";
import CreateAdminModal from "./CreateAdminModal";
import CreateHotelierModal from "./CreateHotelierModal";

interface AdminQuickActionsBarProps {
  totalAdmins: number;
  pendingPartnerApps: number;
}

export function AdminQuickActionsBar({
  totalAdmins,
  pendingPartnerApps,
}: AdminQuickActionsBarProps) {
  const [adminModalOpen, setAdminModalOpen] = useState(false);
  const [hotelierModalOpen, setHotelierModalOpen] = useState(false);

  return (
    <>
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        {/* Card 1: Add Admin Profile */}
        <div className="bg-gradient-to-r from-[#11192e] to-[#0c1222] border-2 border-amber-500/40 rounded-2xl p-5 shadow-xl flex flex-col justify-between gap-4">
          <div className="flex items-start justify-between gap-3">
            <div className="flex items-center gap-3">
              <div className="w-11 h-11 rounded-xl bg-amber-500/20 text-amber-400 border border-amber-500/30 flex items-center justify-center shrink-0">
                <ShieldCheck className="w-6 h-6" />
              </div>
              <div>
                <span className="text-[10px] font-bold uppercase tracking-wider text-amber-400 block">
                  Admin Team ({totalAdmins} Active)
                </span>
                <h3 className="text-base font-bold text-white mt-0.5">
                  Create New Administrator Profile
                </h3>
                <p className="text-xs text-neutral-400 mt-1">
                  Add staff members with full rights to verify hotels, manage bookings & tariffs.
                </p>
              </div>
            </div>
          </div>

          <div className="pt-3 border-t border-[#1e273e] flex flex-col sm:flex-row sm:items-center justify-between gap-3">
            <Link
              href="/admin/admins"
              className="text-xs font-semibold text-neutral-400 hover:text-amber-300 flex items-center gap-1 transition-colors"
            >
              <span>View All Admins</span>
              <ArrowRight className="w-3.5 h-3.5" />
            </Link>

            <button
              type="button"
              onClick={() => setAdminModalOpen(true)}
              className="gold-gradient-bg text-neutral-950 px-4 py-2 rounded-xl text-xs font-bold flex items-center justify-center gap-1.5 hover:opacity-95 shadow-md cursor-pointer transition-transform hover:scale-[1.02] w-full sm:w-auto"
            >
              <UserPlus className="w-4 h-4 shrink-0" />
              <span>+ Create Admin Profile</span>
            </button>
          </div>
        </div>

        {/* Card 2: Create Partner Hotel Login & Password */}
        <div className="bg-gradient-to-r from-[#11192e] to-[#0c1222] border-2 border-amber-500/40 rounded-2xl p-5 shadow-xl flex flex-col justify-between gap-4">
          <div className="flex items-start justify-between gap-3">
            <div className="flex items-center gap-3">
              <div className="w-11 h-11 rounded-xl bg-amber-500/20 text-amber-400 border border-amber-500/30 flex items-center justify-center shrink-0">
                <KeyRound className="w-6 h-6" />
              </div>
              <div>
                <div className="flex items-center gap-2">
                  <span className="text-[10px] font-bold uppercase tracking-wider text-amber-400 block">
                    Hotel Partner Access
                  </span>
                  {pendingPartnerApps > 0 && (
                    <span className="bg-amber-500 text-neutral-950 px-2 py-0.2 rounded-full font-black text-[9px]">
                      {pendingPartnerApps} New
                    </span>
                  )}
                </div>
                <h3 className="text-base font-bold text-white mt-0.5">
                  Create Hotel Partner Login ID & Password
                </h3>
                <p className="text-xs text-neutral-400 mt-1">
                  Issue credentials to a new partner hotel or assign login access to any property.
                </p>
              </div>
            </div>
          </div>

          <div className="pt-3 border-t border-[#1e273e] flex flex-col sm:flex-row sm:items-center justify-between gap-3">
            <Link
              href="/admin/partners"
              className="text-xs font-semibold text-neutral-400 hover:text-amber-300 flex items-center gap-1 transition-colors"
            >
              <span>View Listing Leads</span>
              <ArrowRight className="w-3.5 h-3.5" />
            </Link>

            <button
              type="button"
              onClick={() => setHotelierModalOpen(true)}
              className="gold-gradient-bg text-neutral-950 px-4 py-2 rounded-xl text-xs font-bold flex items-center justify-center gap-1.5 hover:opacity-95 shadow-md cursor-pointer transition-transform hover:scale-[1.02] w-full sm:w-auto"
            >
              <KeyRound className="w-4 h-4 shrink-0" />
              <span>+ Create Hotelier Login</span>
            </button>
          </div>
        </div>
      </div>

      {/* Interactive Modals */}
      <CreateAdminModal
        isOpen={adminModalOpen}
        onClose={() => setAdminModalOpen(false)}
        onSuccess={() => {
          setAdminModalOpen(false);
          window.location.reload();
        }}
      />

      <CreateHotelierModal
        isOpen={hotelierModalOpen}
        onClose={() => setHotelierModalOpen(false)}
        onSuccess={() => {
          setHotelierModalOpen(false);
          window.location.reload();
        }}
      />
    </>
  );
}

export default AdminQuickActionsBar;

