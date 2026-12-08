"use client";

import { useState, useMemo, useRef, useEffect } from "react";
import {
  MapPin,
  Building2,
  Train,
  Landmark,
  Search,
  X,
  ChevronRight,
  Sparkles,
  Navigation,
  Compass,
} from "lucide-react";
import {
  CITIES,
  SUBCITIES,
  MUMBAI_LOCALITIES,
  METRO_CORRIDORS,
  TRANSIT_STATIONS,
  ICONIC_LANDMARKS,
  Locality,
  Subcity,
} from "@/lib/mumbaiLocations";

export interface SelectedLocation {
  type: "city" | "subcity" | "locality" | "metro" | "landmark";
  name: string;
  slug: string;
  subcity?: string;
  metroLine?: string;
  displayText: string;
}

interface CitySubcityPickerProps {
  value?: string; // current slug or name
  onSelect: (location: SelectedLocation) => void;
  onClose?: () => void;
}

export function CitySubcityPicker({
  value,
  onSelect,
  onClose,
}: CitySubcityPickerProps) {
  const [selectedCity, setSelectedCity] = useState("mumbai");
  const [selectedSubcity, setSelectedSubcity] = useState<string>("western-suburbs");
  const [searchQuery, setSearchQuery] = useState("");
  const inputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    inputRef.current?.focus();
  }, []);

  // Filtered search results across all datasets
  const searchResults = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    if (!q) return null;

    const matchedSubcities = SUBCITIES.filter(
      (s) => s.name.toLowerCase().includes(q) || s.slug.includes(q)
    );

    const matchedLocalities = MUMBAI_LOCALITIES.filter(
      (l) => l.name.toLowerCase().includes(q) || l.subcity.toLowerCase().includes(q)
    ).slice(0, 8);

    const matchedStations = TRANSIT_STATIONS.filter(
      (s) => s.name.toLowerCase().includes(q) || s.code.toLowerCase().includes(q)
    ).slice(0, 4);

    const matchedLandmarks = ICONIC_LANDMARKS.filter(
      (m) => m.name.toLowerCase().includes(q) || m.locality.toLowerCase().includes(q)
    ).slice(0, 4);

    const matchedMetros: { station: string; line: string }[] = [];
    METRO_CORRIDORS.forEach((corridor) => {
      corridor.stations.forEach((st) => {
        if (st.toLowerCase().includes(q) && matchedMetros.length < 5) {
          matchedMetros.push({ station: st, line: corridor.line });
        }
      });
    });

    return {
      subcities: matchedSubcities,
      localities: matchedLocalities,
      stations: matchedStations,
      landmarks: matchedLandmarks,
      metros: matchedMetros,
    };
  }, [searchQuery]);

  // Localities belonging to currently active subcity tab
  const activeSubcityLocalities = useMemo(() => {
    if (selectedSubcity === "all-mumbai") {
      return MUMBAI_LOCALITIES.filter((l) => l.popularRank && l.popularRank <= 8);
    }
    const currentSub = SUBCITIES.find((s) => s.slug === selectedSubcity);
    if (!currentSub) return [];
    return MUMBAI_LOCALITIES.filter(
      (l) => l.subcity.toLowerCase() === currentSub.name.toLowerCase()
    );
  }, [selectedSubcity]);

  // Current subcity metadata
  const currentSubcityObj = useMemo(() => {
    return SUBCITIES.find((s) => s.slug === selectedSubcity);
  }, [selectedSubcity]);

  const handleSelectLocality = (loc: Locality) => {
    onSelect({
      type: "locality",
      name: loc.name,
      slug: loc.slug,
      subcity: loc.subcity,
      displayText: `${loc.name}, ${loc.subcity}`,
    });
  };

  const handleSelectSubcity = (sub: Subcity) => {
    onSelect({
      type: "subcity",
      name: sub.name,
      slug: sub.slug,
      subcity: sub.name,
      displayText: `${sub.name}, Mumbai (All Hotels)`,
    });
  };

  const handleSelectAllMumbai = () => {
    onSelect({
      type: "city",
      name: "Mumbai",
      slug: "mumbai",
      displayText: "All Mumbai Hotels",
    });
  };

  return (
    <div className="bg-white rounded-2xl sm:rounded-3xl shadow-2xl border border-slate-200 overflow-hidden flex flex-col w-full max-w-2xl max-h-[85vh] sm:max-h-[88vh] text-slate-900 overscroll-contain">
      {/* 1. TOP HEADER & SEARCH BAR */}
      <div className="p-3.5 sm:p-5 border-b border-slate-100 bg-slate-50/80 shrink-0 space-y-3">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2">
            <span className="w-2.5 h-2.5 rounded-full bg-[#17428B] animate-pulse" />
            <h3 className="text-xs sm:text-sm font-black uppercase tracking-wider text-slate-800 flex items-center gap-1.5">
              <MapPin className="w-4 h-4 text-[#17428B]" />
              <span>Select City & Subcity Location</span>
            </h3>
          </div>
          {onClose && (
            <button
              type="button"
              onClick={onClose}
              className="p-1.5 rounded-full hover:bg-slate-200 text-slate-500 hover:text-slate-800 cursor-pointer transition-colors"
            >
              <X className="w-4 h-4" />
            </button>
          )}
        </div>

        {/* Live Search Input */}
        <div className="relative">
          <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
          <input
            ref={inputRef}
            type="text"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="Search locality, metro station, airport or landmark (e.g. Andheri, BKC, CST)..."
            className="w-full bg-white border border-slate-200 focus:border-[#17428B] focus:ring-2 focus:ring-[#17428B]/20 rounded-xl pl-10 pr-9 py-2.5 text-xs sm:text-sm font-medium placeholder:text-slate-400 text-slate-900 shadow-inner outline-none transition-all"
          />
          {searchQuery && (
            <button
              type="button"
              onClick={() => setSearchQuery("")}
              className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-600 cursor-pointer p-0.5"
            >
              <X className="w-3.5 h-3.5" />
            </button>
          )}
        </div>

        {/* City Indicator - Mumbai Only */}
        <div className="flex items-center gap-2 pt-0.5">
          <span className="text-[10px] uppercase font-bold text-slate-500 shrink-0">
            City:
          </span>
          <span className="px-3 py-1 rounded-full text-xs font-bold bg-[#17428B] text-white shadow-xs inline-flex items-center gap-1.5">
            <MapPin className="w-3 h-3 text-[#FBBF24]" />
            <span>Mumbai</span>
          </span>
        </div>
      </div>

      {/* 2. BODY CONTENT */}
      <div className="flex-1 overflow-y-auto min-h-0">
        {searchResults ? (
          /* SEARCH SUGGESTIONS VIEW */
          <div className="p-4 space-y-4 divide-y divide-slate-100 text-xs">
            {/* Subcities */}
            {searchResults.subcities.length > 0 && (
              <div className="space-y-1.5 pt-2 first:pt-0">
                <span className="text-[10px] uppercase font-bold text-[#17428B] tracking-wider flex items-center gap-1">
                  <Building2 className="w-3 h-3 text-[#17428B]" />
                  Subcity Regional Hubs ({searchResults.subcities.length})
                </span>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-1.5">
                  {searchResults.subcities.map((sub) => (
                    <button
                      key={sub.slug}
                      type="button"
                      onClick={() => handleSelectSubcity(sub)}
                      className="p-2.5 rounded-xl bg-blue-50/70 hover:bg-blue-100 border border-blue-200 text-left flex items-center justify-between group cursor-pointer transition-colors"
                    >
                      <div>
                        <div className="font-bold text-[#17428B] text-xs">
                          {sub.name} (Entire Region)
                        </div>
                        <div className="text-[10px] text-slate-500 line-clamp-1">
                          {sub.popularLocalities.slice(0, 3).join(", ")}
                        </div>
                      </div>
                      <span className="text-[10px] font-bold text-[#17428B] bg-white px-2 py-0.5 rounded shadow-2xs shrink-0">
                        All Hotels &rarr;
                      </span>
                    </button>
                  ))}
                </div>
              </div>
            )}

            {/* Localities */}
            {searchResults.localities.length > 0 && (
              <div className="space-y-1.5 pt-3 first:pt-0">
                <span className="text-[10px] uppercase font-bold text-slate-600 tracking-wider flex items-center gap-1">
                  <MapPin className="w-3 h-3 text-[#17428B]" />
                  Localities ({searchResults.localities.length})
                </span>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-1.5">
                  {searchResults.localities.map((loc) => (
                    <button
                      key={loc.slug}
                      type="button"
                      onClick={() => handleSelectLocality(loc)}
                      className="p-2 rounded-xl hover:bg-blue-50 border border-slate-100 text-left flex items-center justify-between group cursor-pointer transition-colors"
                    >
                      <div className="min-w-0 pr-2">
                        <div className="font-bold text-slate-900 group-hover:text-[#17428B] truncate">
                          {loc.name}
                        </div>
                        <div className="text-[10px] text-slate-500 truncate">
                          {loc.subcity} &bull; Mumbai
                        </div>
                      </div>
                      <ChevronRight className="w-3.5 h-3.5 text-slate-400 group-hover:text-[#17428B] shrink-0" />
                    </button>
                  ))}
                </div>
              </div>
            )}

            {/* Metro Stations */}
            {searchResults.metros.length > 0 && (
              <div className="space-y-1.5 pt-3">
                <span className="text-[10px] uppercase font-bold text-slate-600 tracking-wider flex items-center gap-1">
                  <Train className="w-3 h-3 text-emerald-600" />
                  Nearby Mumbai Metro Stations
                </span>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-1.5">
                  {searchResults.metros.map((m, i) => (
                    <button
                      key={i}
                      type="button"
                      onClick={() =>
                        onSelect({
                          type: "metro",
                          name: m.station,
                          slug: m.station.toLowerCase().replace(/\s+/g, "-"),
                          displayText: `Near ${m.station} Metro Station`,
                        })
                      }
                      className="p-2 rounded-xl hover:bg-emerald-50 border border-slate-100 text-left flex items-center justify-between group cursor-pointer transition-colors"
                    >
                      <div className="min-w-0 pr-2">
                        <div className="font-bold text-slate-900 group-hover:text-emerald-700 truncate">
                          {m.station} Metro
                        </div>
                        <div className="text-[10px] text-slate-500 truncate">{m.line}</div>
                      </div>
                      <span className="text-[10px] font-bold text-emerald-600 shrink-0">Near Metro</span>
                    </button>
                  ))}
                </div>
              </div>
            )}

            {/* Railway Stations */}
            {searchResults.stations.length > 0 && (
              <div className="space-y-1.5 pt-3">
                <span className="text-[10px] uppercase font-bold text-slate-600 tracking-wider flex items-center gap-1">
                  <Train className="w-3 h-3 text-amber-600" />
                  Railway Terminals & Junctions
                </span>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-1.5">
                  {searchResults.stations.map((s, i) => (
                    <button
                      key={i}
                      type="button"
                      onClick={() =>
                        onSelect({
                          type: "landmark",
                          name: s.name,
                          slug: s.code.toLowerCase(),
                          subcity: s.subcity,
                          displayText: `Near ${s.name}`,
                        })
                      }
                      className="p-2 rounded-xl hover:bg-amber-50 border border-slate-100 text-left flex items-center justify-between group cursor-pointer transition-colors"
                    >
                      <div className="min-w-0 pr-2">
                        <div className="font-bold text-slate-900 group-hover:text-amber-700 truncate">
                          {s.name}
                        </div>
                        <div className="text-[10px] text-slate-500 truncate">
                          Code: {s.code} &bull; {s.subcity}
                        </div>
                      </div>
                      <span className="text-[10px] font-bold text-amber-600 shrink-0">Transit</span>
                    </button>
                  ))}
                </div>
              </div>
            )}

            {/* Landmarks */}
            {searchResults.landmarks.length > 0 && (
              <div className="space-y-1.5 pt-3">
                <span className="text-[10px] uppercase font-bold text-slate-600 tracking-wider flex items-center gap-1">
                  <Landmark className="w-3 h-3 text-purple-600" />
                  Popular Landmarks & Airport
                </span>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-1.5">
                  {searchResults.landmarks.map((lm, i) => (
                    <button
                      key={i}
                      type="button"
                      onClick={() =>
                        onSelect({
                          type: "landmark",
                          name: lm.name,
                          slug: lm.locality.toLowerCase().replace(/\s+/g, "-"),
                          subcity: lm.subcity,
                          displayText: `Near ${lm.name}`,
                        })
                      }
                      className="p-2 rounded-xl hover:bg-purple-50 border border-slate-100 text-left flex items-center justify-between group cursor-pointer transition-colors"
                    >
                      <div className="min-w-0 pr-2">
                        <div className="font-bold text-slate-900 group-hover:text-purple-700 truncate">
                          {lm.name}
                        </div>
                        <div className="text-[10px] text-slate-500 truncate">
                          {lm.locality}, {lm.subcity}
                        </div>
                      </div>
                      <span className="text-[10px] font-bold text-purple-600 shrink-0">Landmark</span>
                    </button>
                  ))}
                </div>
              </div>
            )}
          </div>
        ) : (
          /* HIERARCHICAL SUBCITY BROWSING VIEW */
          <div className="p-3.5 sm:p-5 space-y-4">
            {/* Horizontal Subcity Scrollable Bar */}
            <div className="space-y-1.5 shrink-0">
              <span className="text-[10px] uppercase font-bold text-slate-500 tracking-wider block">
                Choose Subcity / Region:
              </span>
              <div className="flex items-center gap-1.5 overflow-x-auto no-scrollbar py-1 shrink-0">
                {/* All Mumbai Pill */}
                <button
                  type="button"
                  onClick={() => setSelectedSubcity("all-mumbai")}
                  className={`h-8 px-3 rounded-full text-xs font-bold shrink-0 transition-colors inline-flex items-center gap-1 cursor-pointer ${
                    selectedSubcity === "all-mumbai"
                      ? "bg-[#17428B] text-white shadow-xs"
                      : "bg-slate-100 hover:bg-slate-200 text-slate-700"
                  }`}
                >
                  <Sparkles className="w-3 h-3 text-amber-300 shrink-0" />
                  <span>All Mumbai</span>
                </button>

                {/* Subcities */}
                {SUBCITIES.map((sub) => {
                  const isSelected = selectedSubcity === sub.slug;
                  return (
                    <button
                      key={sub.slug}
                      type="button"
                      onClick={() => setSelectedSubcity(sub.slug)}
                      className={`h-8 px-3 rounded-full text-xs font-bold shrink-0 transition-colors inline-flex items-center cursor-pointer ${
                        isSelected
                          ? "bg-[#17428B] text-white shadow-xs"
                          : "bg-slate-100 hover:bg-slate-200 text-slate-700"
                      }`}
                    >
                      {sub.name}
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Active Subcity Info & Action Banner */}
            {selectedSubcity === "all-mumbai" ? (
              <div className="bg-gradient-to-r from-blue-50 to-indigo-50 border border-blue-200 rounded-2xl p-3.5 sm:p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3 shadow-2xs">
                <div>
                  <div className="flex items-center gap-1 text-[10px] font-bold uppercase tracking-wider text-[#17428B]">
                    <Sparkles className="w-3 h-3 text-amber-500" />
                    <span>Entire Mumbai Metropolitan</span>
                  </div>
                  <h4 className="text-sm font-black text-slate-900 mt-0.5">
                    Browse All Mumbai Hotels
                  </h4>
                  <p className="text-[11px] text-slate-600">
                    Handpicked verified hotels across all 6 subcity zones
                  </p>
                </div>
                <button
                  type="button"
                  onClick={handleSelectAllMumbai}
                  className="px-4 py-2 rounded-xl bg-[#17428B] hover:bg-[#102C5E] text-white text-xs font-bold uppercase tracking-wider shrink-0 cursor-pointer shadow-xs transition-colors"
                >
                  View All Mumbai Stays &rarr;
                </button>
              </div>
            ) : (
              currentSubcityObj && (
                <div className="bg-gradient-to-r from-blue-50 to-slate-50 border border-blue-200 rounded-2xl p-3.5 sm:p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3 shadow-2xs">
                  <div>
                    <span className="text-[10px] font-bold uppercase tracking-wider text-[#17428B]">
                      Subcity Region &bull; Mumbai
                    </span>
                    <h4 className="text-sm font-black text-slate-900 mt-0.5">
                      {currentSubcityObj.name}
                    </h4>
                    <p className="text-[11px] text-slate-600 line-clamp-1 max-w-md">
                      {currentSubcityObj.description}
                    </p>
                  </div>
                  <button
                    type="button"
                    onClick={() => handleSelectSubcity(currentSubcityObj)}
                    className="px-4 py-2 rounded-xl bg-[#17428B] hover:bg-[#102C5E] text-white text-xs font-bold shrink-0 cursor-pointer shadow-xs transition-colors"
                  >
                    All in {currentSubcityObj.name} &rarr;
                  </button>
                </div>
              )
            )}

            {/* Localities Grid */}
            <div className="space-y-2">
              <div className="flex items-center justify-between">
                <span className="text-xs font-bold text-slate-800">
                  {selectedSubcity === "all-mumbai"
                    ? "Popular Mumbai Hotel Hubs:"
                    : `Localities in ${currentSubcityObj?.name || "Selected Subcity"} (${activeSubcityLocalities.length}):`}
                </span>
                <span className="text-[10px] text-slate-500">
                  Tap to select destination
                </span>
              </div>

              <div className="grid grid-cols-2 sm:grid-cols-3 gap-2">
                {activeSubcityLocalities.map((loc) => (
                  <button
                    key={loc.slug}
                    type="button"
                    onClick={() => handleSelectLocality(loc)}
                    className="p-2.5 rounded-xl bg-slate-50 hover:bg-blue-50 border border-slate-200/80 hover:border-[#17428B] text-left transition-colors cursor-pointer group flex flex-col justify-between"
                  >
                    <div>
                      <div className="font-bold text-xs text-slate-900 group-hover:text-[#17428B] truncate">
                        {loc.name}
                      </div>
                      {loc.popularLandmark ? (
                        <div className="text-[10px] text-slate-500 truncate mt-0.5">
                          📍 {loc.popularLandmark}
                        </div>
                      ) : loc.nearestMetro ? (
                        <div className="text-[10px] text-emerald-700 truncate mt-0.5">
                          🚇 {loc.nearestMetro.split("(")[0]}
                        </div>
                      ) : loc.nearestStation ? (
                        <div className="text-[10px] text-amber-700 truncate mt-0.5">
                          🚆 {loc.nearestStation.split("(")[0]}
                        </div>
                      ) : (
                        <div className="text-[10px] text-slate-400 truncate mt-0.5">
                          {loc.subcity}
                        </div>
                      )}
                    </div>
                  </button>
                ))}
              </div>
            </div>
          </div>
        )}
      </div>

      {/* 3. FOOTER BAR WITH HELPFUL TIP */}
      <div className="px-4 py-2.5 bg-slate-100 border-t border-slate-200 shrink-0 flex items-center justify-between text-[11px] text-slate-600">
        <span className="flex items-center gap-1.5 truncate">
          <Navigation className="w-3.5 h-3.5 text-[#17428B] shrink-0" />
          <span className="truncate">Tip: Tap any subcity above or type locality/landmark</span>
        </span>
        <span className="font-mono text-slate-500 shrink-0 ml-2">
          Mumbai &bull; Maharashtra
        </span>
      </div>
    </div>
  );
}

export default CitySubcityPicker;
