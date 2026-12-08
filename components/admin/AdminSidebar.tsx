"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { signOut } from "next-auth/react";
import {
  LayoutDashboard,
  Building2,
  BedDouble,
  MapPin,
  CalendarCheck,
  Percent,
  MessageSquare,
  Settings,
  ExternalLink,
  LogOut,
  ShieldCheck,
  ChevronRight,
  FileCheck,
  UserPlus,
  Users,
  X,
} from "lucide-react";
import { cn } from "@/lib/utils";
import { useAdminNav } from "./AdminNavContext";

interface AdminSidebarProps {
  pendingCount?: number;
}

export function AdminSidebar({ pendingCount = 0 }: AdminSidebarProps) {
  const pathname = usePathname();
  const { sidebarOpen, setSidebarOpen } = useAdminNav();

  const navItems = [
    {
      name: "Dashboard",
      href: "/admin",
      icon: LayoutDashboard,
      exact: true,
    },
    {
      name: "Hotels",
      href: "/admin/hotels",
      icon: Building2,
    },
    {
      name: "Hotel Verifications",
      href: "/admin/verifications",
      icon: FileCheck,
    },
    {
      name: "Partner Applications",
      href: "/admin/partners",
      icon: UserPlus,
    },
    {
      name: "Admin Accounts",
      href: "/admin/admins",
      icon: Users,
    },
    {
      name: "Rooms & Pricing",
      href: "/admin/rooms",
      icon: BedDouble,
    },
    {
      name: "Mumbai Areas (SEO)",
      href: "/admin/areas",
      icon: MapPin,
    },
    {
      name: "Bookings & Calls",
      href: "/admin/bookings",
      icon: CalendarCheck,
      badge: pendingCount > 0 ? pendingCount : undefined,
    },
    {
      name: "Commissions",
      href: "/admin/commissions",
      icon: Percent,
    },
    {
      name: "Guest Reviews",
      href: "/admin/reviews",
      icon: MessageSquare,
    },
    {
      name: "Portal Settings",
      href: "/admin/settings",
      icon: Settings,
    },
  ];

  const renderSidebarContent = (isMobile: boolean = false) => (
    <>
      {/* Brand Header */}
      <div className="p-4 sm:p-5 border-b border-[#1b2336] flex items-center justify-between">
        <Link
          href="/admin"
          onClick={() => isMobile && setSidebarOpen(false)}
          className="flex items-center gap-2.5"
        >
          <div className="w-9 h-9 rounded-lg gold-gradient-bg flex items-center justify-center shadow-md">
            <ShieldCheck className="w-5 h-5 text-neutral-950" />
          </div>
          <div>
            <span className="text-sm font-serif font-bold tracking-wider gold-gradient-text block">
              MUMBAI LUXE
            </span>
            <span className="text-[10px] text-amber-400 font-semibold uppercase tracking-widest block">
              Admin Console
            </span>
          </div>
        </Link>

        {isMobile && (
          <button
            type="button"
            onClick={() => setSidebarOpen(false)}
            className="p-1.5 rounded-lg text-neutral-400 hover:text-white hover:bg-[#131a2c] transition-colors"
            aria-label="Close menu"
          >
            <X className="w-5 h-5" />
          </button>
        )}
      </div>

      {/* Navigation Links */}
      <nav className="flex-1 p-3 space-y-1 overflow-y-auto">
        <div className="px-3 py-2 text-[10px] uppercase font-bold tracking-wider text-neutral-500">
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
                "flex items-center justify-between px-3 py-2.5 rounded-xl text-xs font-medium transition-all group",
                isActive
                  ? "bg-amber-500/15 text-amber-300 border border-amber-500/30 font-semibold"
                  : "text-neutral-400 hover:text-neutral-100 hover:bg-[#131a2c]"
              )}
            >
              <div className="flex items-center gap-3">
                <item.icon
                  className={cn(
                    "w-4 h-4 transition-colors shrink-0",
                    isActive
                      ? "text-amber-400"
                      : "text-neutral-500 group-hover:text-neutral-300"
                  )}
                />
                <span>{item.name}</span>
              </div>

              {item.badge !== undefined && (
                <span className="px-2 py-0.5 rounded-full text-[10px] font-bold bg-amber-500 text-neutral-950 animate-pulse">
                  {item.badge}
                </span>
              )}
            </Link>
          );
        })}
      </nav>

      {/* Bottom Utility Strip */}
      <div className="p-3 border-t border-[#1b2336] space-y-1">
        <Link
          href="/"
          target="_blank"
          className="flex items-center justify-between px-3 py-2 rounded-xl text-xs text-neutral-400 hover:text-amber-300 hover:bg-[#131a2c] transition-colors"
        >
          <div className="flex items-center gap-2.5">
            <ExternalLink className="w-4 h-4 text-neutral-500" />
            <span>View Live Website</span>
          </div>
          <ChevronRight className="w-3.5 h-3.5 text-neutral-600" />
        </Link>

        <button
          onClick={() => signOut({ callbackUrl: "/login" })}
          className="w-full flex items-center gap-2.5 px-3 py-2 rounded-xl text-xs text-neutral-400 hover:text-red-400 hover:bg-red-500/10 transition-colors cursor-pointer"
        >
          <LogOut className="w-4 h-4" />
          <span>Sign Out</span>
        </button>
      </div>
    </>
  );

  return (
    <>
      {/* 1. Permanent Desktop Sidebar */}
      <aside className="hidden lg:flex w-64 bg-[#090d16] border-r border-[#1e273d] flex-col shrink-0 min-h-screen text-neutral-300">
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
          <aside className="fixed inset-y-0 left-0 z-50 w-72 bg-[#090d16] border-r border-[#1e273d] flex flex-col shadow-2xl animate-in slide-in-from-left duration-200 text-neutral-300">
            {renderSidebarContent(true)}
          </aside>
        </div>
      )}
    </>
  );
}

export default AdminSidebar;
