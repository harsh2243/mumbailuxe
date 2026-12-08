"use client";

import { useState } from "react";
import Link from "next/link";
import { User, Phone, Plus, Bell, UserPlus, Building2, KeyRound, Menu } from "lucide-react";
import CreateAdminModal from "./CreateAdminModal";
import CreateHotelierModal from "./CreateHotelierModal";
import { useAdminNav } from "./AdminNavContext";

interface AdminHeaderProps {
  title: string;
  subtitle?: string;
  actionText?: string;
  actionHref?: string;
  adminName?: string;
  adminEmail?: string;
}

export function AdminHeader({
  title,
  subtitle,
  actionText,
  actionHref,
  adminName = "Concierge Admin",
  adminEmail = "admin@mumbaihotels.com",
}: AdminHeaderProps) {
  const hotline = process.env.NEXT_PUBLIC_HOTLINE_PHONE || "+91 98200 12345";
  const [adminModalOpen, setAdminModalOpen] = useState(false);
  const [hotelierModalOpen, setHotelierModalOpen] = useState(false);
  const { toggleSidebar } = useAdminNav();

  return (
    <>
      <header className="bg-[#0b0f19] border-b border-[#1d263b] px-4 sm:px-6 py-3.5 sm:py-4 flex flex-col md:flex-row md:items-center justify-between gap-3 sm:gap-4">
        <div className="flex items-center gap-3">
          <button
            type="button"
            onClick={toggleSidebar}
            className="lg:hidden p-2 rounded-xl bg-[#17233d] hover:bg-[#202f50] border border-[#2b3c63] text-amber-300 transition-colors shrink-0 cursor-pointer"
            aria-label="Toggle navigation drawer"
          >
            <Menu className="w-5 h-5" />
          </button>
          <div>
            <h1 className="text-lg sm:text-2xl font-serif font-bold text-white tracking-wide">
              {title}
            </h1>
            {subtitle && <p className="text-[11px] sm:text-xs text-neutral-400 mt-0.5">{subtitle}</p>}
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-2 sm:gap-3">
          {/* Hotline pill for immediate hotel manager calls */}
          <div className="hidden xl:flex items-center gap-2 px-3 py-1.5 rounded-full bg-[#131b2e] border border-[#24314d] text-xs text-neutral-300">
            <Phone className="w-3.5 h-3.5 text-amber-400" />
            <span className="font-semibold text-amber-300">{hotline}</span>
          </div>

          {/* Action Buttons: Both Key Features Directly Accessible Everywhere */}
          <div className="flex flex-wrap items-center gap-2">
            {/* 1. Direct Button: Create New Admin */}
            <button
              type="button"
              onClick={() => setAdminModalOpen(true)}
              className="px-3 py-2 rounded-xl bg-[#17233d] hover:bg-[#202f50] border border-[#2b3c63] text-amber-300 text-xs font-bold flex items-center gap-1.5 transition-colors cursor-pointer shadow-sm"
              title="Add a new administrator profile with email & password"
            >
              <UserPlus className="w-3.5 h-3.5 text-amber-400 shrink-0" />
              <span>+ Add Admin Profile</span>
            </button>

            {/* 2. Direct Button: Create Hotel Partner Login & Password */}
            <button
              type="button"
              onClick={() => setHotelierModalOpen(true)}
              className="px-3 py-2 rounded-xl bg-amber-500/15 hover:bg-amber-500/25 border border-amber-500/40 text-amber-300 text-xs font-bold flex items-center gap-1.5 transition-colors cursor-pointer shadow-sm"
              title="Issue login ID and password to a hotel partner"
            >
              <KeyRound className="w-3.5 h-3.5 text-amber-400 shrink-0" />
              <span>+ Hotel Partner Login</span>
            </button>

            {/* 3. Optional Extra Page Action (e.g. Add Hotel) */}
            {actionText && actionHref && (
              <Link
                href={actionHref}
                className="gold-gradient-btn px-3 py-2 rounded-xl text-xs font-bold uppercase tracking-wider flex items-center gap-1.5 shadow-md shadow-amber-500/10 cursor-pointer"
              >
                <Plus className="w-4 h-4 shrink-0" />
                <span>{actionText}</span>
              </Link>
            )}
          </div>

          {/* Admin profile chip */}
          <div className="flex items-center gap-2 sm:gap-2.5 pl-2 sm:pl-3 border-l border-[#20293d] ml-auto sm:ml-0">
            <div className="w-7 h-7 sm:w-8 sm:h-8 rounded-full bg-amber-500/20 border border-amber-500/30 flex items-center justify-center text-amber-300 font-bold text-xs shrink-0">
              {adminName.charAt(0)}
            </div>
            <div className="hidden sm:block text-left text-xs">
              <span className="block font-semibold text-neutral-200">{adminName}</span>
              <span className="block text-[10px] text-amber-400 font-mono">Super Admin</span>
            </div>
          </div>
        </div>
      </header>

      {/* Render Direct Modals */}
      <CreateAdminModal
        isOpen={adminModalOpen}
        onClose={() => setAdminModalOpen(false)}
        onSuccess={() => setAdminModalOpen(false)}
      />

      <CreateHotelierModal
        isOpen={hotelierModalOpen}
        onClose={() => setHotelierModalOpen(false)}
        onSuccess={() => setHotelierModalOpen(false)}
      />
    </>
  );
}

export default AdminHeader;
