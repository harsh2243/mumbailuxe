import Link from "next/link";
import Image from "next/image";
import connectDB from "@/lib/mongodb";
import Area from "@/models/Area";
import Hotel from "@/models/Hotel";

export const dynamic = "force-dynamic";
import { formatINR } from "@/lib/utils";
import HomeHeroSearch from "@/components/home/HomeHeroSearch";
import HomeSubcityDirectory from "@/components/home/HomeSubcityDirectory";
import {
  MapPin,
  Calendar,
  Search,
  Star,
  Phone,
  MessageCircle,
  Sparkles,
  CheckCircle,
  ArrowRight,
  Clock,
  Shield,
  Award,
  Building2,
} from "lucide-react";

// Top 10 Curated Mumbai Hotel Hubs for Homepage Showcase
const TOP_10_MUMBAI_HUBS = [
  {
    name: "Andheri East",
    slug: "andheri-east",
    subcity: "Western Suburbs",
    heroImage: "https://images.unsplash.com/photo-1570168007204-dfb528c6958f?auto=format&fit=crop&w=800&q=80",
    tagline: "5 mins from Airport T2 & Metro Line 1/7",
    badge: "Airport Hub",
    defaultStays: "18+ Stays",
  },
  {
    name: "Bandra West",
    slug: "bandra-west",
    subcity: "Western Suburbs",
    heroImage: "https://images.unsplash.com/photo-1566073771259-6a8506099945?auto=format&fit=crop&w=800&q=80",
    tagline: "Queen of Suburbs & Coastal Promenade",
    badge: "Coastal Luxury",
    defaultStays: "12+ Stays",
  },
  {
    name: "BKC",
    slug: "bkc",
    subcity: "Western Suburbs",
    heroImage: "https://images.unsplash.com/photo-1542314831-068cd1dbfeeb?auto=format&fit=crop&w=800&q=80",
    tagline: "Jio World & US Consulate Corporate District",
    badge: "Financial Capital",
    defaultStays: "15+ Stays",
  },
  {
    name: "Juhu Beach",
    slug: "juhu",
    subcity: "Western Suburbs",
    heroImage: "https://images.unsplash.com/photo-1582719478250-c89cae4dc85b?auto=format&fit=crop&w=800&q=80",
    tagline: "Beachfront Stays & Celebrity Enclave",
    badge: "Beachfront",
    defaultStays: "10+ Stays",
  },
  {
    name: "Colaba",
    slug: "colaba",
    subcity: "South Mumbai",
    heroImage: "https://images.unsplash.com/photo-1520250497591-112f2f40a3f4?auto=format&fit=crop&w=800&q=80",
    tagline: "Heritage Manor Stays near Gateway of India",
    badge: "Heritage",
    defaultStays: "9+ Stays",
  },
  {
    name: "Marine Drive",
    slug: "marine-lines",
    subcity: "South Mumbai",
    heroImage: "https://images.unsplash.com/photo-1512917774080-9991f1c4c750?auto=format&fit=crop&w=800&q=80",
    tagline: "Queen's Necklace Promenade & Sea Views",
    badge: "Sea Facing",
    defaultStays: "8+ Stays",
  },
  {
    name: "Powai",
    slug: "powai",
    subcity: "Eastern Suburbs",
    heroImage: "https://images.unsplash.com/photo-1571896349842-33c89424de2d?auto=format&fit=crop&w=800&q=80",
    tagline: "Lakeside Serenity & Hiranandani Tech Hub",
    badge: "Lakeside",
    defaultStays: "11+ Stays",
  },
  {
    name: "Worli & Lower Parel",
    slug: "worli",
    subcity: "Central Mumbai",
    heroImage: "https://images.unsplash.com/photo-1568084680786-a84f91d1153c?auto=format&fit=crop&w=800&q=80",
    tagline: "Sea Link Views & Palladium High Street",
    badge: "High Street",
    defaultStays: "10+ Stays",
  },
  {
    name: "Goregaon (NESCO)",
    slug: "goregaon-east",
    subcity: "Western Suburbs",
    heroImage: "https://images.unsplash.com/photo-1584132967334-10e028bd69f7?auto=format&fit=crop&w=800&q=80",
    tagline: "Exhibition Centre & IT Corporate Parks",
    badge: "Exhibitions",
    defaultStays: "14+ Stays",
  },
  {
    name: "Thane West",
    slug: "thane-west",
    subcity: "Thane & Extended MMR",
    heroImage: "https://images.unsplash.com/photo-1564501049412-61c2a3083791?auto=format&fit=crop&w=800&q=80",
    tagline: "Viviana Mall & Business Park Corridor",
    badge: "MMR Hub",
    defaultStays: "12+ Stays",
  },
];

export default async function HomePage() {
  let dbHubs: any[] = [];
  let featuredHotels: any[] = [];

  try {
    await connectDB();
    dbHubs = await Area.find({
      slug: { $in: TOP_10_MUMBAI_HUBS.map((h) => h.slug) },
    }).lean();

    featuredHotels = await Hotel.find({
      status: "published",
      verificationStatus: { $ne: "pending_verification" },
    })
      .populate("areaId", "name slug")
      .sort({ avgRating: -1 })
      .limit(6)
      .lean();
  } catch {
    // Graceful fallback
  }

  // Merge top 10 curated hubs with DB records for accurate stay counts and details
  const popularHubs = TOP_10_MUMBAI_HUBS.map((hub) => {
    const matched = dbHubs.find((d: any) => d.slug === hub.slug);
    return {
      ...hub,
      hotelCount: matched?.hotelCount
        ? `${matched.hotelCount} Stays`
        : hub.defaultStays,
    };
  });

  const hotline = process.env.NEXT_PUBLIC_HOTLINE_PHONE || "+91 98200 12345";
  const whatsapp = process.env.NEXT_PUBLIC_WHATSAPP_PHONE || "+919820012345";

  return (
    <div className="w-full space-y-14 lg:space-y-18 pb-16">
      {/* 1. HERO SECTION - FABHOTELS ROYAL BLUE WITH CLEAN WHITE SEARCH CONTAINER */}
      <section className="relative bg-gradient-to-r from-[#102C5E] via-[#17428B] to-[#1E40AF] text-white pt-8 sm:pt-12 pb-14 sm:pb-20 px-3 sm:px-8 overflow-hidden">
        {/* Subtle background texture overlay */}
        <div className="absolute inset-0 -z-10 opacity-10 mix-blend-overlay">
          <Image
            src="https://images.unsplash.com/photo-1566073771259-6a8506099945?auto=format&fit=crop&w=1920&q=85"
            alt="Mumbai Skyline"
            fill
            priority
            className="object-cover"
          />
        </div>

        <div className="max-w-6xl w-full mx-auto text-center space-y-4 sm:space-y-6 relative z-10">
          {/* Trust Badge */}
          <div className="inline-flex items-center gap-1.5 sm:gap-2 px-3 py-1.5 rounded-full bg-white/15 border border-white/20 text-[#FBBF24] text-[11px] sm:text-sm font-bold shadow-sm">
            <Sparkles className="w-3.5 h-3.5 shrink-0" />
            <span>Handpicked Mumbai Hotels &bull; Pay at Hotel &bull; 100% Phone Confirmed</span>
          </div>

          {/* Main Title */}
          <div className="space-y-2 max-w-4xl mx-auto">
            <h1 className="text-2xl sm:text-4xl md:text-5xl lg:text-6xl font-black tracking-tight leading-tight">
              Book Verified Hotels in Mumbai
            </h1>
            <p className="text-xs sm:text-base text-blue-100 font-normal max-w-2xl mx-auto leading-relaxed">
              From transit suites near Mumbai Airport T2 to seaside stays in Juhu and corporate rooms in BKC. Every booking is confirmed directly with the hotel manager.
            </p>
          </div>

          {/* FabHotels Signature Floating White Search Bar */}
          <HomeHeroSearch
            areas={popularHubs.map((a) => ({
              name: a.name,
              slug: a.slug,
            }))}
          />

          {/* Quick Call to Book Badge */}
          <div className="flex flex-col sm:flex-row items-center justify-center gap-2.5 sm:gap-4 pt-2">
            <span className="text-xs text-blue-100">Need instant help booking?</span>
            <div className="flex flex-wrap items-center justify-center gap-2">
              <a
                href={`tel:${hotline.replace(/\s+/g, "")}`}
                className="inline-flex items-center gap-2 text-xs font-bold text-slate-900 bg-[#FBBF24] hover:bg-[#F59E0B] px-4 py-2 rounded-full shadow-md transition-all"
              >
                <Phone className="w-3.5 h-3.5 text-slate-950 shrink-0" />
                <span>Call Concierge: {hotline}</span>
              </a>
              <a
                href={`https://wa.me/${whatsapp}?text=Hi,%20I%20am%20looking%20for%20a%20hotel%20booking%20in%20Mumbai`}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-1.5 text-xs font-bold text-white bg-[#00A251] hover:bg-[#008744] px-4 py-2 rounded-full shadow-md"
              >
                <MessageCircle className="w-3.5 h-3.5 shrink-0" />
                <span>WhatsApp Booking</span>
              </a>
            </div>
          </div>
        </div>
      </section>

      {/* 2. POPULAR HOTEL HUBS IN MUMBAI - EXACTLY TOP 10 CURATED DESTINATIONS */}
      <section className="max-w-7xl mx-auto px-4 sm:px-8">
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 mb-6">
          <div>
            <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-blue-100 text-[#17428B] text-xs font-bold mb-2">
              <MapPin className="w-3.5 h-3.5" />
              <span>Top 10 Mumbai Destinations</span>
            </div>
            <h2 className="text-2xl sm:text-3xl font-black text-slate-900 tracking-tight">
              Popular Hotel Hubs in Mumbai
            </h2>
            <p className="text-xs sm:text-sm text-slate-600 mt-1 max-w-xl">
              Most requested neighborhoods for leisure, business, medical visits, and airport transit stays.
            </p>
          </div>
          <Link
            href="/hotels-in-mumbai"
            className="text-xs font-bold text-[#17428B] hover:text-[#102C5E] flex items-center gap-1 shrink-0 self-start md:self-auto"
          >
            <span>View All Mumbai Hotels</span>
            <ArrowRight className="w-3.5 h-3.5" />
          </Link>
        </div>

        {/* Clean, balanced 10-card grid: 5 per row on desktop (2 rows total), 3 on tablet, 2 on mobile */}
        <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-3.5 sm:gap-4">
          {popularHubs.map((hub) => (
            <Link
              key={hub.slug}
              href={`/hotels-in-mumbai/${hub.slug}`}
              className="group relative h-64 sm:h-72 rounded-2xl overflow-hidden fab-card shadow-xs hover:shadow-lg block transition-all"
            >
              <Image
                src={hub.heroImage}
                alt={`Hotels in ${hub.name}`}
                fill
                sizes="(max-width: 640px) 50vw, (max-width: 1024px) 33vw, 20vw"
                className="object-cover transition-transform duration-500 group-hover:scale-105"
              />
              <div className="absolute inset-0 bg-gradient-to-t from-slate-950 via-slate-950/40 to-transparent" />

              {/* Top Badge */}
              <div className="absolute top-2.5 right-2.5">
                <span className="text-[9px] sm:text-[10px] font-bold uppercase tracking-wider bg-white/95 text-slate-900 px-2 py-0.5 rounded-full shadow-xs">
                  {hub.badge}
                </span>
              </div>

              {/* Bottom Content */}
              <div className="absolute bottom-3 left-3 right-3 space-y-1 text-white">
                <span className="text-[10px] font-bold text-[#FBBF24] block uppercase tracking-wider">
                  {hub.subcity}
                </span>
                <h3 className="text-sm sm:text-base font-bold text-white group-hover:text-[#FBBF24] transition-colors leading-snug">
                  {hub.name}
                </h3>
                <p className="text-[10px] text-slate-300 line-clamp-1">
                  {hub.tagline}
                </p>
                <div className="pt-1.5 flex items-center justify-between text-[11px] font-bold text-[#FBBF24]">
                  <span>{hub.hotelCount}</span>
                  <span className="group-hover:translate-x-1 transition-transform">
                    Explore &rarr;
                  </span>
                </div>
              </div>
            </Link>
          ))}
        </div>
      </section>

      {/* 3. FEATURED HOTELS - TOP INSPECTED PROPERTIES */}
      <section id="featured-hotels" className="max-w-7xl mx-auto px-4 sm:px-8">
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 mb-8">
          <div>
            <span className="text-xs uppercase tracking-widest text-[#17428B] font-bold">
              Verified Properties
            </span>
            <h2 className="text-2xl sm:text-3xl font-black text-slate-900 mt-1">
              Top Rated Stays in Mumbai
            </h2>
            <p className="text-xs sm:text-sm text-slate-600 mt-1">
              Personally inspected properties offering premier comfort, hygiene, and manual phone confirmation.
            </p>
          </div>
        </div>

        {featuredHotels.length > 0 ? (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {featuredHotels.map((hotel: any) => {
              const coverPhoto =
                hotel.photos?.[0]?.url ||
                "https://images.unsplash.com/photo-1566073771259-6a8506099945?auto=format&fit=crop&w=800&q=80";

              return (
                <div
                  key={hotel._id.toString()}
                  className="bg-white rounded-2xl overflow-hidden border border-slate-200 flex flex-col group shadow-sm hover:shadow-xl transition-all"
                >
                  <div className="relative h-56 w-full overflow-hidden bg-slate-100">
                    <Image
                      src={coverPhoto}
                      alt={hotel.name}
                      fill
                      sizes="(max-width: 768px) 100vw, (max-width: 1200px) 50vw, 33vw"
                      className="object-cover group-hover:scale-105 transition-transform duration-500"
                    />

                    {/* Rating Badge */}
                    <div className="absolute top-3 left-3 bg-[#00A251] text-white px-2.5 py-1 rounded text-xs font-bold flex items-center gap-1 shadow">
                      <span>★ {hotel.avgRating || 4.8}</span>
                      <span className="text-[11px] font-medium opacity-90">/ 5</span>
                    </div>

                    <div className="absolute top-3 right-3 bg-white/95 text-[#17428B] font-bold text-[10px] uppercase tracking-wider px-2.5 py-1 rounded-full shadow border border-slate-200">
                      Couple Friendly
                    </div>
                  </div>

                  <div className="p-5 flex-1 flex flex-col justify-between space-y-4">
                    <div className="space-y-1.5">
                      <div className="flex items-center gap-1 text-xs text-slate-500 font-semibold">
                        <MapPin className="w-3.5 h-3.5 text-[#17428B]" />
                        <span>{hotel.areaId?.name || "Mumbai"}</span>
                      </div>
                      <Link href={`/hotel/${hotel.slug}`}>
                        <h3 className="text-lg font-bold text-slate-900 group-hover:text-[#17428B] transition-colors">
                          {hotel.name}
                        </h3>
                      </Link>
                      <p className="text-xs text-slate-600 line-clamp-2 leading-relaxed">
                        {hotel.shortDescription}
                      </p>
                    </div>

                    {/* Amenities chips */}
                    <div className="flex flex-wrap gap-1.5 pt-1">
                      {hotel.amenities?.slice(0, 3).map((amenity: string) => (
                        <span
                          key={amenity}
                          className="text-[11px] bg-slate-100 text-slate-700 px-2 py-0.5 rounded border border-slate-200 font-medium"
                        >
                          {amenity}
                        </span>
                      ))}
                    </div>

                    {/* Price and Action */}
                    <div className="pt-3 border-t border-slate-100 flex items-center justify-between">
                      <div>
                        <span className="text-[10px] text-slate-400 block uppercase font-bold">
                          Starting From
                        </span>
                        <div className="flex items-baseline gap-1">
                          <span className="text-xl font-black text-[#17428B]">
                            {formatINR(hotel.startingPrice || 4500)}
                          </span>
                          <span className="text-[11px] text-slate-500">/ night</span>
                        </div>
                      </div>

                      <div className="flex items-center gap-2">
                        <a
                          href={`tel:${hotline.replace(/\s+/g, "")}`}
                          className="p-2 rounded-lg bg-blue-50 text-[#17428B] border border-blue-200 hover:bg-blue-100 transition-colors"
                          title="Call Concierge to Book"
                        >
                          <Phone className="w-4 h-4" />
                        </a>
                        <Link
                          href={`/hotel/${hotel.slug}`}
                          className="fab-btn-primary px-4 py-2 rounded-lg text-xs font-bold"
                        >
                          View Rooms
                        </Link>
                      </div>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        ) : (
          <div className="bg-white p-8 rounded-2xl text-center border border-slate-200">
            <p className="text-sm text-slate-600">
              Verified partner hotels are listed across Mumbai.
            </p>
          </div>
        )}
      </section>

      {/* 4. EXPLORE ALL 120+ LOCALITIES ORGANIZED CLEANLY BY SUBCITY TABS */}
      <HomeSubcityDirectory />

      {/* 5. THE MANUAL CONFIRMATION ADVANTAGE ("WHY BOOK WITH US") */}
      <section id="why-us" className="max-w-7xl mx-auto px-4 sm:px-8">
        <div className="bg-white border border-slate-200 rounded-3xl p-5 sm:p-8 md:p-12 shadow-sm">
          <div className="text-center max-w-2xl mx-auto space-y-2 mb-8 sm:mb-10">
            <span className="text-xs uppercase tracking-widest text-[#17428B] font-bold">
              The Mumbai Luxe Difference
            </span>
            <h2 className="text-xl sm:text-2xl md:text-3xl font-black text-slate-900">
              Why We Personally Confirm Every Booking
            </h2>
            <p className="text-xs sm:text-sm text-slate-600">
              Unlike automated aggregator sites where rooms get overbooked and guests get stranded, we operate with a dedicated human concierge desk.
            </p>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-4 gap-4 sm:gap-6">
            <div className="p-4 sm:p-5 rounded-2xl bg-slate-50 border border-slate-200 space-y-2.5">
              <div className="w-9 h-9 sm:w-10 sm:h-10 rounded-xl bg-[#17428B] text-white flex items-center justify-center font-bold text-sm">
                1
              </div>
              <h4 className="font-bold text-slate-900 text-sm">Send Request or Call</h4>
              <p className="text-xs text-slate-600 leading-relaxed">
                Choose your hotel room online in 30 seconds or simply ring our Mumbai phone helpline.
              </p>
            </div>

            <div className="p-4 sm:p-5 rounded-2xl bg-slate-50 border border-slate-200 space-y-2.5">
              <div className="w-9 h-9 sm:w-10 sm:h-10 rounded-xl bg-[#17428B] text-white flex items-center justify-center font-bold text-sm">
                2
              </div>
              <h4 className="font-bold text-slate-900 text-sm">Direct Hotel Manager Call</h4>
              <p className="text-xs text-slate-600 leading-relaxed">
                Our concierge immediately phones the hotel manager to verify room readiness and confirm your special requests.
              </p>
            </div>

            <div className="p-4 sm:p-5 rounded-2xl bg-slate-50 border border-slate-200 space-y-2.5">
              <div className="w-9 h-9 sm:w-10 sm:h-10 rounded-xl bg-[#17428B] text-white flex items-center justify-center font-bold text-sm">
                3
              </div>
              <h4 className="font-bold text-slate-900 text-sm">Instant Confirmation</h4>
              <p className="text-xs text-slate-600 leading-relaxed">
                You receive an official confirmation via SMS, WhatsApp, and Email with your booking code and directions.
              </p>
            </div>

            <div className="p-4 sm:p-5 rounded-2xl bg-slate-50 border border-slate-200 space-y-2.5">
              <div className="w-9 h-9 sm:w-10 sm:h-10 rounded-xl bg-[#00A251] text-white flex items-center justify-center font-bold text-sm">
                4
              </div>
              <h4 className="font-bold text-slate-900 text-sm">Pay at Check-In</h4>
              <p className="text-xs text-slate-600 leading-relaxed">
                Zero advance card risk. Inspect your room at check-in and pay directly at the hotel front desk.
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* 6. 24/7 CONCIERGE CALLOUT BANNER - FABHOTELS NAVY */}
      <section className="max-w-7xl mx-auto px-4 sm:px-8">
        <div className="relative rounded-3xl overflow-hidden bg-gradient-to-r from-[#102C5E] via-[#17428B] to-[#1E40AF] text-white p-6 sm:p-8 md:p-12 shadow-xl flex flex-col md:flex-row items-center justify-between gap-6 sm:gap-8">
          <div className="space-y-2.5 sm:space-y-3 max-w-xl text-center md:text-left">
            <span className="inline-flex items-center gap-1.5 text-xs uppercase tracking-widest text-[#FBBF24] font-bold">
              <Clock className="w-4 h-4" />
              24/7 Mumbai Hotel Helpline
            </span>
            <h3 className="text-xl sm:text-2xl md:text-3xl font-black">
              Need an Urgent Hotel in Mumbai Tonight?
            </h3>
            <p className="text-xs sm:text-sm text-blue-100 leading-relaxed">
              Flight delayed? Arriving at Mumbai Airport T2 late at night? Our dedicated concierge assists you in real-time with verified room availability.
            </p>
          </div>

          <div className="flex flex-col sm:flex-row items-center gap-3 sm:gap-4 shrink-0 w-full sm:w-auto">
            <a
              href={`tel:${hotline.replace(/\s+/g, "")}`}
              className="fab-btn-accent w-full sm:w-auto px-6 py-3.5 rounded-xl text-xs font-black uppercase tracking-wider flex items-center justify-center gap-2 shadow-lg"
            >
              <Phone className="w-4 h-4 text-slate-950" />
              <span>Call: {hotline}</span>
            </a>
            <a
              href={`https://wa.me/${whatsapp}?text=Hi,%20I%20need%20urgent%20hotel%20booking%20assistance%20in%20Mumbai`}
              target="_blank"
              rel="noopener noreferrer"
              className="bg-[#00A251] hover:bg-[#008744] text-white w-full sm:w-auto px-6 py-3.5 rounded-xl text-xs font-bold uppercase tracking-wider flex items-center justify-center gap-2 shadow-lg"
            >
              <MessageCircle className="w-4 h-4" />
              <span>WhatsApp Us</span>
            </a>
          </div>
        </div>
      </section>

      {/* 7. MUMBAI FAQ */}
      <section id="faq" className="max-w-4xl mx-auto px-4 sm:px-8">
        <div className="text-center space-y-2 mb-8">
          <span className="text-xs uppercase tracking-widest text-[#17428B] font-bold">
            Frequently Asked Questions
          </span>
          <h2 className="text-2xl sm:text-3xl font-black text-slate-900">
            Booking Hotels in Mumbai
          </h2>
        </div>

        <div className="space-y-4">
          <div className="bg-white border border-slate-200 p-5 rounded-2xl shadow-sm space-y-2">
            <h4 className="text-sm font-bold text-slate-900">
              Which ID documents are accepted for hotel check-in in Mumbai?
            </h4>
            <p className="text-xs text-slate-600 leading-relaxed">
              As per Maharashtra Police regulations, all Indian guests must carry a valid Government-issued photo ID (Aadhaar Card, Passport, Voter ID, or Driving License). Please note that PAN cards are not accepted as valid address proof. Foreign nationals must provide an original Passport and valid Indian Visa.
            </p>
          </div>

          <div className="bg-white border border-slate-200 p-5 rounded-2xl shadow-sm space-y-2">
            <h4 className="text-sm font-bold text-slate-900">
              Are couple-friendly hotels available for unmarried couples?
            </h4>
            <p className="text-xs text-slate-600 leading-relaxed">
              Yes. All hotels tagged as &quot;Couple Friendly&quot; on Mumbai Luxe welcome unmarried couples holding valid adult (18+) government identification cards. There is zero moral policing, and our concierge explicitly verifies couple-friendly reception policies before listing.
            </p>
          </div>

          <div className="bg-white border border-slate-200 p-5 rounded-2xl shadow-sm space-y-2">
            <h4 className="text-sm font-bold text-slate-900">
              Can I check in early if my flight lands at Mumbai Airport in the morning?
            </h4>
            <p className="text-xs text-slate-600 leading-relaxed">
              Standard check-in time across Mumbai hotels is typically 12:00 PM or 2:00 PM. However, when you book through our manual concierge service, we communicate directly with the property manager to arrange complimentary or priority early check-in subject to previous-night room availability.
            </p>
          </div>

          <div className="bg-white border border-slate-200 p-5 rounded-2xl shadow-sm space-y-2">
            <h4 className="text-sm font-bold text-slate-900">
              Do I need to pay any advance deposit on the website?
            </h4>
            <p className="text-xs text-slate-600 leading-relaxed">
              No. Our standard reservation model allows guests to pay directly at the hotel front desk during check-in via UPI, credit/debit card, or cash.
            </p>
          </div>
        </div>
      </section>
    </div>
  );
}
