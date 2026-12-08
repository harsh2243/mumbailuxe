"use client";

import Link from "next/link";
import { ShieldCheck, Clock, AlertTriangle, ExternalLink, Menu } from "lucide-react";
import { usePartnerNav } from "./PartnerNavContext";

interface PartnerHeaderProps {
  title: string;
  subtitle: string;
  hotelName: string;
  verificationStatus: "pending_verification" | "verified" | "rejected";
  hotelSlug?: string;
}

export function PartnerHeader({
  title,
  subtitle,
  hotelName,
  verificationStatus,
  hotelSlug,
}: PartnerHeaderProps) {
  const { toggleSidebar } = usePartnerNav();

  return (
    <header className="bg-[#0D1B2A] border-b border-[#1b2b40] px-4 sm:px-8 py-3.5 sm:py-5">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 sm:gap-4">
        <div className="flex items-center gap-3">
          <button
            type="button"
            onClick={toggleSidebar}
            className="lg:hidden p-2 rounded-xl bg-[#142336] hover:bg-[#1b2b40] border border-[#223650] text-white transition-colors shrink-0 cursor-pointer"
            aria-label="Toggle navigation drawer"
          >
            <Menu className="w-5 h-5" />
          </button>
          <div>
            <div className="flex items-center gap-2">
              <h1 className="text-lg sm:text-2xl font-bold text-white tracking-tight">
                {title}
              </h1>
              {verificationStatus === "verified" ? (
                <span className="hidden sm:inline-flex items-center gap-1 text-[10px] font-bold text-emerald-400 bg-emerald-950/60 border border-emerald-800 px-2 py-0.5 rounded-full">
                  <ShieldCheck className="w-3 h-3" />
                  Verified & Live
                </span>
              ) : (
                <span className="hidden sm:inline-flex items-center gap-1 text-[10px] font-bold text-amber-400 bg-amber-950/60 border border-amber-800 px-2 py-0.5 rounded-full">
                  <Clock className="w-3 h-3 animate-pulse" />
                  Pending Verification
                </span>
              )}
            </div>
            <p className="text-[11px] sm:text-xs text-slate-400 mt-0.5">{subtitle}</p>
          </div>
        </div>

        <div className="flex items-center justify-between sm:justify-end gap-2.5 sm:gap-3">
          {verificationStatus === "verified" && hotelSlug && (
            <Link
              href={`/hotel/${hotelSlug}`}
              target="_blank"
              className="px-3 sm:px-3.5 py-1.5 rounded-xl bg-blue-900/40 border border-blue-500/40 text-blue-200 hover:bg-blue-900/60 transition-colors text-xs font-semibold flex items-center gap-1.5"
            >
              <ExternalLink className="w-3.5 h-3.5 text-blue-400 shrink-0" />
              <span>Customer View</span>
            </Link>
          )}

          <div className="px-3 sm:px-3.5 py-1.5 rounded-xl bg-[#142336] border border-[#223650] text-right">
            <span className="text-[9px] sm:text-[10px] uppercase font-bold text-slate-400 block tracking-wider">
              Managing Property
            </span>
            <span className="text-xs font-bold text-white truncate max-w-[140px] sm:max-w-[180px] block">
              {hotelName}
            </span>
          </div>
        </div>
      </div>
    </header>
  );
}

export default PartnerHeader;

