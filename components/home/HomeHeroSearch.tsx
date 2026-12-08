"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import {
  MapPin,
  Calendar,
  Clock,
  Users,
  Search,
  CheckCircle,
  Sparkles,
  ChevronDown,
} from "lucide-react";
import CitySubcityPicker, { SelectedLocation } from "@/components/search/CitySubcityPicker";

interface AreaOption {
  name: string;
  slug: string;
}

interface HomeHeroSearchProps {
  areas: AreaOption[];
}

export function HomeHeroSearch({ areas }: HomeHeroSearchProps) {
  const router = useRouter();

  const [stayType, setStayType] = useState<"night" | "hourly">("night");
  const [selectedArea, setSelectedArea] = useState<string>("mumbai");
  const [selectedLocationDisplay, setSelectedLocationDisplay] = useState<string>("Mumbai (All Areas)");
  const [pickerOpen, setPickerOpen] = useState(false);

  const [checkIn, setCheckIn] = useState<string>(
    new Date().toISOString().split("T")[0]
  );
  const [checkOut, setCheckOut] = useState<string>(
    new Date(Date.now() + 86400000).toISOString().split("T")[0]
  );
  const [hours, setHours] = useState<number>(3);
  const [guests, setGuests] = useState<number>(2);

  const handleLocationSelect = (loc: SelectedLocation) => {
    setSelectedArea(loc.slug);
    setSelectedLocationDisplay(loc.displayText);
    setPickerOpen(false);
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();

    const params = new URLSearchParams();
    params.set("stayType", stayType);
    params.set("checkIn", checkIn);

    if (stayType === "night") {
      params.set("checkOut", checkOut);
    } else {
      params.set("hours", String(hours));
    }
    params.set("guests", String(guests));

    // Support FabHotels-style URL
    if (selectedArea === "mumbai") {
      router.push(`/hotels-in-mumbai?${params.toString()}`);
    } else {
      router.push(`/hotels-in-mumbai/${selectedArea}?${params.toString()}`);
    }
  };

  return (
    <div className="max-w-4xl mx-auto bg-white rounded-2xl sm:rounded-3xl p-3 sm:p-6 shadow-2xl border border-slate-100 text-slate-800">
      {/* Stay Type Tabs (Overnight vs Hourly Microstay) */}
      <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-2 mb-4 pb-3 border-b border-slate-100">
        <button
          type="button"
          onClick={() => setStayType("night")}
          className={`flex-1 flex items-center justify-center gap-1.5 px-3 sm:px-4 py-2.5 rounded-xl text-xs sm:text-sm font-bold transition-all cursor-pointer ${
            stayType === "night"
              ? "bg-[#17428B] text-white shadow-sm"
              : "bg-slate-100 text-slate-600 hover:bg-slate-200"
          }`}
        >
          <span>🌙 Full Day / Overnight</span>
        </button>

        <button
          type="button"
          onClick={() => setStayType("hourly")}
          className={`flex-1 flex items-center justify-center gap-1.5 px-3 sm:px-4 py-2.5 rounded-xl text-xs sm:text-sm font-bold transition-all cursor-pointer ${
            stayType === "hourly"
              ? "bg-[#17428B] text-white shadow-sm"
              : "bg-amber-50 text-amber-900 border border-amber-200 hover:bg-amber-100"
          }`}
        >
          <Clock className="w-3.5 h-3.5 text-amber-500 shrink-0" />
          <span>⏱️ Hourly Stay (3h–12h)</span>
          <span className="bg-[#FBBF24] text-slate-950 text-[9px] sm:text-[10px] px-1.5 py-0.5 rounded font-black uppercase">
            Save 60%
          </span>
        </button>
      </div>

      <form onSubmit={handleSubmit} className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
        {/* Destination Area / City & Subcity Picker Trigger */}
        <div
          onClick={() => setPickerOpen(true)}
          className="text-left bg-slate-50 hover:bg-slate-100/80 p-3 rounded-xl border border-slate-200 hover:border-[#17428B] transition-all cursor-pointer relative"
        >
          <div className="flex items-center justify-between">
            <label className="block text-[10px] uppercase font-bold tracking-wider text-slate-500 cursor-pointer">
              City &bull; Subcity &bull; Locality
            </label>
            <span className="text-[9px] bg-blue-100 text-[#17428B] font-bold px-1.5 py-0.5 rounded">
              Browse
            </span>
          </div>
          <div className="flex items-center justify-between gap-1.5 mt-0.5">
            <div className="flex items-center gap-2 min-w-0">
              <MapPin className="w-4 h-4 text-[#17428B] shrink-0" />
              <span className="text-xs sm:text-sm text-slate-900 font-bold truncate">
                {selectedLocationDisplay}
              </span>
            </div>
            <ChevronDown className="w-3.5 h-3.5 text-slate-400 shrink-0" />
          </div>
        </div>

        {/* Date / Check-In */}
        <div className="text-left bg-slate-50 p-3 rounded-xl border border-slate-200 focus-within:border-[#17428B] focus-within:bg-white transition-colors">
          <label className="block text-[11px] uppercase font-bold tracking-wider text-slate-500 mb-1">
            {stayType === "night" ? "Check-In Date" : "Booking Date"}
          </label>
          <div className="flex items-center gap-2">
            <Calendar className="w-4 h-4 text-[#17428B] shrink-0" />
            <input
              type="date"
              value={checkIn}
              onChange={(e) => setCheckIn(e.target.value)}
              className="w-full bg-transparent text-xs sm:text-sm text-slate-900 font-bold focus:outline-none"
            />
          </div>
        </div>

        {/* Second Column: Checkout Date OR Hourly Duration */}
        {stayType === "night" ? (
          <div className="text-left bg-slate-50 p-3 rounded-xl border border-slate-200 focus-within:border-[#17428B] focus-within:bg-white transition-colors">
            <label className="block text-[11px] uppercase font-bold tracking-wider text-slate-500 mb-1">
              Check-Out Date
            </label>
            <div className="flex items-center gap-2">
              <Calendar className="w-4 h-4 text-[#17428B] shrink-0" />
              <input
                type="date"
                value={checkOut}
                onChange={(e) => setCheckOut(e.target.value)}
                className="w-full bg-transparent text-xs sm:text-sm text-slate-900 font-bold focus:outline-none"
              />
            </div>
          </div>
        ) : (
          <div className="text-left bg-amber-50/70 p-3 rounded-xl border border-amber-200 focus-within:border-[#17428B] focus-within:bg-white transition-colors">
            <label className="block text-[11px] uppercase font-bold tracking-wider text-amber-900 mb-1">
              Stay Duration
            </label>
            <div className="flex items-center gap-2">
              <Clock className="w-4 h-4 text-amber-600 shrink-0" />
              <select
                value={hours}
                onChange={(e) => setHours(Number(e.target.value))}
                className="w-full bg-transparent text-xs sm:text-sm text-slate-900 font-bold focus:outline-none cursor-pointer"
              >
                <option value={3}>3 Hours (Short Rest)</option>
                <option value={4}>4 Hours (Standard Microstay)</option>
                <option value={5}>5 Hours (Extended Microstay)</option>
                <option value={6}>6 Hours (Half Day Transit)</option>
                <option value={12}>12 Hours (Day Use / Transit)</option>
              </select>
            </div>
          </div>
        )}

        {/* Submit Search Button */}
        <button
          type="submit"
          className="fab-btn-accent w-full h-full min-h-[52px] rounded-xl flex items-center justify-center gap-2 font-black text-xs uppercase tracking-wider cursor-pointer shadow-md hover:scale-[1.02] transition-transform"
        >
          <Search className="w-4 h-4 text-slate-950" />
          <span>{stayType === "hourly" ? "Find Hourly Hotels" : "Search Hotels"}</span>
        </button>
      </form>

      {/* Micro trust strip */}
      <div className="mt-4 pt-3 border-t border-slate-100 grid grid-cols-2 md:flex md:flex-wrap items-center justify-around gap-2 sm:gap-3 text-[11px] sm:text-xs text-slate-600 font-medium">
        <span className="flex items-center gap-1.5">
          <CheckCircle className="w-3.5 h-3.5 text-[#00A251] shrink-0" />
          <span>Pay at Hotel Check-In</span>
        </span>
        <span className="flex items-center gap-1.5">
          <CheckCircle className="w-3.5 h-3.5 text-[#00A251] shrink-0" />
          <span>100% Couple Friendly</span>
        </span>
        <span className="flex items-center gap-1.5">
          <CheckCircle className="w-3.5 h-3.5 text-[#00A251] shrink-0" />
          <span>Direct Phone Confirmation</span>
        </span>
        <span className="flex items-center gap-1.5">
          <CheckCircle className="w-3.5 h-3.5 text-[#00A251] shrink-0" />
          <span>Hourly Bookings (3h–12h)</span>
        </span>
      </div>

      {/* City & Subcity Hierarchical Picker Modal */}
      {pickerOpen && (
        <div
          onClick={() => setPickerOpen(false)}
          className="fixed inset-0 z-50 bg-black/60 backdrop-blur-sm flex items-center justify-center p-3 sm:p-4 animate-in fade-in duration-150"
        >
          <div onClick={(e) => e.stopPropagation()} className="w-full max-w-2xl flex justify-center">
            <CitySubcityPicker
              value={selectedArea}
              onSelect={handleLocationSelect}
              onClose={() => setPickerOpen(false)}
            />
          </div>
        </div>
      )}
    </div>
  );
}

export default HomeHeroSearch;

