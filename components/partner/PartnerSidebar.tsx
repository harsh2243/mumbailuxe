"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { signOut } from "next-auth/react";
import {
  LayoutDashboard,
  FileCheck,
  BedDouble,
  CalendarCheck,
  Percent,
  Building2,
  ExternalLink,
  LogOut,
  ShieldCheck,
  AlertCircle,
  Clock,
  X,
} from "lucide-react";
import { cn } from "@/lib/utils";
import { usePartnerNav } from "./PartnerNavContext";

interface PartnerSidebarProps {
  hotelName: string;
  verificationStatus: "pending_verification" | "verified" | "rejected";
  hotelSlug?: string;
}

export function PartnerSidebar({
  hotelName,
  verificationStatus,
  hotelSlug,
}: PartnerSidebarProps) {
  const pathname = usePathname();
  const { sidebarOpen, setSidebarOpen } = usePartnerNav();

  const isVerified = verificationStatus === "verified";

  const navItems = [
    {
      name: "Dashboard",
      href: "/hotel-partner/dashboard",
      icon: LayoutDashboard,
      exact: true,
    },
    {
      name: "Documents & Verification",
      href: "/hotel-partner/documents",
      icon: FileCheck,
      badge: !isVerified ? "Required" : "Verified",
      badgeColor: !isVerified ? "bg-amber-500 text-neutral-950 font-black animate-pulse" : "bg-emerald-500/20 text-emerald-300",
    },
    {
      name: "Rooms & Pricing",
      href: "/hotel-partner/rooms",
      icon: BedDouble,
    },
    {
      name: "Bookings & Guests",
      href: "/hotel-partner/bookings",
      icon: CalendarCheck,
      badge: !isVerified ? "Locked 🔒" : undefined,
      badgeColor: "bg-neutral-800 text-neutral-400 border border-neutral-700",
    },
    {
      name: "Commissions & Payouts",
      href: "/hotel-partner/earnings",
      icon: Percent,
      badge: !isVerified ? "Locked 🔒" : undefined,
      badgeColor: "bg-neutral-800 text-neutral-400 border border-neutral-700",
    },
    {
      name: "Hotel Profile",
      href: "/hotel-partner/hotel",
      icon: Building2,
    },
  ];

  const renderSidebarContent = (isMobile: boolean = false) => (
    <>
      {/* Brand Header */}
      <div className="p-4 sm:p-5 border-b border-[#152a4a] flex items-center justify-between">
        <Link
          href="/hotel-partner/dashboard"
          onClick={() => isMobile && setSidebarOpen(false)}
          className="flex items-center gap-2.5"
        >
          <div className="w-9 h-9 rounded-xl bg-[#17428B] flex items-center justify-center shadow-md">
            <Building2 className="w-5 h-5 text-white" />
          </div>
          <div>
            <span className="text-sm font-bold tracking-tight text-white block">
              MUMBAI LUXE
            </span>
            <span className="text-[10px] text-[#FBBF24] font-bold uppercase tracking-wider block">
              Hotel Partner Portal
            </span>
          </div>
        </Link>

        {isMobile && (
          <button
            type="button"
            onClick={() => setSidebarOpen(false)}
            className="p-1.5 rounded-lg text-slate-400 hover:text-white hover:bg-[#112240] transition-colors"
            aria-label="Close menu"
          >
            <X className="w-5 h-5" />
          </button>
        )}
      </div>

      {/* Property Identity Card */}
      <div className="p-3.5 mx-3 my-3 bg-[#112240] rounded-xl border border-[#1b345d] space-y-2">
        <div className="text-xs font-bold text-white truncate">{hotelName}</div>
        <div className="flex items-center gap-1.5">
          {verificationStatus === "verified" ? (
            <span className="inline-flex items-center gap-1 text-[10px] font-bold text-emerald-400 bg-emerald-950/60 border border-emerald-800/80 px-2 py-0.5 rounded-full">
              <ShieldCheck className="w-3 h-3 text-emerald-400 shrink-0" />
              Verified & Live
            </span>
          ) : verificationStatus === "rejected" ? (
            <span className="inline-flex items-center gap-1 text-[10px] font-bold text-rose-400 bg-rose-950/60 border border-rose-800/80 px-2 py-0.5 rounded-full">
              <AlertCircle className="w-3 h-3 text-rose-400 shrink-0" />
              Action Required
            </span>
          ) : (
            <span className="inline-flex items-center gap-1 text-[10px] font-bold text-amber-400 bg-amber-950/60 border border-amber-800/80 px-2 py-0.5 rounded-full">
              <Clock className="w-3 h-3 text-amber-400 animate-pulse shrink-0" />
              Under Verification
            </span>
          )}
        </div>
      </div>

      {/* Navigation Links */}
      <nav className="flex-1 p-3 space-y-1 overflow-y-auto">
        <div className="px-3 py-2 text-[10px] uppercase font-bold tracking-wider text-slate-500">
          Management
        </div>

        {navItems.map((item) => {
          const isActive = item.exact
            ? pathname === item.href
            : pathname.startsWith(item.href);

          return (
            <Link
              key={item.href}
              href={item.href}
              onClick={() => isMobile && setSidebarOpen(false)}
              className={cn(
                "flex items-center justify-between px-3 py-2.5 rounded-xl text-xs font-semibold transition-all group",
                isActive
                  ? "bg-[#17428B] text-white shadow-sm font-bold"
                  : "text-slate-400 hover:text-white hover:bg-[#112240]"
              )}
            >
              <div className="flex items-center gap-2.5">
                <item.icon
                  className={cn(
                    "w-4 h-4 transition-colors shrink-0",
                    isActive ? "text-white" : "text-slate-400 group-hover:text-white"
                  )}
                />
                <span>{item.name}</span>
              </div>
              {item.badge && (
                <span
                  className={cn(
                    "px-1.5 py-0.5 rounded-full text-[9px] font-bold",
                    item.badgeColor || "bg-amber-500 text-slate-950"
                  )}
                >
                  {item.badge}
                </span>
              )}
            </Link>
          );
        })}
      </nav>

      {/* Footer Quick Actions */}
      <div className="p-3 border-t border-[#152a4a] space-y-1">
        {hotelSlug && verificationStatus === "verified" && (
          <Link
            href={`/hotel/${hotelSlug}`}
            target="_blank"
            className="flex items-center gap-2 px-3 py-2 rounded-xl text-xs font-semibold text-slate-400 hover:text-white hover:bg-[#112240] transition-colors"
          >
            <ExternalLink className="w-3.5 h-3.5 text-blue-400 shrink-0" />
            <span>View Live on Site</span>
          </Link>
        )}

        <button
          onClick={() => signOut({ callbackUrl: "/login" })}
          className="w-full flex items-center gap-2 px-3 py-2 rounded-xl text-xs font-semibold text-slate-400 hover:text-rose-400 hover:bg-rose-950/20 transition-colors cursor-pointer"
        >
          <LogOut className="w-3.5 h-3.5 shrink-0" />
          <span>Sign Out</span>
        </button>
      </div>
    </>
  );

  return (
    <>
      {/* 1. Permanent Desktop Sidebar */}
      <aside className="hidden lg:flex w-64 bg-[#0A192F] border-r border-[#152a4a] flex-col shrink-0 min-h-screen text-slate-300">
        {renderSidebarContent(false)}
      </aside>

      {/* 2. Responsive Mobile / Tablet Drawer */}
      {sidebarOpen && (
        <div className="fixed inset-0 z-50 lg:hidden">
          {/* Backdrop overlay */}
          <div
            className="fixed inset-0 bg-black/75 backdrop-blur-sm animate-in fade-in duration-200"
            onClick={() => setSidebarOpen(false)}
          />

          {/* Drawer container */}
          <aside className="fixed inset-y-0 left-0 z-50 w-72 bg-[#0A192F] border-r border-[#152a4a] flex flex-col shadow-2xl animate-in slide-in-from-left duration-200 text-slate-300">
            {renderSidebarContent(true)}
          </aside>
        </div>
      )}
    </>
  );
}

export default PartnerSidebar;

