"use client";

import { useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { formatINR } from "@/lib/utils";
import BookingModal from "./BookingModal";
import {
  Star,
  MapPin,
  Phone,
  MessageCircle,
  ShieldCheck,
  CheckCircle,
  BedDouble,
  Users,
  Clock,
  ArrowRight,
  Info,
  Sparkles,
  ChevronRight,
  Wifi,
  Wind,
  Coffee,
  X,
  Camera,
  Share2,
  Maximize2,
  Navigation,
  Check,
} from "lucide-react";

interface HotelDetailClientProps {
  hotel: any;
  rooms: any[];
  similarHotels: any[];
}

export function HotelDetailClient({
  hotel,
  rooms,
  similarHotels = [],
}: HotelDetailClientProps) {
  const [selectedPhotoIndex, setSelectedPhotoIndex] = useState(0);
  const [galleryModalOpen, setGalleryModalOpen] = useState(false);
  const [activeGalleryTab, setActiveGalleryTab] = useState("all");
  const [activeTab, setActiveTab] = useState("overview");
  const [showFullDesc, setShowFullDesc] = useState(false);
  const [activeBookingRoom, setActiveBookingRoom] = useState<any>(null);
  const [stayType, setStayType] = useState<"night" | "hourly">("night");
  const [selectedHours, setSelectedHours] = useState<number>(3);

  const hotline = process.env.NEXT_PUBLIC_HOTLINE_PHONE || "+91 98200 12345";
  const whatsapp = process.env.NEXT_PUBLIC_WHATSAPP_PHONE || "+919820012345";
  const appUrl = process.env.NEXT_PUBLIC_APP_URL || "http://localhost:3000";

  const photos =
    hotel.photos && hotel.photos.length > 0
      ? hotel.photos
      : [
          {
            url: "https://images.unsplash.com/photo-1566073771259-6a8506099945?auto=format&fit=crop&w=1200&q=80",
            alt: hotel.name,
            category: "exterior",
          },
        ];

  // Schema.org LodgingBusiness / Hotel JSON-LD
  const hotelSchema = {
    "@context": "https://schema.org",
    "@type": "Hotel",
    name: hotel.name,
    description: hotel.shortDescription,
    url: `${appUrl}/hotel/${hotel.slug}`,
    image: photos.map((p: any) => p.url),
    address: {
      "@type": "PostalAddress",
      streetAddress: hotel.address,
      addressLocality: hotel.areaId?.name || "Mumbai",
      addressRegion: "Maharashtra",
      addressCountry: "IN",
    },
    geo: {
      "@type": "GeoCoordinates",
      latitude: hotel.geo?.coordinates?.[1] || 19.076,
      longitude: hotel.geo?.coordinates?.[0] || 72.8777,
    },
    starRating: {
      "@type": "Rating",
      ratingValue: hotel.starRating || 4,
    },
    priceRange: `₹${hotel.startingPrice || 2499} - ₹${(hotel.startingPrice || 2499) * 2}`,
    telephone: hotline,
  };

  const scrollToSection = (id: string, tabName: string) => {
    setActiveTab(tabName);
    const element = document.getElementById(id);
    if (element) {
      element.scrollIntoView({ behavior: "smooth", block: "start" });
    }
  };

  // Categorized landmarks
  const transitLandmarks = [
    { name: "Chhatrapati Shivaji International Airport (T2)", distance: "4.2 km" },
    { name: "Andheri / Western Railway Station", distance: "2.1 km" },
    { name: "Metro Station Line 1 & Line 7 Hub", distance: "850 m" },
  ];

  const attractionLandmarks = [
    { name: "Juhu Beach & Arabian Sea Promenade", distance: "5.4 km" },
    { name: "Bandra Kurla Complex (BKC) Jio World", distance: "6.8 km" },
    { name: "Phoenix Marketcity & High Street Mall", distance: "3.5 km" },
  ];

  const corporateLandmarks = [
    { name: "SEEPZ & MIDC Commercial District", distance: "1.8 km" },
    { name: "SevenHills Multi-Specialty Hospital", distance: "2.3 km" },
    { name: "NESCO Exhibition & Convention Centre", distance: "5.1 km" },
  ];

  return (
    <div className="w-full space-y-8 pb-16 bg-slate-50">
      {/* Schema.org Injection */}
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(hotelSchema) }}
      />

      {/* Top Breadcrumbs & Hotel Title Banner */}
      <div className="bg-white border-b border-slate-200 pt-4 pb-5">
        <div className="max-w-7xl mx-auto px-4 sm:px-8">
          <nav className="flex items-center flex-wrap gap-1.5 text-xs text-slate-500 mb-3">
            <Link href="/" className="hover:text-[#17428B] transition-colors">Home</Link>
            <ChevronRight className="w-3.5 h-3.5 text-slate-400" />
            <Link href="/hotels-in-mumbai" className="hover:text-[#17428B] transition-colors">
              Hotels in Mumbai
            </Link>
            {hotel.subcity && (
              <>
                <ChevronRight className="w-3.5 h-3.5 text-slate-400" />
                <Link
                  href={`/hotels-in-mumbai/${hotel.subcity.toLowerCase().replace(/\s+/g, "-")}`}
                  className="hover:text-[#17428B] transition-colors"
                >
                  {hotel.subcity}
                </Link>
              </>
            )}
            <ChevronRight className="w-3.5 h-3.5 text-slate-400" />
            <Link
              href={`/hotels-in-mumbai/${hotel.areaId?.slug || "andheri-east"}`}
              className="hover:text-[#17428B] transition-colors"
            >
              Hotels in {hotel.areaId?.name || "Mumbai"}
            </Link>
            <ChevronRight className="w-3.5 h-3.5 text-slate-400" />
            <span className="text-slate-800 font-semibold truncate">{hotel.name}</span>
          </nav>

          <div className="flex flex-col md:flex-row md:items-start justify-between gap-4">
            <div>
              <div className="flex flex-wrap items-center gap-2 mb-1.5">
                <span className="text-2xl sm:text-3xl font-black text-slate-900 tracking-tight">
                  {hotel.name}
                </span>
                <span className="bg-[#00A251] text-white px-2.5 py-0.5 rounded text-xs font-bold shadow-sm">
                  ★ {hotel.avgRating || 4.2} / 5
                </span>
                <span className="text-xs text-slate-500 font-medium">
                  ({hotel.reviewCount || 128} verified reviews)
                </span>
              </div>

              <div className="flex flex-wrap items-center gap-2 text-xs text-slate-600 mt-1">
                {hotel.subcity && (
                  <span className="bg-blue-50 text-[#17428B] font-bold px-2 py-0.5 rounded">
                    {hotel.subcity}
                  </span>
                )}
                <span className="font-semibold text-slate-800">{hotel.areaId?.name || "Mumbai"}</span>
                <span className="text-slate-300">&bull;</span>
                <span className="flex items-center gap-1 text-slate-600">
                  <MapPin className="w-3.5 h-3.5 text-[#17428B]" />
                  {hotel.address}
                </span>
                <span className="text-slate-300">&bull;</span>
                <button
                  onClick={() => scrollToSection("location", "location")}
                  className="text-[#17428B] font-bold hover:underline cursor-pointer"
                >
                  View on map
                </button>
              </div>

              <div className="flex flex-wrap items-center gap-2 mt-2">
                {hotel.nearestMetro && (
                  <span className="text-[11px] bg-emerald-50 text-emerald-800 font-bold px-2 py-0.5 rounded border border-emerald-200">
                    🚇 {hotel.nearestMetro}
                  </span>
                )}
                {hotel.nearestStation && (
                  <span className="text-[11px] bg-amber-50 text-amber-900 font-bold px-2 py-0.5 rounded border border-amber-200">
                    🚆 {hotel.nearestStation}
                  </span>
                )}
                <span className="text-[11px] bg-emerald-50 text-[#00A251] font-bold px-2 py-0.5 rounded border border-emerald-200">
                  &check; 100% Couple Friendly
                </span>
                <span className="text-[11px] bg-blue-50 text-[#17428B] font-bold px-2 py-0.5 rounded border border-blue-200">
                  &check; Pay at Hotel Check-In
                </span>
                <span className="text-[11px] bg-slate-100 text-slate-700 font-semibold px-2 py-0.5 rounded border border-slate-200">
                  &check; Zero Cancellation Fee
                </span>
              </div>
            </div>

            {/* Quick Header Price & Direct Select Room CTA */}
            <div className="bg-slate-50 border border-slate-200 rounded-2xl p-4 min-w-[260px] text-right shrink-0">
              <span className="text-[10px] uppercase font-bold text-slate-400 block">
                Starting from
              </span>
              <div className="flex items-baseline justify-end gap-1.5">
                <span className="text-slate-400 line-through text-xs font-semibold">
                  {formatINR((hotel.startingPrice || 2499) * 1.35)}
                </span>
                <span className="text-2xl font-black text-[#17428B]">
                  {formatINR(hotel.startingPrice || 2499)}
                </span>
                <span className="text-xs text-slate-500 font-medium">/ night</span>
              </div>
              <span className="text-[11px] text-slate-500 block mb-3">+ taxes & fees</span>

              <button
                onClick={() => scrollToSection("rooms", "rooms")}
                className="w-full py-2.5 rounded-xl fab-btn-primary text-xs font-bold uppercase tracking-wider shadow-sm hover:shadow-md cursor-pointer transition-all"
              >
                Select Room
              </button>
            </div>
          </div>
        </div>
      </div>

      {/* Photo Gallery Grid - Exact FabHotels 1 Large + 4 Small Grid */}
      <div className="max-w-7xl mx-auto px-4 sm:px-8">
        <div className="relative rounded-2xl overflow-hidden border border-slate-200 shadow-sm bg-slate-100 h-[260px] sm:h-[340px] md:h-[430px]">
          <div className="grid grid-cols-1 md:grid-cols-4 gap-2 h-full">
            {/* Main Primary Image (Takes full width on mobile, 50% on desktop) */}
            <div
              onClick={() => setGalleryModalOpen(true)}
              className="md:col-span-2 relative h-full overflow-hidden cursor-pointer group"
            >
              <Image
                src={photos[0]?.url || "https://images.unsplash.com/photo-1566073771259-6a8506099945"}
                alt={hotel.name}
                fill
                priority
                className="object-cover group-hover:scale-105 transition-transform duration-500"
              />
              <div className="absolute inset-0 bg-black/10 group-hover:bg-black/0 transition-colors" />
            </div>

            {/* 2x2 Grid of 4 Smaller Photos on Right (Visible on tablet & desktop) */}
            <div className="hidden md:grid md:col-span-2 grid-cols-2 gap-2 h-full">
              {photos.slice(1, 5).map((p: any, idx: number) => (
                <div
                  key={idx}
                  onClick={() => {
                    setSelectedPhotoIndex(idx + 1);
                    setGalleryModalOpen(true);
                  }}
                  className="relative h-full overflow-hidden cursor-pointer group bg-slate-200"
                >
                  <Image
                    src={p.url}
                    alt={p.alt || `Photo ${idx + 2}`}
                    fill
                    className="object-cover group-hover:scale-105 transition-transform duration-500"
                  />
                  <div className="absolute inset-0 bg-black/10 group-hover:bg-black/0 transition-colors" />
                </div>
              ))}
            </div>
          </div>

          {/* "View All Photos" Button */}
          <button
            onClick={() => setGalleryModalOpen(true)}
            className="absolute bottom-3 sm:bottom-4 right-3 sm:right-4 bg-white/95 hover:bg-white text-slate-800 font-bold text-xs px-3 sm:px-3.5 py-1.5 sm:py-2 rounded-xl shadow-lg border border-slate-200 flex items-center gap-1.5 transition-all cursor-pointer backdrop-blur-sm"
          >
            <Camera className="w-4 h-4 text-[#17428B]" />
            <span>View All Photos ({photos.length})</span>
          </button>
        </div>
      </div>

      {/* Sticky Secondary Navigation Tabs (Matching Image 1) */}
      <div className="sticky top-[52px] sm:top-[69px] z-30 bg-white border-y border-slate-200 shadow-sm">
        <div className="max-w-7xl mx-auto px-4 sm:px-8 flex items-center gap-4 sm:gap-6 overflow-x-auto no-scrollbar text-xs font-bold text-slate-600">
          <button
            onClick={() => scrollToSection("overview", "overview")}
            className={`py-3.5 border-b-2 transition-colors cursor-pointer shrink-0 ${
              activeTab === "overview"
                ? "border-[#17428B] text-[#17428B]"
                : "border-transparent hover:text-slate-900"
            }`}
          >
            Overview
          </button>
          <button
            onClick={() => scrollToSection("rooms", "rooms")}
            className={`py-3.5 border-b-2 transition-colors cursor-pointer shrink-0 ${
              activeTab === "rooms"
                ? "border-[#17428B] text-[#17428B]"
                : "border-transparent hover:text-slate-900"
            }`}
          >
            Room Types ({rooms.length})
          </button>
          <button
            onClick={() => scrollToSection("about-hotel", "about-hotel")}
            className={`py-3.5 border-b-2 transition-colors cursor-pointer shrink-0 ${
              activeTab === "about-hotel"
                ? "border-[#17428B] text-[#17428B]"
                : "border-transparent hover:text-slate-900"
            }`}
          >
            About Hotel & Amenities
          </button>
          <button
            onClick={() => scrollToSection("location", "location")}
            className={`py-3.5 border-b-2 transition-colors cursor-pointer shrink-0 ${
              activeTab === "location"
                ? "border-[#17428B] text-[#17428B]"
                : "border-transparent hover:text-slate-900"
            }`}
          >
            Location & Distances
          </button>
          <button
            onClick={() => scrollToSection("nearby", "nearby")}
            className={`py-3.5 border-b-2 transition-colors cursor-pointer shrink-0 ${
              activeTab === "nearby"
                ? "border-[#17428B] text-[#17428B]"
                : "border-transparent hover:text-slate-900"
            }`}
          >
            Nearby Hotels
          </button>
        </div>
      </div>

      {/* Main Hotel Body: Rooms Table & Right Sidebar */}
      <div className="max-w-7xl mx-auto px-4 sm:px-8">
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8 items-start">
          {/* Left 2 Cols: Room Table, Overview, Amenities, Location */}
          <div className="lg:col-span-2 space-y-10">
            {/* 1. ROOMS SELECTION TABLE (EXACT LAYOUT FROM IMAGE 1) */}
            <div id="rooms" className="space-y-4 pt-2">
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                <div>
                  <h2 className="text-xl sm:text-2xl font-black text-slate-900">
                    Select Your Room
                  </h2>
                  <p className="text-xs text-slate-500 mt-0.5">
                    Choose from verified clean suites. Pay at hotel check-in.
                  </p>
                </div>

                {/* Stay Type Toggle (Overnight vs Hourly) */}
                <div className="flex items-center gap-1.5 p-1 bg-slate-100 rounded-xl border border-slate-200">
                  <button
                    type="button"
                    onClick={() => setStayType("night")}
                    className={`px-3 py-1.5 rounded-lg text-xs font-bold transition-all cursor-pointer ${
                      stayType === "night"
                        ? "bg-[#17428B] text-white shadow-sm"
                        : "text-slate-600 hover:text-slate-900"
                    }`}
                  >
                    🌙 Night Stay
                  </button>
                  <button
                    type="button"
                    onClick={() => setStayType("hourly")}
                    className={`px-3 py-1.5 rounded-lg text-xs font-bold transition-all cursor-pointer flex items-center gap-1 ${
                      stayType === "hourly"
                        ? "bg-[#17428B] text-white shadow-sm"
                        : "text-amber-900 bg-amber-100/60 hover:bg-amber-100"
                    }`}
                  >
                    <Clock className="w-3 h-3 text-amber-500" />
                    <span>⏱️ Hourly Stay</span>
                  </button>
                </div>
              </div>

              {/* Hourly Duration Selector Bar */}
              {stayType === "hourly" && (
                <div className="bg-amber-50/80 border border-amber-200 p-3 rounded-xl flex flex-wrap items-center justify-between gap-2 text-xs animate-in fade-in duration-150">
                  <div className="flex items-center gap-1.5 font-bold text-amber-950">
                    <Clock className="w-4 h-4 text-amber-600" />
                    <span>Choose Duration:</span>
                  </div>
                  <div className="flex flex-wrap items-center gap-1.5">
                    {[3, 4, 5, 6, 12].map((h) => (
                      <button
                        key={h}
                        type="button"
                        onClick={() => setSelectedHours(h)}
                        className={`px-3 py-1 rounded-lg font-bold transition-all cursor-pointer text-xs ${
                          selectedHours === h
                            ? "bg-[#17428B] text-white shadow-sm"
                            : "bg-white text-slate-700 border border-amber-200 hover:bg-amber-100"
                        }`}
                      >
                        {h} Hours
                      </button>
                    ))}
                  </div>
                </div>
              )}

              {/* Room Table Container */}
              <div className="bg-white border border-slate-200 rounded-2xl overflow-hidden shadow-sm">
                {/* Table Header Row */}
                <div className="hidden sm:grid grid-cols-12 bg-slate-50 border-b border-slate-200 py-3 px-5 text-[11px] font-bold uppercase tracking-wider text-slate-500">
                  <div className="col-span-5">Room Type</div>
                  <div className="col-span-4">Room Options</div>
                  <div className="col-span-3 text-right">Today&apos;s Price</div>
                </div>

                {/* Table Body Rows */}
                <div className="divide-y divide-slate-100">
                  {rooms.length === 0 ? (
                    <div className="p-8 text-center text-xs text-slate-500">
                      Room tariffs currently being refreshed. Please call concierge helpline directly.
                    </div>
                  ) : (
                    rooms.map((room: any) => {
                      const roomPhoto =
                        room.photos?.[0] ||
                        photos[0]?.url ||
                        "https://images.unsplash.com/photo-1590490360182-c33d57733427?auto=format&fit=crop&w=600&q=80";

                      const getHourlyRate = (r: any, h: number) => {
                        if (r.hourlyPrices) {
                          if (h === 3 && r.hourlyPrices.hours3) return r.hourlyPrices.hours3;
                          if (h === 4 && r.hourlyPrices.hours4) return r.hourlyPrices.hours4;
                          if (h === 5 && r.hourlyPrices.hours5) return r.hourlyPrices.hours5;
                          if (h === 6 && r.hourlyPrices.hours6) return r.hourlyPrices.hours6;
                          if (h === 12 && r.hourlyPrices.hours12) return r.hourlyPrices.hours12;
                        }
                        if (h === 3) return Math.round(r.basePrice * 0.45);
                        if (h === 4) return Math.round(r.basePrice * 0.55);
                        if (h === 5) return Math.round(r.basePrice * 0.65);
                        if (h === 6) return Math.round(r.basePrice * 0.75);
                        if (h === 12) return Math.round(r.basePrice * 0.88);
                        return Math.round(r.basePrice * 0.5);
                      };

                      const currentPrice = stayType === "hourly" ? getHourlyRate(room, selectedHours) : room.basePrice;
                      const originalPrice = Math.round(currentPrice * 1.3);

                      return (
                        <div
                          key={room._id.toString()}
                          className="p-5 grid grid-cols-1 sm:grid-cols-12 gap-4 items-center hover:bg-slate-50/50 transition-colors"
                        >
                          {/* Col 1: Room Details */}
                          <div className="sm:col-span-5 space-y-2">
                            <div className="flex items-center justify-between">
                              <h3 className="font-bold text-slate-900 text-base">
                                {room.name}
                              </h3>
                              <span className="sm:hidden text-[10px] font-bold text-rose-600 bg-rose-50 px-2 py-0.5 rounded">
                                Few rooms left
                              </span>
                            </div>

                            <span className="hidden sm:inline-block text-[10px] font-bold text-rose-600 bg-rose-50 px-2 py-0.5 rounded border border-rose-100">
                              Few rooms left
                            </span>

                            <div className="flex gap-3">
                              <div
                                onClick={() => setGalleryModalOpen(true)}
                                className="relative w-28 h-20 rounded-lg overflow-hidden shrink-0 border border-slate-200 bg-slate-100 cursor-pointer group"
                              >
                                <Image
                                  src={roomPhoto}
                                  alt={room.name}
                                  fill
                                  className="object-cover group-hover:scale-105 transition-transform"
                                />
                                <div className="absolute inset-0 bg-black/20 flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity">
                                  <Maximize2 className="w-4 h-4 text-white" />
                                </div>
                              </div>

                              <div className="space-y-1 text-xs text-slate-600 font-medium">
                                <div className="flex items-center gap-1.5">
                                  <BedDouble className="w-3.5 h-3.5 text-[#17428B]" />
                                  <span>{room.bedType || "1 Double Bed"}</span>
                                </div>
                                <div className="flex items-center gap-1.5">
                                  <Users className="w-3.5 h-3.5 text-[#17428B]" />
                                  <span>Up to {room.maxGuests || 2} Guests</span>
                                </div>
                                <div className="flex items-center gap-1.5">
                                  <Wind className="w-3.5 h-3.5 text-[#17428B]" />
                                  <span>Air Conditioning ({room.sizeSqft || 160} sq.ft)</span>
                                </div>
                              </div>
                            </div>
                          </div>

                          {/* Col 2: Room Options */}
                          <div className="sm:col-span-4 space-y-2 text-xs">
                            <div className="space-y-1">
                              <div className="font-bold text-slate-800">Room Only</div>
                              <div className="flex items-center gap-1.5 text-[#00A251] font-semibold">
                                <Check className="w-3.5 h-3.5" />
                                <span>Free Cancellation</span>
                              </div>
                              <div className="flex items-center gap-1.5 text-slate-500">
                                <Coffee className="w-3.5 h-3.5 text-slate-400" />
                                <span>
                                  {room.mealPlans?.length > 0
                                    ? room.mealPlans.join(", ")
                                    : "Breakfast available at ₹250"}
                                </span>
                              </div>
                            </div>
                          </div>

                          {/* Col 3: Today's Price & CTA Button */}
                          <div className="sm:col-span-3 sm:text-right space-y-2 pt-2 sm:pt-0 border-t sm:border-t-0 border-slate-100">
                            <div>
                              <div className="flex items-baseline sm:justify-end gap-1.5">
                                <span className="text-slate-400 line-through text-xs font-medium">
                                  {formatINR(originalPrice)}
                                </span>
                                <span className="text-2xl font-black text-[#17428B]">
                                  {formatINR(currentPrice)}
                                </span>
                              </div>
                              <span className="text-[10px] text-slate-500 block">
                                + {room.taxesPercent || 12}% taxes &bull; {stayType === "hourly" ? `for ${selectedHours} Hours` : "per night"}
                              </span>
                            </div>

                            <button
                              onClick={() => setActiveBookingRoom(room)}
                              className="w-full sm:w-auto px-5 py-2 rounded-xl bg-[#17428B] hover:bg-[#102C5E] text-white transition-all text-xs font-bold uppercase tracking-wider cursor-pointer shadow-sm flex items-center justify-center gap-1.5"
                            >
                              <span>{stayType === "hourly" ? `Book ${selectedHours}h Stay` : "Select Room"}</span>
                            </button>
                          </div>
                        </div>
                      );
                    })
                  )}
                </div>
              </div>
            </div>

            {/* 2. ABOUT THIS HOTEL SECTION (IMAGE 1) */}
            <div id="about-hotel" className="bg-white border border-slate-200 p-6 sm:p-8 rounded-2xl space-y-6 shadow-sm">
              <div className="space-y-2">
                <h2 className="text-xl font-bold text-slate-900">
                  About {hotel.name}
                </h2>
                <p className="text-xs sm:text-sm text-slate-600 leading-relaxed">
                  {showFullDesc
                    ? hotel.fullDescription || hotel.shortDescription
                    : `${hotel.shortDescription} `}
                  <button
                    onClick={() => setShowFullDesc(!showFullDesc)}
                    className="text-[#17428B] font-bold hover:underline ml-1 cursor-pointer"
                  >
                    {showFullDesc ? "Read less" : "Read more"}
                  </button>
                </p>
              </div>

              {/* Popular Amenities Icons Grid */}
              <div className="space-y-3 pt-3 border-t border-slate-100">
                <h3 className="text-xs font-bold uppercase tracking-wider text-slate-400">
                  Popular Amenities
                </h3>
                <div className="grid grid-cols-2 sm:grid-cols-3 gap-3">
                  {hotel.amenities?.map((amenity: string) => (
                    <div
                      key={amenity}
                      className="flex items-center gap-2 p-2.5 rounded-xl bg-slate-50 border border-slate-200 text-xs font-medium text-slate-700"
                    >
                      <CheckCircle className="w-4 h-4 text-[#00A251] shrink-0" />
                      <span>{amenity}</span>
                    </div>
                  ))}
                </div>
              </div>

              {/* Policies & Rules */}
              <div className="space-y-3 pt-3 border-t border-slate-100">
                <h3 className="text-xs font-bold uppercase tracking-wider text-slate-400">
                  Hotel Policies & House Rules
                </h3>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-xs text-slate-700">
                  <div className="p-3 bg-slate-50 border border-slate-200 rounded-xl space-y-1">
                    <span className="font-bold text-slate-900 block">Check-in: 12:00 PM</span>
                    <span className="font-bold text-slate-900 block">Check-out: 11:00 AM</span>
                  </div>
                  <div className="p-3 bg-slate-50 border border-slate-200 rounded-xl space-y-1">
                    <span className="font-bold text-slate-900 block">ID Proof & Couple Friendly</span>
                    <p className="text-slate-600">
                      Unmarried couples holding Indian Gov ID (Aadhaar, Passport, Voter ID) are warmly welcomed. PAN card not accepted.
                    </p>
                  </div>
                </div>
              </div>
            </div>

            {/* 3. LOCATION & CATEGORIZED LANDMARKS (EXACT LAYOUT FROM IMAGE 1) */}
            <div id="location" className="bg-white border border-slate-200 p-6 sm:p-8 rounded-2xl space-y-6 shadow-sm">
              <div>
                <h2 className="text-xl font-bold text-slate-900">
                  Location & Nearby Landmarks
                </h2>
                <p className="text-xs text-slate-500 mt-0.5">
                  Convenient access across Mumbai transit hubs, corporate districts, and attractions.
                </p>
              </div>

              {/* 3 Categorized Landmark Columns */}
              <div className="grid grid-cols-1 md:grid-cols-3 gap-6 text-xs">
                {/* Transit */}
                <div className="space-y-3">
                  <div className="flex items-center gap-1.5 font-bold text-slate-900 pb-2 border-b border-slate-100">
                    <Navigation className="w-4 h-4 text-[#17428B]" />
                    <span>Transit & Commute</span>
                  </div>
                  <div className="space-y-2 text-slate-600">
                    {transitLandmarks.map((item) => (
                      <div key={item.name} className="flex justify-between items-start gap-2">
                        <span>{item.name}</span>
                        <span className="font-bold text-slate-900 shrink-0">{item.distance}</span>
                      </div>
                    ))}
                  </div>
                </div>

                {/* Attractions */}
                <div className="space-y-3">
                  <div className="flex items-center gap-1.5 font-bold text-slate-900 pb-2 border-b border-slate-100">
                    <Sparkles className="w-4 h-4 text-[#17428B]" />
                    <span>Attractions & Sights</span>
                  </div>
                  <div className="space-y-2 text-slate-600">
                    {attractionLandmarks.map((item) => (
                      <div key={item.name} className="flex justify-between items-start gap-2">
                        <span>{item.name}</span>
                        <span className="font-bold text-slate-900 shrink-0">{item.distance}</span>
                      </div>
                    ))}
                  </div>
                </div>

                {/* Corporate & Institutes */}
                <div className="space-y-3">
                  <div className="flex items-center gap-1.5 font-bold text-slate-900 pb-2 border-b border-slate-100">
                    <MapPin className="w-4 h-4 text-[#17428B]" />
                    <span>Institutes & Corporate</span>
                  </div>
                  <div className="space-y-2 text-slate-600">
                    {corporateLandmarks.map((item) => (
                      <div key={item.name} className="flex justify-between items-start gap-2">
                        <span>{item.name}</span>
                        <span className="font-bold text-slate-900 shrink-0">{item.distance}</span>
                      </div>
                    ))}
                  </div>
                </div>
              </div>

              {/* Map Preview Container */}
              <div className="relative h-48 rounded-xl overflow-hidden border border-slate-200 bg-slate-100 flex items-center justify-center">
                <div className="absolute inset-0 bg-blue-50/50 flex flex-col items-center justify-center gap-2 p-4 text-center">
                  <MapPin className="w-8 h-8 text-[#17428B] animate-bounce" />
                  <div className="font-bold text-slate-900 text-sm">{hotel.name}</div>
                  <span className="text-xs text-slate-500 max-w-sm">{hotel.address}</span>
                  <a
                    href={`https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(`${hotel.name} ${hotel.address}`)}`}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="mt-1 px-4 py-1.5 rounded-lg bg-white border border-slate-300 text-xs font-bold text-[#17428B] hover:bg-slate-50 shadow-sm"
                  >
                    Open in Google Maps &rarr;
                  </a>
                </div>
              </div>
            </div>

            {/* 4. OTHER HOTELS NEARBY (MATCHING IMAGE 1 BOTTOM) */}
            <div id="nearby" className="space-y-4">
              <h2 className="text-xl font-bold text-slate-900">
                Other Hotels Nearby
              </h2>

              <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                {similarHotels.slice(0, 3).map((h: any) => {
                  const cover =
                    h.photos?.[0]?.url ||
                    "https://images.unsplash.com/photo-1566073771259-6a8506099945?auto=format&fit=crop&w=600&q=80";

                  return (
                    <div
                      key={h._id.toString()}
                      className="bg-white border border-slate-200 rounded-xl overflow-hidden shadow-sm hover:shadow-md transition-all flex flex-col justify-between"
                    >
                      <div className="relative h-36 w-full overflow-hidden bg-slate-100">
                        <Image
                          src={cover}
                          alt={h.name}
                          fill
                          className="object-cover"
                        />
                        <div className="absolute top-2 left-2 bg-[#00A251] text-white px-2 py-0.5 rounded text-[10px] font-bold">
                          ★ {h.avgRating || 4.0} / 5
                        </div>
                      </div>

                      <div className="p-3.5 space-y-2 flex-1 flex flex-col justify-between">
                        <div>
                          <h4 className="font-bold text-slate-900 text-sm line-clamp-1">
                            {h.name}
                          </h4>
                          <span className="text-[11px] text-slate-500 block truncate">
                            {h.address}
                          </span>
                        </div>

                        <div className="pt-2 border-t border-slate-100 flex items-center justify-between">
                          <div>
                            <span className="text-[9px] uppercase font-bold text-slate-400 block">
                              From
                            </span>
                            <span className="text-base font-black text-[#17428B]">
                              {formatINR(h.startingPrice || 2499)}
                            </span>
                          </div>

                          <Link
                            href={`/hotel/${h.slug}`}
                            className="fab-btn-accent px-3 py-1.5 rounded-lg text-xs font-bold text-slate-950 shadow-sm"
                          >
                            View Details
                          </Link>
                        </div>
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
          </div>

          {/* Right 1 Col: Sticky Concierge Booking Card */}
          <div className="lg:col-span-1">
            <div className="bg-white border border-slate-200 p-6 rounded-2xl space-y-6 sticky top-28 shadow-xl">
              <div>
                <span className="text-[11px] uppercase font-bold tracking-wider text-[#17428B] block">
                  Best Rate Guaranteed
                </span>
                <div className="flex items-baseline gap-1 mt-1">
                  <span className="text-3xl font-black text-[#17428B]">
                    {formatINR(hotel.startingPrice || 2499)}
                  </span>
                  <span className="text-xs text-slate-500">/ night</span>
                </div>
                <span className="text-xs text-slate-500 block mt-0.5">
                  Includes free cancellation &bull; Pay at hotel
                </span>
              </div>

              {/* Direct Select Room & Call Helpline Action Buttons */}
              <div className="space-y-3 pt-1">
                <button
                  onClick={() => scrollToSection("rooms", "rooms")}
                  className="w-full py-3.5 rounded-xl fab-btn-primary text-xs font-bold uppercase tracking-wider flex items-center justify-center gap-2 shadow-md cursor-pointer"
                >
                  <span>Select Room</span>
                  <ArrowRight className="w-4 h-4" />
                </button>

                <a
                  href={`tel:${hotline.replace(/\s+/g, "")}`}
                  className="w-full py-3 rounded-xl fab-btn-accent text-xs font-black uppercase tracking-wider flex items-center justify-center gap-2 shadow-sm"
                >
                  <Phone className="w-4 h-4 text-slate-950" />
                  <span>Call to Book: {hotline}</span>
                </a>

                <a
                  href={`https://wa.me/${whatsapp}?text=Hi,%20I%20am%20interested%20in%20booking%20${encodeURIComponent(hotel.name)}`}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="w-full py-2.5 rounded-xl bg-[#00A251] hover:bg-[#008744] text-white text-xs font-bold uppercase tracking-wider flex items-center justify-center gap-2 shadow-sm"
                >
                  <MessageCircle className="w-4 h-4" />
                  <span>WhatsApp Concierge</span>
                </a>
              </div>

              {/* Value list */}
              <div className="space-y-2.5 pt-4 border-t border-slate-100 text-xs text-slate-700">
                <div className="flex items-center gap-2 font-medium">
                  <ShieldCheck className="w-4 h-4 text-[#00A251] shrink-0" />
                  <span>Zero Advance Payment &bull; Pay at Check-In</span>
                </div>
                <div className="flex items-center gap-2 font-medium">
                  <CheckCircle className="w-4 h-4 text-[#00A251] shrink-0" />
                  <span>Verified Couple Friendly with Indian Gov ID</span>
                </div>
                <div className="flex items-center gap-2 font-medium">
                  <Clock className="w-4 h-4 text-[#17428B] shrink-0" />
                  <span>100% Manual Phone Confirmation Guarantee</span>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* FULLSCREEN PHOTO GALLERY MODAL (EXACT FABHOTELS LAYOUT FROM IMAGE 2) */}
      {galleryModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/85 backdrop-blur-md p-4 animate-in fade-in duration-200">
          <div className="bg-white rounded-2xl w-full max-w-5xl max-h-[90vh] flex flex-col overflow-hidden shadow-2xl">
            {/* Modal Header */}
            <div className="p-4 sm:p-5 border-b border-slate-200 flex items-center justify-between">
              <div>
                <h3 className="font-bold text-slate-900 text-lg">
                  {hotel.name} &mdash; Photos
                </h3>
                <span className="text-xs text-slate-500">
                  {photos.length} verified real property photos
                </span>
              </div>

              <button
                onClick={() => setGalleryModalOpen(false)}
                className="p-2 rounded-xl text-slate-400 hover:text-slate-800 hover:bg-slate-100 transition-colors cursor-pointer"
              >
                <X className="w-6 h-6" />
              </button>
            </div>

            {/* Filter Tabs (All, Rooms, Bathroom, Exterior) */}
            <div className="px-5 py-2.5 bg-slate-50 border-b border-slate-200 flex items-center gap-2 overflow-x-auto text-xs font-bold">
              {["all", "rooms", "bathroom", "exterior", "reception"].map((tab) => (
                <button
                  key={tab}
                  onClick={() => setActiveGalleryTab(tab)}
                  className={`px-3.5 py-1.5 rounded-lg capitalize transition-colors cursor-pointer ${
                    activeGalleryTab === tab
                      ? "bg-[#17428B] text-white shadow-sm"
                      : "bg-white text-slate-600 hover:bg-slate-200 border border-slate-200"
                  }`}
                >
                  {tab}
                </button>
              ))}
            </div>

            {/* Photo Grid */}
            <div className="p-5 overflow-y-auto grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 gap-3 flex-1">
              {photos.map((p: any, idx: number) => (
                <div
                  key={idx}
                  className="relative h-44 rounded-xl overflow-hidden border border-slate-200 bg-slate-100 group"
                >
                  <Image
                    src={p.url}
                    alt={p.alt || `Photo ${idx + 1}`}
                    fill
                    className="object-cover group-hover:scale-105 transition-transform duration-300"
                  />
                </div>
              ))}
            </div>
          </div>
        </div>
      )}

      {/* Sticky Mobile Booking CTA Bar (Visible only on mobile/tablet) */}
      <div className="lg:hidden fixed bottom-0 left-0 right-0 z-40 bg-white/95 backdrop-blur-md border-t border-slate-200 px-4 pt-2.5 pb-[max(0.625rem,env(safe-area-inset-bottom))] shadow-2xl flex items-center justify-between gap-3">
        <div>
          <span className="text-[10px] uppercase font-bold text-slate-400 block">
            Starting Rate
          </span>
          <div className="flex items-baseline gap-1">
            <span className="text-xl font-black text-[#17428B]">
              {formatINR(hotel.startingPrice || 2499)}
            </span>
            <span className="text-[11px] text-slate-500 font-medium">/ night</span>
          </div>
        </div>

        <div className="flex items-center gap-2">
          <a
            href={`tel:${hotline.replace(/\s+/g, "")}`}
            className="p-2.5 rounded-xl bg-blue-50 text-[#17428B] border border-blue-200 hover:bg-blue-100 transition-colors"
            title="Call Concierge"
          >
            <Phone className="w-4 h-4" />
          </a>
          <button
            type="button"
            onClick={() => scrollToSection("rooms", "rooms")}
            className="fab-btn-primary px-4 sm:px-5 py-2.5 rounded-xl text-xs font-bold uppercase tracking-wider shadow-md active:scale-95 transition-transform cursor-pointer"
          >
            Select Room &rarr;
          </button>
        </div>
      </div>

      {/* Booking Modal */}
      {activeBookingRoom && (
        <BookingModal
          hotel={hotel}
          room={activeBookingRoom}
          initialStayType={stayType}
          initialHours={selectedHours}
          onClose={() => setActiveBookingRoom(null)}
        />
      )}
    </div>
  );
}

export default HotelDetailClient;
