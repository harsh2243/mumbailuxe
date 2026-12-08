"use client";

import { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { MapPin, Sparkles, Navigation } from "lucide-react";
import { SUBCITIES } from "@/lib/mumbaiLocations";
import CitySubcityPicker, { SelectedLocation } from "@/components/search/CitySubcityPicker";

interface SubcityPillsBarProps {
  currentSubcitySlug?: string;
  currentLocalitySlug?: string;
  localityName?: string;
}

export function SubcityPillsBar({
  currentSubcitySlug,
  currentLocalitySlug,
  localityName,
}: SubcityPillsBarProps) {
  const router = useRouter();
  const [pickerOpen, setPickerOpen] = useState(false);

  const handleSelectLocation = (loc: SelectedLocation) => {
    setPickerOpen(false);
    if (loc.type === "city") {
      router.push("/hotels-in-mumbai");
    } else {
      router.push(`/hotels-in-mumbai/${loc.slug}`);
    }
  };

  return (
    <>
      <div className="bg-white border-b border-slate-200 px-3 sm:px-8 py-2 shadow-xs sticky top-[76px] sm:top-[88px] z-20">
        <div className="max-w-7xl mx-auto flex items-center justify-between gap-3">
          {/* Subcity / Zone Pills */}
          <div className="flex items-center gap-1.5 overflow-x-auto no-scrollbar py-0.5 min-w-0">
            <span className="text-[10px] uppercase font-bold text-slate-400 shrink-0 mr-1 hidden sm:inline">
              Subcities:
            </span>

            {/* All Mumbai Pill */}
            <Link
              href="/hotels-in-mumbai"
              className={`px-3 py-1.5 rounded-full text-xs font-bold shrink-0 transition-colors flex items-center gap-1 ${
                !currentSubcitySlug || currentSubcitySlug === "all-mumbai" || currentSubcitySlug === "mumbai"
                  ? "bg-[#17428B] text-white shadow-sm"
                  : "bg-slate-100 hover:bg-slate-200 text-slate-700"
              }`}
            >
              <Sparkles className="w-3 h-3 text-amber-300" />
              <span>All Mumbai</span>
            </Link>

            {/* Subcities */}
            {SUBCITIES.map((sub) => {
              const isSelected =
                currentSubcitySlug?.toLowerCase() === sub.slug.toLowerCase() ||
                currentSubcitySlug?.toLowerCase() === sub.name.toLowerCase();

              return (
                <Link
                  key={sub.slug}
                  href={`/hotels-in-mumbai/${sub.slug}`}
                  className={`px-3 py-1.5 rounded-full text-xs font-bold shrink-0 transition-colors ${
                    isSelected
                      ? "bg-[#17428B] text-white shadow-sm"
                      : "bg-slate-100 hover:bg-slate-200 text-slate-700"
                  }`}
                >
                  {sub.name}
                </Link>
              );
            })}
          </div>

          {/* Quick Change City & Locality Button */}
          <button
            type="button"
            onClick={() => setPickerOpen(true)}
            className="shrink-0 flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-blue-50 hover:bg-blue-100 text-[#17428B] border border-blue-200 text-xs font-bold cursor-pointer transition-colors shadow-2xs"
          >
            <MapPin className="w-3.5 h-3.5 text-[#17428B]" />
            <span className="hidden sm:inline">Change Locality:</span>
            <span className="max-w-[100px] sm:max-w-[140px] truncate">
              {localityName || "Browse Areas"}
            </span>
            <span className="text-[10px]">&rarr;</span>
          </button>
        </div>
      </div>

      {/* Hierarchical Picker Modal */}
      {pickerOpen && (
        <div
          onClick={() => setPickerOpen(false)}
          className="fixed inset-0 z-50 bg-black/60 backdrop-blur-sm flex items-center justify-center p-3 sm:p-4 animate-in fade-in duration-150"
        >
          <div onClick={(e) => e.stopPropagation()} className="w-full max-w-2xl flex justify-center">
            <CitySubcityPicker
              onSelect={handleSelectLocation}
              onClose={() => setPickerOpen(false)}
            />
          </div>
        </div>
      )}
    </>
  );
}

export default SubcityPillsBar;

