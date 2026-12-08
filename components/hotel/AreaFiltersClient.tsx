"use client";

import { useState } from "react";
import { useRouter, useSearchParams, usePathname } from "next/navigation";
import {
  Filter,
  Star,
  Check,
  X,
  RotateCcw,
  SlidersHorizontal,
  Clock,
  Sparkles,
} from "lucide-react";

interface AreaFiltersClientProps {
  areaSlug: string;
  totalResults: number;
}

export function AreaFiltersClient({
  areaSlug,
  totalResults,
}: AreaFiltersClientProps) {
  const router = useRouter();
  const searchParams = useSearchParams();
  const pathname = usePathname();

  const [mobileDrawerOpen, setMobileDrawerOpen] = useState(false);

  // Read current filter values
  const currentSort = searchParams.get("sort") || "popular";
  const currentRating = searchParams.get("rating") || "";
  const currentMinPrice = searchParams.get("minPrice") || "";
  const currentMaxPrice = searchParams.get("maxPrice") || "";
  const currentAmenity = searchParams.get("amenity") || "";
  const currentStayType = searchParams.get("stayType") || "";

  const [minPriceInput, setMinPriceInput] = useState(currentMinPrice);
  const [maxPriceInput, setMaxPriceInput] = useState(currentMaxPrice);

  // Helper to update query parameters without losing other existing filters
  const updateQuery = (updates: Record<string, string | null>) => {
    const params = new URLSearchParams(searchParams.toString());

    Object.entries(updates).forEach(([key, value]) => {
      if (!value || value === "") {
        params.delete(key);
      } else {
        params.set(key, value);
      }
    });

    const queryString = params.toString();
    const targetUrl = queryString ? `${pathname}?${queryString}` : pathname;
    router.push(targetUrl, { scroll: false });
  };

  const clearAllFilters = () => {
    setMinPriceInput("");
    setMaxPriceInput("");
    router.push(pathname, { scroll: false });
  };

  const activeFiltersCount = [
    currentRating,
    currentMinPrice || currentMaxPrice,
    currentAmenity,
    currentStayType,
  ].filter(Boolean).length;

  const popularAmenities = [
    "Couple Friendly",
    "Hourly Stays Available",
    "Free Airport T2 Shuttle",
    "Free High-Speed Wi-Fi",
    "Air Conditioning",
    "Swimming Pool",
    "Complimentary Breakfast",
  ];

  const priceBrackets = [
    { label: "Under ₹2,500 (Budget)", min: "0", max: "2500" },
    { label: "₹2,500 - ₹5,000 (Executive)", min: "2500", max: "5000" },
    { label: "₹5,000+ (Luxury Stays)", min: "5000", max: "" },
  ];

  return (
    <>
      {/* Mobile Sticky Bar trigger - sits neatly below sticky Navbar and SubcityPillsBar */}
      <div className="lg:hidden sticky top-[120px] sm:top-[132px] z-10 bg-white/95 backdrop-blur-md border-b border-slate-200 px-4 py-2.5 flex items-center justify-between shadow-xs">
        <div className="text-xs text-slate-700 font-semibold">
          Showing <span className="text-[#17428B] font-bold">{totalResults}</span> hotels
        </div>
        <button
          onClick={() => setMobileDrawerOpen(true)}
          className="flex items-center gap-1.5 px-3.5 py-1.5 bg-[#17428B] hover:bg-[#102C5E] text-white rounded-lg text-xs font-bold shadow-xs cursor-pointer transition-colors"
        >
          <SlidersHorizontal className="w-3.5 h-3.5" />
          <span>Filters {activeFiltersCount > 0 ? `(${activeFiltersCount})` : ""}</span>
        </button>
      </div>

      {/* Main Filter Sidebar for Desktop */}
      <aside className="bg-white border border-slate-200 p-5 rounded-2xl space-y-5 shadow-sm text-xs">
        {/* Header */}
        <div className="flex items-center justify-between pb-3 border-b border-slate-100">
          <span className="text-xs font-bold uppercase tracking-wider text-[#17428B] flex items-center gap-1.5">
            <Filter className="w-3.5 h-3.5 text-[#17428B]" />
            Filters {activeFiltersCount > 0 && <span className="bg-[#17428B] text-white text-[10px] px-1.5 py-0.2 rounded-full">{activeFiltersCount}</span>}
          </span>
          {activeFiltersCount > 0 && (
            <button
              onClick={clearAllFilters}
              className="text-xs font-semibold text-rose-600 hover:text-rose-700 flex items-center gap-1 cursor-pointer"
            >
              <RotateCcw className="w-3 h-3" />
              <span>Clear all</span>
            </button>
          )}
        </div>

        {/* 1. Stay Type Filter (Overnight vs Hourly - Signature FabHotels Feature) */}
        <div className="space-y-2">
          <span className="text-xs font-bold text-slate-800 flex items-center gap-1.5">
            <Clock className="w-3.5 h-3.5 text-[#17428B]" />
            <span>Stay Type</span>
          </span>
          <div className="grid grid-cols-2 gap-1.5">
            <button
              type="button"
              onClick={() => updateQuery({ stayType: currentStayType === "night" ? null : "night" })}
              className={`p-2 rounded-xl text-left font-medium transition-all cursor-pointer ${
                currentStayType === "night"
                  ? "bg-[#17428B] text-white font-bold shadow-sm"
                  : "bg-slate-50 text-slate-700 hover:bg-slate-100 border border-slate-200"
              }`}
            >
              🌙 Night Stay
            </button>
            <button
              type="button"
              onClick={() => updateQuery({ stayType: currentStayType === "hourly" ? null : "hourly" })}
              className={`p-2 rounded-xl text-left font-medium transition-all cursor-pointer relative ${
                currentStayType === "hourly"
                  ? "bg-[#17428B] text-white font-bold shadow-sm"
                  : "bg-amber-50 text-amber-900 hover:bg-amber-100 border border-amber-200"
              }`}
            >
              <span>⏱️ Hourly Stay</span>
              <span className="block text-[9px] text-[#FBBF24] font-semibold -mt-0.5">
                3h &bull; 4h &bull; 6h
              </span>
            </button>
          </div>
        </div>

        {/* 2. Sort By */}
        <div className="space-y-2 pt-2 border-t border-slate-100">
          <span className="text-xs font-bold text-slate-800 block">
            Sort Hotels By
          </span>
          <select
            value={currentSort}
            onChange={(e) => updateQuery({ sort: e.target.value })}
            className="w-full bg-slate-50 border border-slate-200 rounded-lg p-2 text-xs font-semibold text-slate-800 focus:outline-none focus:border-[#17428B] cursor-pointer"
          >
            <option value="popular">Popularity & Rating</option>
            <option value="price-low">Price: Low to High</option>
            <option value="price-high">Price: High to Low</option>
            <option value="rating">Guest Rating: Highest</option>
          </select>
        </div>

        {/* 3. Price Per Night / Micro-stay */}
        <div className="space-y-2.5 pt-2 border-t border-slate-100">
          <span className="text-xs font-bold text-slate-800 block">
            Price Range (₹)
          </span>

          <div className="space-y-1">
            {priceBrackets.map((p, i) => {
              const isSelected =
                currentMinPrice === p.min && currentMaxPrice === p.max;
              return (
                <button
                  key={i}
                  type="button"
                  onClick={() => {
                    if (isSelected) {
                      updateQuery({ minPrice: null, maxPrice: null });
                      setMinPriceInput("");
                      setMaxPriceInput("");
                    } else {
                      updateQuery({ minPrice: p.min, maxPrice: p.max || null });
                      setMinPriceInput(p.min);
                      setMaxPriceInput(p.max);
                    }
                  }}
                  className={`w-full flex items-center justify-between p-2 rounded-lg text-left transition-colors cursor-pointer ${
                    isSelected
                      ? "bg-blue-50 text-[#17428B] font-bold border border-blue-200"
                      : "text-slate-600 hover:bg-slate-50"
                  }`}
                >
                  <span>{p.label}</span>
                  {isSelected && <Check className="w-3.5 h-3.5 text-[#17428B]" />}
                </button>
              );
            })}
          </div>

          {/* Custom Min / Max Price Inputs */}
          <div className="pt-1.5 flex items-center gap-2">
            <input
              type="number"
              placeholder="Min ₹"
              value={minPriceInput}
              onChange={(e) => setMinPriceInput(e.target.value)}
              className="w-1/2 p-1.5 rounded-lg border border-slate-200 bg-slate-50 text-xs focus:outline-none focus:border-[#17428B]"
            />
            <span className="text-slate-400">-</span>
            <input
              type="number"
              placeholder="Max ₹"
              value={maxPriceInput}
              onChange={(e) => setMaxPriceInput(e.target.value)}
              className="w-1/2 p-1.5 rounded-lg border border-slate-200 bg-slate-50 text-xs focus:outline-none focus:border-[#17428B]"
            />
            <button
              type="button"
              onClick={() =>
                updateQuery({
                  minPrice: minPriceInput || null,
                  maxPrice: maxPriceInput || null,
                })
              }
              className="px-2.5 py-1.5 bg-[#17428B] text-white rounded-lg text-xs font-bold hover:bg-[#102C5E] cursor-pointer"
            >
              Go
            </button>
          </div>
        </div>

        {/* 4. Hotel Star Rating */}
        <div className="space-y-2 pt-2 border-t border-slate-100">
          <span className="text-xs font-bold text-slate-800 block">
            Star Rating
          </span>
          <div className="space-y-1">
            {[5, 4, 3].map((stars) => {
              const isSelected = currentRating === String(stars);
              return (
                <button
                  key={stars}
                  type="button"
                  onClick={() =>
                    updateQuery({ rating: isSelected ? null : String(stars) })
                  }
                  className={`w-full flex items-center justify-between p-2 rounded-lg transition-colors cursor-pointer ${
                    isSelected
                      ? "bg-blue-50 text-[#17428B] font-bold border border-blue-200"
                      : "text-slate-600 hover:bg-slate-50"
                  }`}
                >
                  <div className="flex items-center gap-1.5">
                    <div className="flex">
                      {Array.from({ length: stars }).map((_, idx) => (
                        <Star
                          key={idx}
                          className="w-3.5 h-3.5 fill-[#FBBF24] text-[#FBBF24]"
                        />
                      ))}
                    </div>
                    <span>{stars} Star & above</span>
                  </div>
                  {isSelected && <Check className="w-3.5 h-3.5 text-[#17428B]" />}
                </button>
              );
            })}
          </div>
        </div>

        {/* 5. Popular Amenities Filter */}
        <div className="space-y-2 pt-2 border-t border-slate-100">
          <span className="text-xs font-bold text-slate-800 block">
            Popular Amenities & Policies
          </span>
          <div className="space-y-1">
            {popularAmenities.map((am) => {
              const isSelected = currentAmenity === am;
              return (
                <button
                  key={am}
                  type="button"
                  onClick={() =>
                    updateQuery({ amenity: isSelected ? null : am })
                  }
                  className={`w-full flex items-center justify-between p-2 rounded-lg text-left transition-colors cursor-pointer ${
                    isSelected
                      ? "bg-blue-50 text-[#17428B] font-bold border border-blue-200"
                      : "text-slate-600 hover:bg-slate-50"
                  }`}
                >
                  <span>{am}</span>
                  {isSelected && <Check className="w-3.5 h-3.5 text-[#17428B]" />}
                </button>
              );
            })}
          </div>
        </div>
      </aside>

      {/* Mobile Drawer Modal */}
      {mobileDrawerOpen && (
        <div className="fixed inset-0 z-50 lg:hidden flex flex-col justify-end bg-black/60 backdrop-blur-sm animate-in fade-in duration-200">
          <div className="bg-white rounded-t-3xl max-h-[85dvh] flex flex-col shadow-2xl overflow-hidden pb-[max(0.5rem,env(safe-area-inset-bottom))]">
            <div className="p-4 border-b border-slate-200 flex items-center justify-between">
              <span className="font-bold text-slate-900 text-sm flex items-center gap-1.5">
                <SlidersHorizontal className="w-4 h-4 text-[#17428B]" />
                Filter & Sort Hotels
              </span>
              <button
                onClick={() => setMobileDrawerOpen(false)}
                className="p-1 rounded-full text-slate-400 hover:text-slate-700"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="p-5 overflow-y-auto space-y-5 text-xs flex-1">
              {/* 1. Sort By */}
              <div className="space-y-2">
                <span className="font-bold text-slate-900 block">Sort Hotels By</span>
                <div className="grid grid-cols-2 gap-1.5">
                  {[
                    { label: "Recommended", value: "popular" },
                    { label: "Price: Low to High", value: "price-low" },
                    { label: "Price: High to Low", value: "price-high" },
                    { label: "Guest Rating: Top", value: "rating" },
                  ].map((s) => (
                    <button
                      key={s.value}
                      type="button"
                      onClick={() => updateQuery({ sort: s.value })}
                      className={`p-2 rounded-lg text-left text-xs font-semibold transition-colors cursor-pointer ${
                        currentSort === s.value
                          ? "bg-blue-50 text-[#17428B] font-bold border border-blue-200"
                          : "bg-slate-50 text-slate-700"
                      }`}
                    >
                      {s.label}
                    </button>
                  ))}
                </div>
              </div>

              {/* 2. Stay Type */}
              <div className="space-y-2 pt-2 border-t border-slate-100">
                <span className="font-bold text-slate-900 block">Stay Type</span>
                <div className="grid grid-cols-2 gap-2">
                  <button
                    type="button"
                    onClick={() => updateQuery({ stayType: currentStayType === "night" ? null : "night" })}
                    className={`p-2.5 rounded-xl font-medium text-center cursor-pointer transition-colors ${
                      currentStayType === "night"
                        ? "bg-[#17428B] text-white font-bold"
                        : "bg-slate-100 text-slate-800"
                    }`}
                  >
                    🌙 Night Stay
                  </button>
                  <button
                    type="button"
                    onClick={() => updateQuery({ stayType: currentStayType === "hourly" ? null : "hourly" })}
                    className={`p-2.5 rounded-xl font-medium text-center cursor-pointer transition-colors ${
                      currentStayType === "hourly"
                        ? "bg-[#17428B] text-white font-bold"
                        : "bg-amber-100 text-amber-900"
                    }`}
                  >
                    ⏱️ Hourly Stay (3h/4h/6h)
                  </button>
                </div>
              </div>

              {/* 3. Star Rating */}
              <div className="space-y-2 pt-2 border-t border-slate-100">
                <span className="font-bold text-slate-900 block">Star Rating</span>
                <div className="space-y-1">
                  {[5, 4, 3].map((stars) => {
                    const isSelected = currentRating === String(stars);
                    return (
                      <button
                        key={stars}
                        type="button"
                        onClick={() =>
                          updateQuery({ rating: isSelected ? null : String(stars) })
                        }
                        className={`w-full flex items-center justify-between p-2 rounded-lg transition-colors cursor-pointer ${
                          isSelected
                            ? "bg-blue-50 text-[#17428B] font-bold border border-blue-200"
                            : "bg-slate-50 text-slate-600"
                        }`}
                      >
                        <div className="flex items-center gap-1.5">
                          <div className="flex">
                            {Array.from({ length: stars }).map((_, idx) => (
                              <Star
                                key={idx}
                                className="w-3.5 h-3.5 fill-[#FBBF24] text-[#FBBF24]"
                              />
                            ))}
                          </div>
                          <span>{stars} Star & above</span>
                        </div>
                        {isSelected && <Check className="w-3.5 h-3.5 text-[#17428B]" />}
                      </button>
                    );
                  })}
                </div>
              </div>

              {/* 4. Price brackets */}
              <div className="space-y-2 pt-2 border-t border-slate-100">
                <span className="font-bold text-slate-900 block">Price Per Stay</span>
                <div className="space-y-1">
                  {priceBrackets.map((p, i) => (
                    <button
                      key={i}
                      type="button"
                      onClick={() => {
                        updateQuery({ minPrice: p.min, maxPrice: p.max || null });
                      }}
                      className={`w-full p-2.5 rounded-lg text-left flex justify-between cursor-pointer ${
                        currentMinPrice === p.min && currentMaxPrice === p.max
                          ? "bg-blue-50 text-[#17428B] font-bold border border-blue-200"
                          : "bg-slate-50 text-slate-700"
                      }`}
                    >
                      <span>{p.label}</span>
                      {currentMinPrice === p.min && currentMaxPrice === p.max && <Check className="w-4 h-4 text-[#17428B]" />}
                    </button>
                  ))}
                </div>

                {/* Custom Min / Max Price Inputs */}
                <div className="pt-1.5 flex items-center gap-2">
                  <input
                    type="number"
                    placeholder="Min ₹"
                    value={minPriceInput}
                    onChange={(e) => setMinPriceInput(e.target.value)}
                    className="w-1/2 p-2 rounded-lg border border-slate-200 bg-slate-50 text-xs focus:outline-none focus:border-[#17428B]"
                  />
                  <span className="text-slate-400">-</span>
                  <input
                    type="number"
                    placeholder="Max ₹"
                    value={maxPriceInput}
                    onChange={(e) => setMaxPriceInput(e.target.value)}
                    className="w-1/2 p-2 rounded-lg border border-slate-200 bg-slate-50 text-xs focus:outline-none focus:border-[#17428B]"
                  />
                  <button
                    type="button"
                    onClick={() =>
                      updateQuery({
                        minPrice: minPriceInput || null,
                        maxPrice: maxPriceInput || null,
                      })
                    }
                    className="px-3 py-2 bg-[#17428B] text-white rounded-lg text-xs font-bold hover:bg-[#102C5E] cursor-pointer"
                  >
                    Go
                  </button>
                </div>
              </div>

              {/* 5. Amenities */}
              <div className="space-y-2 pt-2 border-t border-slate-100">
                <span className="font-bold text-slate-900 block">Amenities & Policies</span>
                <div className="grid grid-cols-2 gap-1.5">
                  {popularAmenities.map((am) => (
                    <button
                      key={am}
                      type="button"
                      onClick={() => updateQuery({ amenity: currentAmenity === am ? null : am })}
                      className={`p-2 rounded-lg text-left text-[11px] cursor-pointer transition-colors ${
                        currentAmenity === am
                          ? "bg-blue-50 text-[#17428B] font-bold border border-blue-200"
                          : "bg-slate-50 text-slate-700"
                      }`}
                    >
                      {am}
                    </button>
                  ))}
                </div>
              </div>
            </div>

            {/* Mobile Footer */}
            <div className="p-4 border-t border-slate-200 flex gap-3">
              <button
                onClick={() => {
                  clearAllFilters();
                  setMobileDrawerOpen(false);
                }}
                className="w-1/3 py-2.5 rounded-xl border border-slate-300 text-slate-700 font-bold text-xs"
              >
                Reset
              </button>
              <button
                onClick={() => setMobileDrawerOpen(false)}
                className="w-2/3 py-2.5 rounded-xl bg-[#17428B] text-white font-bold text-xs"
              >
                View {totalResults} Hotels
              </button>
            </div>
          </div>
        </div>
      )}
    </>
  );
}

export default AreaFiltersClient;

