"use client";

import { useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { formatINR } from "@/lib/utils";
import {
  Building2,
  Plus,
  Search,
  Star,
  MapPin,
  Edit,
  ExternalLink,
  BedDouble,
  Percent,
  KeyRound,
  ShieldCheck,
  UserCheck,
  CheckCircle,
} from "lucide-react";
import CreateHotelierModal from "./CreateHotelierModal";

interface HotelsTableClientProps {
  initialHotels: any[];
  areas: any[];
  initialSearch?: string;
  initialStatus?: string;
  initialAreaId?: string;
}

export function HotelsTableClient({
  initialHotels,
  areas,
  initialSearch = "",
  initialStatus = "all",
  initialAreaId = "",
}: HotelsTableClientProps) {
  const [hotels, setHotels] = useState(initialHotels);
  const [hotelierModalOpen, setHotelierModalOpen] = useState(false);
  const [selectedHotelForLogin, setSelectedHotelForLogin] = useState<{
    id: string;
    name: string;
  } | null>(null);

  const openLoginModalForHotel = (hotelId?: string, hotelName?: string) => {
    if (hotelId && hotelName) {
      setSelectedHotelForLogin({ id: hotelId, name: hotelName });
    } else {
      setSelectedHotelForLogin(null);
    }
    setHotelierModalOpen(true);
  };

  const statusColors: Record<string, string> = {
    published: "bg-emerald-500/10 text-emerald-300 border-emerald-500/30",
    draft: "bg-amber-500/10 text-amber-300 border-amber-500/30",
    hidden: "bg-neutral-800 text-neutral-400 border-neutral-700",
  };

  return (
    <div className="p-3 sm:p-6 lg:p-8 space-y-4 sm:space-y-6 max-w-7xl">
      {/* Top Banner with Direct Actions */}
      <div className="bg-[#0e1627] border-2 border-amber-500/40 rounded-2xl p-4 sm:p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4 shadow-xl">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 sm:w-11 sm:h-11 rounded-xl bg-amber-500/20 text-amber-400 border border-amber-500/30 flex items-center justify-center shrink-0">
            <Building2 className="w-5 h-5 sm:w-6 sm:h-6" />
          </div>
          <div>
            <div className="flex items-center gap-2">
              <h2 className="text-sm sm:text-base font-bold text-white">
                Hotel Inventory & Partner Hotelier Logins
              </h2>
              <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-amber-500/20 text-amber-300 border border-amber-500/30">
                {hotels.length} Properties
              </span>
            </div>
            <p className="text-[11px] sm:text-xs text-neutral-400 mt-0.5">
              Every hotel can have authorized login credentials so hotel managers can log in, upload legal papers, and set room tariffs.
            </p>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-2 sm:gap-2.5">
          <button
            type="button"
            onClick={() => openLoginModalForHotel()}
            className="gold-gradient-bg text-neutral-950 px-3.5 sm:px-4 py-2 sm:py-2.5 rounded-xl text-xs font-bold flex items-center gap-2 hover:opacity-95 shadow-md cursor-pointer transition-transform hover:scale-[1.02]"
          >
            <KeyRound className="w-4 h-4 shrink-0" />
            <span>+ Create Hotel Partner Login</span>
          </button>

          <Link
            href="/admin/hotels/new"
            className="px-3.5 sm:px-4 py-2 sm:py-2.5 rounded-xl bg-[#17233d] hover:bg-[#202f50] border border-[#2b3c63] text-amber-300 text-xs font-bold flex items-center gap-1.5 transition-colors cursor-pointer"
          >
            <Plus className="w-4 h-4 text-amber-400 shrink-0" />
            <span>Add Hotel Property</span>
          </Link>
        </div>
      </div>

      {/* Filters bar */}
      <div className="luxury-glass bg-[#111726] border border-[#232d44] p-3.5 sm:p-4 rounded-2xl flex flex-col sm:flex-row items-center justify-between gap-3 sm:gap-4">
        <form method="GET" className="flex flex-wrap items-center gap-2.5 sm:gap-3 w-full sm:w-auto">
          <div className="relative flex-1 sm:w-72">
            <Search className="w-4 h-4 text-neutral-500 absolute left-3 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              name="search"
              defaultValue={initialSearch}
              placeholder="Search hotel name or address..."
              className="w-full bg-[#0b0f19] border border-[#232c42] rounded-xl pl-9 pr-3 py-2 text-xs text-neutral-100 placeholder:text-neutral-500 focus:outline-none focus:border-amber-400"
            />
          </div>

          <select
            name="status"
            defaultValue={initialStatus}
            className="bg-[#0b0f19] border border-[#232c42] rounded-xl px-3 py-2 text-xs text-neutral-200 focus:outline-none focus:border-amber-400"
          >
            <option value="all">All Statuses</option>
            <option value="published">Published</option>
            <option value="draft">Draft</option>
            <option value="hidden">Hidden</option>
          </select>

          <select
            name="areaId"
            defaultValue={initialAreaId}
            className="bg-[#0b0f19] border border-[#232c42] rounded-xl px-3 py-2 text-xs text-neutral-200 focus:outline-none focus:border-amber-400"
          >
            <option value="">All Mumbai Areas</option>
            {areas.map((a: any) => (
              <option key={a._id.toString()} value={a._id.toString()}>
                {a.name}
              </option>
            ))}
          </select>

          <button
            type="submit"
            className="px-4 py-2 rounded-xl bg-[#1b253b] hover:bg-amber-500/20 text-neutral-200 hover:text-amber-300 text-xs font-semibold border border-neutral-700 transition-colors cursor-pointer"
          >
            Apply Filter
          </button>
        </form>
      </div>

      {/* Hotels Table */}
      <div className="luxury-glass bg-[#111726] border border-[#232d44] rounded-2xl overflow-hidden shadow-2xl">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs min-w-[740px]">
            <thead>
              <tr className="border-b border-[#20293d] bg-[#0c111e] text-neutral-400 uppercase tracking-wider text-[10px]">
                <th className="py-3 px-4 font-semibold">Hotel Property</th>
                <th className="py-3 px-4 font-semibold">Area & Location</th>
                <th className="py-3 px-4 font-semibold">Hotelier Login Account</th>
                <th className="py-3 px-4 font-semibold">Starting Rate</th>
                <th className="py-3 px-4 font-semibold">Commission %</th>
                <th className="py-3 px-4 font-semibold">Status</th>
                <th className="py-3 px-4 font-semibold text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#1b2438]">
              {hotels.map((h: any) => {
                const cover =
                  h.photos?.[0]?.url ||
                  "https://images.unsplash.com/photo-1566073771259-6a8506099945?auto=format&fit=crop&w=400&q=80";

                const hasHotelier = !!h.ownerId;
                const hotelierEmail = h.ownerId?.email;

                return (
                  <tr key={h._id.toString()} className="hover:bg-[#151c2e] transition-colors">
                    <td className="py-4 px-4">
                      <div className="flex items-center gap-3">
                        <div className="relative w-14 h-12 rounded-lg overflow-hidden shrink-0 border border-neutral-700">
                          <Image
                            src={cover}
                            alt={h.name}
                            fill
                            className="object-cover"
                          />
                        </div>
                        <div>
                          <span className="font-bold text-white text-sm block">
                            {h.name}
                          </span>
                          <span className="text-[11px] font-mono text-neutral-400">
                            /hotel/{h.slug}
                          </span>
                        </div>
                      </div>
                    </td>

                    <td className="py-4 px-4">
                      <span className="inline-flex items-center gap-1 text-amber-400 font-semibold">
                        <MapPin className="w-3 h-3" />
                        {h.areaId?.name || "Mumbai"}
                      </span>
                      <span className="text-[11px] text-neutral-400 block line-clamp-1 max-w-xs mt-0.5">
                        {h.address}
                      </span>
                    </td>

                    {/* Hotelier Login Account Column */}
                    <td className="py-4 px-4">
                      {hasHotelier ? (
                        <div className="space-y-1">
                          <div className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg bg-emerald-950/60 border border-emerald-500/40 text-emerald-300 font-mono text-[11px]">
                            <UserCheck className="w-3 h-3 text-emerald-400 shrink-0" />
                            <span className="truncate max-w-[150px]">{hotelierEmail}</span>
                          </div>
                          <button
                            type="button"
                            onClick={() => openLoginModalForHotel(h._id, h.name)}
                            className="text-[10px] text-amber-400 hover:underline block cursor-pointer font-semibold"
                          >
                            Reset / Re-issue Password
                          </button>
                        </div>
                      ) : (
                        <button
                          type="button"
                          onClick={() => openLoginModalForHotel(h._id, h.name)}
                          className="px-2.5 py-1 rounded-lg bg-amber-500/15 hover:bg-amber-500/25 border border-amber-500/40 text-amber-300 text-[11px] font-bold flex items-center gap-1 transition-colors cursor-pointer"
                        >
                          <KeyRound className="w-3 h-3 text-amber-400" />
                          <span>+ Issue Login & Password</span>
                        </button>
                      )}
                    </td>

                    <td className="py-4 px-4">
                      <span className="font-bold text-neutral-100 text-sm block">
                        {formatINR(h.startingPrice || 0)}
                      </span>
                      <span className="text-[10px] text-neutral-500 block">per night</span>
                    </td>

                    <td className="py-4 px-4">
                      <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full bg-amber-500/10 text-amber-300 font-bold border border-amber-500/20 text-xs">
                        <Percent className="w-3 h-3" />
                        {h.commissionPercent || 20}%
                      </span>
                    </td>

                    <td className="py-4 px-4">
                      <span
                        className={`inline-block px-2.5 py-1 rounded-full text-[10px] font-bold uppercase tracking-wider border ${
                          statusColors[h.status] || "bg-neutral-800 text-neutral-300"
                        }`}
                      >
                        {h.status}
                      </span>
                    </td>

                    <td className="py-4 px-4 text-right space-x-1.5 whitespace-nowrap">
                      <Link
                        href={`/hotel/${h.slug}`}
                        target="_blank"
                        className="p-2 rounded-lg bg-[#182136] text-neutral-400 hover:text-white inline-block"
                        title="View on public site"
                      >
                        <ExternalLink className="w-3.5 h-3.5" />
                      </Link>
                      <Link
                        href={`/admin/hotels/${h._id}/edit`}
                        className="p-2 rounded-lg bg-amber-500/15 text-amber-300 hover:bg-amber-500/25 inline-block"
                        title="Edit hotel details"
                      >
                        <Edit className="w-3.5 h-3.5" />
                      </Link>
                      <Link
                        href={`/admin/rooms/new?hotelId=${h._id}`}
                        className="p-2 rounded-lg bg-emerald-500/15 text-emerald-300 hover:bg-emerald-500/25 inline-block"
                        title="Add room to this hotel"
                      >
                        <Plus className="w-3.5 h-3.5" />
                      </Link>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </div>

      {/* Modal */}
      <CreateHotelierModal
        isOpen={hotelierModalOpen}
        onClose={() => {
          setHotelierModalOpen(false);
          setSelectedHotelForLogin(null);
        }}
        preselectedHotelId={selectedHotelForLogin?.id}
        preselectedHotelName={selectedHotelForLogin?.name}
        onSuccess={() => {
          setHotelierModalOpen(false);
          window.location.reload();
        }}
      />
    </div>
  );
}

export default HotelsTableClient;

