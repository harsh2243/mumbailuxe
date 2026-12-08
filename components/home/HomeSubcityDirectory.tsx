"use client";

import { useState } from "react";
import Link from "next/link";
import { ArrowRight, MapPin, Sparkles, Building2, ChevronRight } from "lucide-react";
import { SUBCITIES, MUMBAI_LOCALITIES } from "@/lib/mumbaiLocations";

export function HomeSubcityDirectory() {
  const [activeSubcitySlug, setActiveSubcitySlug] = useState("western-suburbs");

  const activeSubcity = SUBCITIES.find((s) => s.slug === activeSubcitySlug) || SUBCITIES[0];

  const localities = MUMBAI_LOCALITIES.filter(
    (l) => l.subcity.toLowerCase() === activeSubcity.name.toLowerCase()
  );

  return (
    <section className="max-w-7xl mx-auto px-4 sm:px-8">
      <div className="bg-white border border-slate-200 rounded-3xl p-5 sm:p-8 md:p-10 shadow-xs space-y-6">
        {/* Section Header */}
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 border-b border-slate-100 pb-5">
          <div>
            <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-blue-50 border border-blue-200 text-[#17428B] text-xs font-bold mb-2">
              <Building2 className="w-3.5 h-3.5" />
              <span>Complete Mumbai Directory</span>
            </div>
            <h2 className="text-xl sm:text-2xl md:text-3xl font-black text-slate-900 tracking-tight">
              Explore Mumbai Localities by Zone
            </h2>
            <p className="text-xs sm:text-sm text-slate-600 mt-1 max-w-2xl">
              Browse 120+ handpicked Mumbai neighborhoods organized by regional hospitality corridors.
            </p>
          </div>

          <Link
            href="/hotels-in-mumbai"
            className="text-xs font-bold text-[#17428B] hover:text-[#102C5E] flex items-center gap-1 shrink-0 self-start md:self-auto bg-slate-50 hover:bg-blue-50 px-3.5 py-2 rounded-xl border border-slate-200 transition-colors"
          >
            <span>View All Mumbai Hotels</span>
            <ArrowRight className="w-3.5 h-3.5" />
          </Link>
        </div>

        {/* 6 Subcity Tabs */}
        <div className="flex items-center gap-2 overflow-x-auto no-scrollbar pb-1">
          {SUBCITIES.map((sub) => {
            const isSelected = activeSubcitySlug === sub.slug;
            return (
              <button
                key={sub.slug}
                type="button"
                onClick={() => setActiveSubcitySlug(sub.slug)}
                className={`px-4 py-2 rounded-xl text-xs font-bold shrink-0 transition-all cursor-pointer flex items-center gap-1.5 ${
                  isSelected
                    ? "bg-[#17428B] text-white shadow-sm scale-[1.02]"
                    : "bg-slate-100 hover:bg-slate-200 text-slate-700"
                }`}
              >
                <span>{sub.name}</span>
              </button>
            );
          })}
        </div>

        {/* Active Zone Summary Banner */}
        <div className="bg-slate-50 border border-slate-200 rounded-2xl p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div>
            <span className="text-[10px] font-bold uppercase tracking-wider text-[#17428B]">
              Active Regional Zone &bull; {localities.length} Localities
            </span>
            <h3 className="text-base font-black text-slate-900 mt-0.5">
              {activeSubcity.name}
            </h3>
            <p className="text-xs text-slate-600 line-clamp-1 max-w-2xl">
              {activeSubcity.description}
            </p>
          </div>
          <Link
            href={`/hotels-in-mumbai/${activeSubcity.slug}`}
            className="px-4 py-2 rounded-xl bg-[#17428B] hover:bg-[#102C5E] text-white text-xs font-bold shrink-0 shadow-xs transition-colors self-start sm:self-auto"
          >
            All Hotels in {activeSubcity.name} &rarr;
          </Link>
        </div>

        {/* Localities Directory Grid - Clean 4-column text list */}
        <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 gap-2 pt-1">
          {localities.map((loc) => (
            <Link
              key={loc.slug}
              href={`/hotels-in-mumbai/${loc.slug}`}
              className="p-2.5 rounded-xl hover:bg-blue-50 text-slate-700 hover:text-[#17428B] border border-transparent hover:border-blue-200 transition-colors group flex items-center justify-between text-xs"
            >
              <div className="min-w-0 pr-1">
                <div className="font-semibold text-slate-800 group-hover:text-[#17428B] truncate">
                  {loc.name}
                </div>
                {loc.popularLandmark ? (
                  <div className="text-[10px] text-slate-500 truncate">
                    {loc.popularLandmark}
                  </div>
                ) : loc.nearestMetro ? (
                  <div className="text-[10px] text-emerald-700 truncate">
                    🚇 {loc.nearestMetro.split("(")[0]}
                  </div>
                ) : (
                  <div className="text-[10px] text-slate-400 truncate">
                    {loc.subcity}
                  </div>
                )}
              </div>
              <ChevronRight className="w-3.5 h-3.5 text-slate-300 group-hover:text-[#17428B] shrink-0" />
            </Link>
          ))}
        </div>
      </div>
    </section>
  );
}

export default HomeSubcityDirectory;

