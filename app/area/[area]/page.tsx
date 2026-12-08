import { notFound } from "next/navigation";
import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import connectDB from "@/lib/mongodb";
import Area from "@/models/Area";
import Hotel from "@/models/Hotel";
import { formatINR } from "@/lib/utils";
import AreaFiltersClient from "@/components/hotel/AreaFiltersClient";
import SubcityPillsBar from "@/components/hotel/SubcityPillsBar";
import {
  SUBCITIES,
  MUMBAI_LOCALITIES,
  METRO_CORRIDORS,
  TRANSIT_STATIONS,
  ICONIC_LANDMARKS,
  getSubcityBySlug,
  getLocalityBySlug,
  getLocalitiesBySubcity,
} from "@/lib/mumbaiLocations";
import {
  MapPin,
  Star,
  CheckCircle,
  Phone,
  MessageCircle,
  Filter,
  ArrowRight,
  Shield,
  Clock,
  Sparkles,
  ChevronRight,
  HelpCircle,
  Building2,
  Calendar,
  Search,
  Check,
  Tag,
  Train,
  Landmark,
  Compass,
} from "lucide-react";

interface AreaPageProps {
  params: Promise<{ area: string }>;
  searchParams: Promise<{
    rating?: string;
    sort?: string;
    minPrice?: string;
    maxPrice?: string;
    amenity?: string;
    stayType?: string;
  }>;
}

interface ResolvedLocation {
  type: "city" | "subcity" | "locality";
  name: string;
  subcity: string;
  slug: string;
  metaTitle: string;
  metaDescription: string;
  description: string;
  heroImage: string;
  landmarks: string[];
  faqs: { question: string; answer: string }[];
  nearestStation?: string;
  nearestMetro?: string;
  popularLandmark?: string;
  _id?: any;
}

function resolveLocation(slug: string, dbArea?: any): ResolvedLocation | null {
  const normalizedSlug = slug.toLowerCase();

  // 1. City Level
  if (normalizedSlug === "mumbai" || normalizedSlug === "all-mumbai") {
    return {
      type: "city",
      name: "All Mumbai",
      subcity: "",
      slug: "mumbai",
      metaTitle: "Hotels in Mumbai (Starting ₹1,499) | Hourly & 24h Stays - Pay at Hotel",
      metaDescription:
        "Book handpicked couple-friendly hotels across Western Suburbs, South Mumbai, Bandra, Andheri, BKC & Navi Mumbai. Pay at check-in with 100% direct phone confirmation.",
      description:
        "Mumbai Luxe is Mumbai's premier handpicked hotel network. Browse verified properties across all 6 subcities—Western Suburbs, South Mumbai, Central Mumbai, Eastern Suburbs, Navi Mumbai, and Thane—with guaranteed pay-at-hotel check-in, flexible 3h–12h hourly stays, and direct telephone confirmation.",
      heroImage: "https://images.unsplash.com/photo-1570168007204-dfb528c6958f?auto=format&fit=crop&w=1200&q=80",
      landmarks: [
        "Mumbai Airport T2 & Domestic T1",
        "Bandra Kurla Complex (BKC)",
        "Marine Drive & Gateway of India",
        "NESCO Exhibition Centre Goregaon",
      ],
      faqs: [
        {
          question: "Can I book hotels in Mumbai without advance online payment?",
          answer:
            "Yes! All reservations on Mumbai Luxe feature our 100% Pay at Hotel policy. You pay directly at the hotel front desk via UPI, Cash, or Card upon check-in.",
        },
        {
          question: "Are unmarried couples allowed to check in to Mumbai hotels?",
          answer:
            "Yes, verified couple-friendly hotels on Mumbai Luxe welcome local and outstation couples with original valid adult Indian Government IDs (Aadhaar Card, Passport, Voter ID).",
        },
        {
          question: "Can I book short-stay hourly rooms near Mumbai Airport and Metro lines?",
          answer:
            "Yes, we offer flexible 3-hour, 6-hour, and 12-hour microstays across Andheri East, BKC, Bandra, and South Mumbai with up to 60% savings.",
        },
      ],
    };
  }

  // 2. Subcity Level (Western Suburbs, South Mumbai, etc.)
  const subMatch = getSubcityBySlug(normalizedSlug);
  if (subMatch) {
    return {
      type: "subcity",
      name: subMatch.name,
      subcity: subMatch.name,
      slug: subMatch.slug,
      metaTitle: subMatch.metaTitle,
      metaDescription: subMatch.metaDescription,
      description: subMatch.description,
      heroImage: "https://images.unsplash.com/photo-1566073771259-6a8506099945?auto=format&fit=crop&w=1200&q=80",
      landmarks: subMatch.popularLocalities,
      faqs: [
        {
          question: `Which are the best localities to stay in ${subMatch.name}, Mumbai?`,
          answer: `Popular localities in ${subMatch.name} include ${subMatch.popularLocalities.slice(0, 4).join(", ")}, known for top corporate towers, metro accessibility, and verified hotels.`,
        },
        {
          question: `Can I book couple-friendly hotels in ${subMatch.name} with pay-at-hotel option?`,
          answer: `Yes, verified hotels in ${subMatch.name} welcome adult couples with valid original Indian Government IDs with pay-at-hotel flexibility.`,
        },
        {
          question: `Are hourly transit stays available in ${subMatch.name}?`,
          answer: `Yes, 3-hour, 6-hour, and 12-hour hourly rooms are available near major commercial hubs and transit stations across ${subMatch.name}.`,
        },
      ],
    };
  }

  // 3. Database Matched Area
  if (dbArea) {
    const loc = getLocalityBySlug(normalizedSlug);
    return {
      type: "locality",
      _id: dbArea._id,
      name: dbArea.name,
      subcity: dbArea.subcity || loc?.subcity || "Western Suburbs",
      slug: dbArea.slug,
      metaTitle: dbArea.metaTitle || `Hotels in ${dbArea.name}, Mumbai | Verified Stays`,
      metaDescription: dbArea.metaDescription || `Book handpicked hotels in ${dbArea.name}, Mumbai. Pay at hotel check-in with 100% phone confirmation.`,
      description: dbArea.description || `Handpicked boutique & luxury hotels in ${dbArea.name}, Mumbai.`,
      heroImage: dbArea.heroImage || "https://images.unsplash.com/photo-1566073771259-6a8506099945?auto=format&fit=crop&w=1200&q=80",
      landmarks: dbArea.landmarks && dbArea.landmarks.length > 0 ? dbArea.landmarks : [loc?.popularLandmark || "Key Commercial Area", loc?.subcity || "Mumbai"],
      faqs: dbArea.faqs && dbArea.faqs.length > 0 ? dbArea.faqs : [
        {
          question: `Are couple-friendly hotels available in ${dbArea.name}, Mumbai?`,
          answer: `Yes, verified hotels in ${dbArea.name} welcome adult couples with original adult Indian Government Photo IDs.`,
        },
        {
          question: `Can I book hourly microstays in ${dbArea.name}?`,
          answer: `Yes, 3h, 6h, and 12h flexible microstays are available with instant telephone confirmation.`,
        },
      ],
      nearestStation: dbArea.nearestStation || loc?.nearestStation,
      nearestMetro: dbArea.metroStations?.[0] || loc?.nearestMetro,
      popularLandmark: dbArea.popularLandmark || loc?.popularLandmark,
    };
  }

  // 4. Locality Matched from Master Dataset (~120 Excel Localities)
  const locMatch = getLocalityBySlug(normalizedSlug);
  if (locMatch) {
    const landmarksList = [
      locMatch.popularLandmark ? `Near ${locMatch.popularLandmark}` : "",
      locMatch.nearestMetro ? `Near ${locMatch.nearestMetro}` : "",
      locMatch.nearestStation ? `Near ${locMatch.nearestStation}` : "",
      `${locMatch.subcity} Corridor`,
    ].filter(Boolean);

    return {
      type: "locality",
      name: locMatch.name,
      subcity: locMatch.subcity,
      slug: locMatch.slug,
      metaTitle: `Hotels in ${locMatch.name}, Mumbai | Verified Stays near ${locMatch.popularLandmark || locMatch.subcity}`,
      metaDescription: `Find verified hotels in ${locMatch.name}, ${locMatch.subcity}, Mumbai. Free cancellation, 100% couple friendly, pay at hotel check-in. Book 3h/6h hourly & full day stays.`,
      description: `Book handpicked budget & luxury hotels in ${locMatch.name}, located in Mumbai's prestigious ${locMatch.subcity}. Ideal for corporate travelers, medical visits, and vacationers with 100% pay-at-hotel guarantee.`,
      heroImage: "https://images.unsplash.com/photo-1566073771259-6a8506099945?auto=format&fit=crop&w=1200&q=80",
      landmarks: landmarksList,
      nearestStation: locMatch.nearestStation,
      nearestMetro: locMatch.nearestMetro,
      popularLandmark: locMatch.popularLandmark,
      faqs: [
        {
          question: `Are couple-friendly hotels available in ${locMatch.name}, Mumbai?`,
          answer: `Yes, verified hotels in ${locMatch.name} welcome adult couples with valid original Indian Government IDs (Aadhaar Card, Passport, Voter ID).`,
        },
        {
          question: `Can I book rooms by the hour in ${locMatch.name}?`,
          answer: `Yes, you can reserve flexible 3-hour, 6-hour, and 12-hour hourly transit stays with instant telephone confirmation.`,
        },
        {
          question: `How do I reach ${locMatch.name} from Mumbai Airport / Railway Stations?`,
          answer: `${locMatch.name} is well connected via ${landmarksList.slice(0, 2).join(" and ")} across ${locMatch.subcity}.`,
        },
      ],
    };
  }

  return null;
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ area: string }>;
}): Promise<Metadata> {
  const { area: areaSlug } = await params;
  let dbArea = null;

  try {
    await connectDB();
    dbArea = await Area.findOne({ slug: areaSlug, isActive: true }).lean();
  } catch (e) {
    // Graceful fallback
  }

  const resolved = resolveLocation(areaSlug, dbArea);
  if (!resolved) {
    return {
      title: "Hotels in Mumbai | Mumbai Luxe Stays",
    };
  }

  const appUrl = process.env.NEXT_PUBLIC_APP_URL || "http://localhost:3000";
  const canonicalUrl =
    resolved.type === "city"
      ? `${appUrl}/hotels-in-mumbai`
      : `${appUrl}/hotels-in-mumbai/${resolved.slug}`;

  return {
    title: resolved.metaTitle,
    description: resolved.metaDescription,
    alternates: {
      canonical: canonicalUrl,
    },
    openGraph: {
      title: resolved.metaTitle,
      description: resolved.metaDescription,
      url: canonicalUrl,
      images: [
        {
          url: resolved.heroImage,
          width: 1200,
          height: 630,
          alt: `Hotels in ${resolved.name}`,
        },
      ],
    },
  };
}

export default async function AreaHotelsPage({
  params,
  searchParams,
}: AreaPageProps) {
  const { area: areaSlug } = await params;
  const { rating, sort, minPrice, maxPrice, amenity, stayType } = await searchParams;

  let dbArea = null;
  try {
    await connectDB();
    dbArea = await Area.findOne({ slug: areaSlug, isActive: true }).lean();
  } catch (e) {
    // Graceful fallback
  }

  const resolved = resolveLocation(areaSlug, dbArea);
  if (!resolved) {
    notFound();
  }

  // Build Hotel Query based on hierarchy
  const hotelQuery: Record<string, unknown> = {
    status: "published",
    verificationStatus: { $ne: "pending_verification" },
  };

  const andConditions: any[] = [];

  if (resolved.type === "city") {
    // Master Mumbai query: all verified hotels in Mumbai
    hotelQuery.city = "Mumbai";
  } else if (resolved.type === "subcity") {
    // Subcity query: matches subcity field or address containing subcity name
    andConditions.push({
      $or: [
        { subcity: resolved.name },
        { address: { $regex: resolved.name, $options: "i" } },
      ],
    });
  } else {
    // Locality query: matches areaId, or address containing locality name, or subcity
    if (resolved._id) {
      andConditions.push({
        $or: [
          { areaId: resolved._id },
          { address: { $regex: resolved.name, $options: "i" } },
        ],
      });
    } else {
      andConditions.push({
        $or: [
          { address: { $regex: resolved.name, $options: "i" } },
          { subcity: resolved.subcity },
        ],
      });
    }
  }

  if (rating) {
    hotelQuery.starRating = { $gte: Number(rating) };
  }
  if (minPrice || maxPrice) {
    hotelQuery.startingPrice = {};
    if (minPrice) (hotelQuery.startingPrice as any).$gte = Number(minPrice);
    if (maxPrice) (hotelQuery.startingPrice as any).$lte = Number(maxPrice);
  }
  if (amenity) {
    if (amenity === "Hourly Stays Available") {
      andConditions.push({
        $or: [
          { amenities: { $regex: /hour/i } },
          { shortDescription: { $regex: /hour/i } },
          { fullDescription: { $regex: /hour/i } },
          { startingPrice: { $lte: 3500 } },
        ],
      });
    } else {
      const keyword = amenity.replace(/Free\s+|High-Speed\s+|Complimentary\s+/gi, "").trim();
      hotelQuery.amenities = { $regex: new RegExp(keyword || amenity, "i") };
    }
  }
  if (stayType === "hourly") {
    andConditions.push({
      $or: [
        { amenities: { $regex: /hour/i } },
        { shortDescription: { $regex: /hour/i } },
        { fullDescription: { $regex: /hour/i } },
        { startingPrice: { $lte: 3500 } },
      ],
    });
  }

  if (andConditions.length > 0) {
    hotelQuery.$and = andConditions;
  }

  // Sorting
  let sortOption: any = { avgRating: -1, reviewCount: -1 };
  if (sort === "price-low") sortOption = { startingPrice: 1 };
  if (sort === "price-high") sortOption = { startingPrice: -1 };
  if (sort === "rating") sortOption = { avgRating: -1 };
  if (sort === "popular") sortOption = { reviewCount: -1, avgRating: -1 };

  let hotels: any[] = [];
  let isFallbackList = false;

  try {
    hotels = await Hotel.find(hotelQuery).sort(sortOption).lean();

    // If specific locality has no hotel directly tagged yet, gracefully show verified hotels in same subcity
    if (hotels.length === 0 && resolved.type === "locality") {
      const fallbackQuery: Record<string, unknown> = {
        status: "published",
        verificationStatus: { $ne: "pending_verification" },
      };
      if (rating) fallbackQuery.starRating = { $gte: Number(rating) };
      if (minPrice || maxPrice) {
        fallbackQuery.startingPrice = {};
        if (minPrice) (fallbackQuery.startingPrice as any).$gte = Number(minPrice);
        if (maxPrice) (fallbackQuery.startingPrice as any).$lte = Number(maxPrice);
      }
      if (amenity && amenity !== "Hourly Stays Available") {
        const keyword = amenity.replace(/Free\s+|High-Speed\s+|Complimentary\s+/gi, "").trim();
        fallbackQuery.amenities = { $regex: new RegExp(keyword || amenity, "i") };
      }

      const fallbackAndConditions: any[] = [];
      if (resolved.subcity) {
        fallbackAndConditions.push({
          $or: [
            { subcity: resolved.subcity },
            { address: { $regex: resolved.subcity, $options: "i" } },
            { city: "Mumbai" },
          ],
        });
      }
      if (stayType === "hourly" || amenity === "Hourly Stays Available") {
        fallbackAndConditions.push({
          $or: [
            { amenities: { $regex: /hour/i } },
            { shortDescription: { $regex: /hour/i } },
            { fullDescription: { $regex: /hour/i } },
            { startingPrice: { $lte: 3500 } },
          ],
        });
      }
      if (fallbackAndConditions.length > 0) {
        fallbackQuery.$and = fallbackAndConditions;
      }
      hotels = await Hotel.find(fallbackQuery).sort(sortOption).limit(8).lean();
      isFallbackList = true;
    }
  } catch (err) {
    console.error("Error querying hotels:", err);
  }

  const hotline = process.env.NEXT_PUBLIC_HOTLINE_PHONE || "+91 98200 12345";
  const whatsapp = process.env.NEXT_PUBLIC_WHATSAPP_PHONE || "+919820012345";
  const appUrl = process.env.NEXT_PUBLIC_APP_URL || "http://localhost:3000";

  // Helper to preserve search parameters when switching sort
  const buildSortUrl = (newSort: string) => {
    const basePath =
      resolved.type === "city"
        ? "/hotels-in-mumbai"
        : `/hotels-in-mumbai/${resolved.slug}`;
    const p = new URLSearchParams();
    if (newSort) p.set("sort", newSort);
    if (rating) p.set("rating", rating);
    if (minPrice) p.set("minPrice", minPrice);
    if (maxPrice) p.set("maxPrice", maxPrice);
    if (amenity) p.set("amenity", amenity);
    if (stayType) p.set("stayType", stayType);
    const qs = p.toString();
    return qs ? `${basePath}?${qs}` : basePath;
  };

  // Google Schema.org FAQPage JSON-LD
  const faqSchema =
    resolved.faqs && resolved.faqs.length > 0
      ? {
          "@context": "https://schema.org",
          "@type": "FAQPage",
          mainEntity: resolved.faqs.map((f: any) => ({
            "@type": "Question",
            name: f.question,
            acceptedAnswer: {
              "@type": "Answer",
              text: f.answer,
            },
          })),
        }
      : null;

  // Hierarchical Breadcrumb Schema
  const breadcrumbItems = [
    {
      "@type": "ListItem",
      position: 1,
      name: "Home",
      item: appUrl,
    },
    {
      "@type": "ListItem",
      position: 2,
      name: "Hotels in Mumbai",
      item: `${appUrl}/hotels-in-mumbai`,
    },
  ];

  if (resolved.type === "subcity") {
    breadcrumbItems.push({
      "@type": "ListItem",
      position: 3,
      name: `Hotels in ${resolved.name}`,
      item: `${appUrl}/hotels-in-mumbai/${resolved.slug}`,
    });
  } else if (resolved.type === "locality") {
    const subObj = SUBCITIES.find((s) => s.name.toLowerCase() === resolved.subcity.toLowerCase());
    if (subObj) {
      breadcrumbItems.push({
        "@type": "ListItem",
        position: 3,
        name: subObj.name,
        item: `${appUrl}/hotels-in-mumbai/${subObj.slug}`,
      });
    }
    breadcrumbItems.push({
      "@type": "ListItem",
      position: breadcrumbItems.length + 1,
      name: `Hotels in ${resolved.name}`,
      item: `${appUrl}/hotels-in-mumbai/${resolved.slug}`,
    });
  }

  const breadcrumbSchema = {
    "@context": "https://schema.org",
    "@type": "BreadcrumbList",
    itemListElement: breadcrumbItems,
  };

  // Localities specific to current subcity
  const currentSubcityLocalities = resolved.subcity
    ? MUMBAI_LOCALITIES.filter((l) => l.subcity.toLowerCase() === resolved.subcity.toLowerCase())
    : MUMBAI_LOCALITIES.slice(0, 30);

  return (
    <div className="w-full space-y-8 pb-16 bg-slate-50">
      {/* Schema.org Injections */}
      {faqSchema && (
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{ __html: JSON.stringify(faqSchema) }}
        />
      )}
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(breadcrumbSchema) }}
      />

      {/* 1. SUBCITY PILLS BAR (FABHOTELS-STYLE ZONE PICKER) */}
      <SubcityPillsBar
        currentSubcitySlug={resolved.type === "subcity" ? resolved.slug : resolved.subcity?.toLowerCase().replace(/\s+/g, "-")}
        currentLocalitySlug={resolved.slug}
        localityName={resolved.name}
      />

      {/* 2. TOP HERO HEADER */}
      <section className="bg-gradient-to-r from-[#102C5E] via-[#17428B] to-[#1E40AF] text-white py-8 sm:py-10 px-4 sm:px-8 shadow-sm">
        <div className="max-w-7xl mx-auto space-y-4">
          {/* Breadcrumbs Navigation */}
          <nav className="flex items-center flex-wrap gap-1.5 text-xs text-blue-200">
            <Link href="/" className="hover:text-white transition-colors">Home</Link>
            <ChevronRight className="w-3.5 h-3.5 text-blue-300" />
            <Link href="/hotels-in-mumbai" className="hover:text-white transition-colors">Mumbai</Link>
            {resolved.subcity && (
              <>
                <ChevronRight className="w-3.5 h-3.5 text-blue-300" />
                <Link
                  href={`/hotels-in-mumbai/${resolved.subcity.toLowerCase().replace(/\s+/g, "-")}`}
                  className="hover:text-white transition-colors"
                >
                  {resolved.subcity}
                </Link>
              </>
            )}
            <ChevronRight className="w-3.5 h-3.5 text-blue-300" />
            <span className="text-[#FBBF24] font-bold">{resolved.name}</span>
          </nav>

          <div className="flex flex-col md:flex-row md:items-center justify-between gap-6">
            <div>
              <div className="flex items-center gap-2">
                <span className="text-[10px] uppercase font-bold tracking-widest text-[#FBBF24] bg-blue-900/60 px-2 py-0.5 rounded-full border border-blue-400/30">
                  {resolved.type === "city" ? "Mumbai Metropolitan" : resolved.type === "subcity" ? "Subcity Region" : `${resolved.subcity} &bull; Locality`}
                </span>
                {resolved.nearestMetro && (
                  <span className="hidden sm:inline-flex items-center gap-1 text-[10px] text-emerald-300 bg-emerald-950/60 px-2 py-0.5 rounded-full border border-emerald-500/30">
                    <Train className="w-3 h-3" />
                    {resolved.nearestMetro}
                  </span>
                )}
              </div>
              <h1 className="text-2xl sm:text-4xl font-black tracking-tight mt-1.5">
                Hotels in {resolved.name}, Mumbai
              </h1>
              <p className="text-xs sm:text-sm text-blue-100 mt-1 max-w-2xl leading-relaxed">
                {resolved.description}
              </p>
            </div>

            {/* Quick Hotline Actions */}
            <div className="flex flex-wrap items-center gap-2.5 shrink-0">
              <a
                href={`tel:${hotline.replace(/\s+/g, "")}`}
                className="fab-btn-accent px-4 py-2 rounded-xl text-xs font-black uppercase tracking-wider flex items-center gap-1.5 shadow-md"
              >
                <Phone className="w-3.5 h-3.5 text-slate-950" />
                <span>Call to Book: {hotline}</span>
              </a>
              <a
                href={`https://wa.me/${whatsapp}?text=Hi,%20I%20am%20looking%20for%20hotels%20in%20${encodeURIComponent(resolved.name)}`}
                target="_blank"
                rel="noopener noreferrer"
                className="bg-[#00A251] hover:bg-[#008744] text-white px-4 py-2 rounded-xl text-xs font-bold flex items-center gap-1.5 shadow-md"
              >
                <MessageCircle className="w-3.5 h-3.5" />
                <span>WhatsApp</span>
              </a>
            </div>
          </div>
        </div>
      </section>

      {/* 3. MAIN LISTINGS & FILTERS */}
      <section className="max-w-7xl mx-auto px-4 sm:px-8">
        <div className="grid grid-cols-1 lg:grid-cols-4 gap-8 items-start">
          {/* Left Sidebar Filters */}
          <aside className="lg:col-span-1 space-y-5 lg:sticky lg:top-36">
            <AreaFiltersClient areaSlug={resolved.slug} totalResults={hotels.length} />

            {/* Concierge VIP Phone Helpline Box */}
            <div className="bg-gradient-to-br from-[#102C5E] to-[#17428B] text-white p-5 rounded-2xl space-y-3 shadow-md">
              <span className="text-[10px] font-bold uppercase tracking-wider text-[#FBBF24] block">
                24/7 Phone Concierge
              </span>
              <h4 className="font-bold text-sm">Need Help Finding a Room?</h4>
              <p className="text-xs text-blue-100 leading-relaxed">
                Call our travel desk directly. We confirm rooms in real-time with hotel managers.
              </p>
              <a
                href={`tel:${hotline.replace(/\s+/g, "")}`}
                className="w-full py-2.5 rounded-xl bg-white text-[#17428B] hover:bg-blue-50 font-bold text-xs uppercase tracking-wider flex items-center justify-center gap-1.5 shadow-sm"
              >
                <Phone className="w-3.5 h-3.5" />
                <span>{hotline}</span>
              </a>
            </div>
          </aside>

          {/* Right Main Listings Area */}
          <main className="lg:col-span-3 space-y-5">
            <div className="bg-white p-4 rounded-xl border border-slate-200 flex flex-col sm:flex-row sm:items-center justify-between gap-3 shadow-sm">
              <div>
                <span className="text-sm font-black text-slate-900">
                  {hotels.length} Hotels found in {resolved.name}
                </span>
                <span className="text-xs text-slate-500 block">
                  {isFallbackList
                    ? `Showing verified recommended hotels in ${resolved.subcity} near ${resolved.name}`
                    : "100% verified &bull; Pay at hotel &bull; Couple friendly"}
                </span>
              </div>

              {/* Sort pills */}
              <div className="flex items-center gap-1.5 sm:gap-2 text-xs overflow-x-auto no-scrollbar">
                <span className="text-slate-400 font-medium shrink-0">Sort by:</span>
                <Link
                  href={buildSortUrl("rating")}
                  className={`px-3 py-1.5 rounded-lg text-xs font-bold transition-all shrink-0 ${
                    !sort || sort === "rating" || sort === "popular"
                      ? "bg-[#17428B] text-white shadow-xs"
                      : "bg-slate-100 text-slate-700 hover:bg-slate-200"
                  }`}
                >
                  Recommended
                </Link>
                <Link
                  href={buildSortUrl("price-low")}
                  className={`px-3 py-1.5 rounded-lg text-xs font-bold transition-all shrink-0 ${
                    sort === "price-low"
                      ? "bg-[#17428B] text-white shadow-xs"
                      : "bg-slate-100 text-slate-700 hover:bg-slate-200"
                  }`}
                >
                  Price: Low to High
                </Link>
                <Link
                  href={buildSortUrl("price-high")}
                  className={`px-3 py-1.5 rounded-lg text-xs font-bold transition-all shrink-0 hidden sm:inline-block ${
                    sort === "price-high"
                      ? "bg-[#17428B] text-white shadow-xs"
                      : "bg-slate-100 text-slate-700 hover:bg-slate-200"
                  }`}
                >
                  Price: High to Low
                </Link>
              </div>
            </div>

            {/* Hotel Cards Stack */}
            {hotels.length === 0 ? (
              <div className="bg-white border border-slate-200 p-10 rounded-2xl text-center space-y-3 shadow-sm">
                <Sparkles className="w-8 h-8 text-[#17428B] mx-auto" />
                <h3 className="text-base font-bold text-slate-900">
                  No Hotels Matching Your Exact Filters in {resolved.name}
                </h3>
                <p className="text-xs text-slate-500 max-w-md mx-auto">
                  Try adjusting your budget or star rating filters, or phone our concierge desk to find an unlisted room.
                </p>
                <Link
                  href={`/hotels-in-mumbai/${resolved.slug}`}
                  className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl fab-btn-primary text-xs font-bold mt-2"
                >
                  Reset All Filters
                </Link>
              </div>
            ) : (
              <div className="space-y-4">
                {hotels.map((hotel: any) => {
                  const coverPhoto =
                    hotel.photos?.find((p: any) => p.isCover)?.url ||
                    hotel.photos?.[0]?.url ||
                    "https://images.unsplash.com/photo-1566073771259-6a8506099945";

                  const hourlyMinRate = Math.round(hotel.startingPrice * 0.45);

                  return (
                    <div
                      key={hotel._id.toString()}
                      className="bg-white border border-slate-200 rounded-2xl overflow-hidden hover:border-[#17428B] transition-all hover:shadow-lg flex flex-col md:flex-row group"
                    >
                      {/* Photo Thumbnail */}
                      <div className="relative md:w-72 h-56 md:h-auto shrink-0 bg-slate-100 overflow-hidden">
                        <Image
                          src={coverPhoto}
                          alt={hotel.name}
                          fill
                          className="object-cover group-hover:scale-105 transition-transform duration-500"
                        />
                        <div className="absolute top-3 left-3 bg-white/95 backdrop-blur-sm px-2.5 py-1 rounded-md text-[10px] font-black uppercase text-slate-900 flex items-center gap-1 shadow-sm">
                          <Star className="w-3 h-3 text-[#FBBF24] fill-[#FBBF24]" />
                          <span>{hotel.starRating} Star Luxury</span>
                        </div>
                        <div className="absolute bottom-3 left-3 bg-[#00A251] text-white px-2 py-0.5 rounded text-[10px] font-bold shadow-sm">
                          Pay at Hotel
                        </div>
                      </div>

                      {/* Hotel Details Content */}
                      <div className="p-4 sm:p-5 flex-1 flex flex-col justify-between space-y-4">
                        <div className="space-y-1.5">
                          <div className="flex items-start justify-between gap-2">
                            <div>
                              <Link
                                href={`/hotel/${hotel.slug}`}
                                className="text-base sm:text-lg font-black text-slate-900 hover:text-[#17428B] transition-colors"
                              >
                                {hotel.name}
                              </Link>
                              <div className="flex items-center gap-1.5 text-xs text-slate-500 mt-0.5">
                                <MapPin className="w-3.5 h-3.5 text-[#17428B] shrink-0" />
                                <span className="line-clamp-1">{hotel.address}</span>
                              </div>
                            </div>

                            <div className="text-right shrink-0">
                              <span className="text-[10px] uppercase font-bold text-slate-400 block">
                                Starting from
                              </span>
                              <span className="text-lg sm:text-xl font-black text-[#17428B]">
                                {formatINR(hotel.startingPrice)}
                              </span>
                              <span className="text-[10px] text-slate-500 block">/ night</span>
                            </div>
                          </div>

                          <p className="text-xs text-slate-600 line-clamp-2 leading-relaxed pt-1">
                            {hotel.shortDescription}
                          </p>

                          {/* Amenities Badges */}
                          <div className="flex flex-wrap gap-1.5 pt-1">
                            {hotel.amenities?.slice(0, 4).map((amenityName: string, i: number) => (
                              <span
                                key={i}
                                className="px-2 py-0.5 rounded-md bg-slate-100 text-slate-700 text-[10px] font-medium"
                              >
                                {amenityName}
                              </span>
                            ))}
                          </div>
                        </div>

                        {/* Bottom Row */}
                        <div className="pt-3 border-t border-slate-100 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                          <div className="flex items-center gap-3 text-xs">
                            <span className="text-emerald-700 font-bold bg-emerald-50 px-2 py-1 rounded">
                              ⏱️ 3h Microstay from {formatINR(hourlyMinRate)}
                            </span>
                            <span className="hidden sm:inline text-slate-400">&bull;</span>
                            <span className="text-slate-600 font-medium">Free Cancellation</span>
                          </div>

                          <div className="flex items-center gap-2 self-end sm:self-auto">
                            <a
                              href={`tel:${hotline.replace(/\s+/g, "")}`}
                              className="px-3 py-2 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-800 text-xs font-bold transition-colors flex items-center gap-1"
                            >
                              <Phone className="w-3.5 h-3.5" />
                              <span>Call</span>
                            </a>

                            <Link
                              href={`/hotel/${hotel.slug}`}
                              className="px-4 py-2 rounded-xl fab-btn-primary text-xs font-bold uppercase tracking-wider flex items-center gap-1 shadow-sm"
                            >
                              <span>View Rooms</span>
                              <ArrowRight className="w-3.5 h-3.5" />
                            </Link>
                          </div>
                        </div>
                      </div>
                    </div>
                  );
                })}
              </div>
            )}
          </main>
        </div>
      </section>

      {/* 4. GOOGLE FAQ SECTION */}
      {resolved.faqs && resolved.faqs.length > 0 && (
        <section className="max-w-7xl mx-auto px-4 sm:px-8 pt-4">
          <div className="bg-white border border-slate-200 p-6 sm:p-8 rounded-3xl space-y-4 shadow-sm">
            <h3 className="text-lg font-bold text-slate-900 flex items-center gap-2">
              <HelpCircle className="w-5 h-5 text-[#17428B]" />
              Frequently Asked Questions About Hotels in {resolved.name}
            </h3>

            <div className="space-y-3">
              {resolved.faqs.map((faq: any, i: number) => (
                <div
                  key={i}
                  className="p-4 rounded-xl bg-slate-50 border border-slate-200 space-y-1.5"
                >
                  <h4 className="text-xs sm:text-sm font-bold text-slate-900">
                    {faq.question}
                  </h4>
                  <p className="text-xs text-slate-600 leading-relaxed">
                    {faq.answer}
                  </p>
                </div>
              ))}
            </div>
          </div>
        </section>
      )}

      {/* 5. FABHOTELS-STYLE SEO CROSS-LINKING DIRECTORY */}
      <section className="max-w-7xl mx-auto px-4 sm:px-8 pt-4">
        <div className="bg-white border border-slate-200 p-6 sm:p-8 rounded-3xl space-y-8 shadow-sm">
          {/* Section 1: Localities in this Subcity */}
          <div className="space-y-3">
            <h3 className="text-sm font-bold uppercase tracking-wider text-slate-900 pb-2 border-b border-slate-200 flex items-center justify-between">
              <span>Hotels in {resolved.subcity || "Mumbai"} (Locality Wise)</span>
              <span className="text-[11px] text-[#17428B] normal-case font-semibold">
                Popular Neighborhoods
              </span>
            </h3>
            <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 gap-2 text-xs">
              {currentSubcityLocalities.map((loc, i) => (
                <Link
                  key={i}
                  href={`/hotels-in-mumbai/${loc.slug}`}
                  className="text-slate-600 hover:text-[#17428B] hover:underline transition-colors truncate"
                >
                  Hotels in {loc.name}
                </Link>
              ))}
            </div>
          </div>

          {/* Section 2: All 6 Mumbai Subcities */}
          <div className="space-y-3 pt-2">
            <h3 className="text-sm font-bold uppercase tracking-wider text-slate-900 pb-2 border-b border-slate-200">
              Browse Mumbai by Subcity / Zone
            </h3>
            <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-6 gap-2 text-xs">
              {SUBCITIES.map((sub) => (
                <Link
                  key={sub.slug}
                  href={`/hotels-in-mumbai/${sub.slug}`}
                  className="p-2.5 rounded-xl bg-slate-50 hover:bg-blue-50 border border-slate-200 text-center font-bold text-slate-800 hover:text-[#17428B] transition-colors"
                >
                  {sub.name}
                </Link>
              ))}
            </div>
          </div>

          {/* Section 3: Hotels near Metro Corridors */}
          <div className="space-y-3 pt-2">
            <h3 className="text-sm font-bold uppercase tracking-wider text-slate-900 pb-2 border-b border-slate-200 flex items-center gap-1.5">
              <Train className="w-4 h-4 text-emerald-600" />
              <span>Hotels Near Mumbai Metro Lines & Key Stations</span>
            </h3>
            <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-3 text-xs">
              {METRO_CORRIDORS.map((m, i) => (
                <div key={i} className="p-3 bg-slate-50 rounded-xl border border-slate-200 space-y-1">
                  <div className="font-bold text-slate-900 text-xs text-emerald-800">
                    {m.line}
                  </div>
                  <div className="text-[11px] text-slate-500">{m.corridor}</div>
                  <div className="text-[10px] text-slate-600 line-clamp-2 mt-1">
                    Stations: {m.stations.join(", ")}
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* Section 4: Railway Terminals & Airport */}
          <div className="space-y-3 pt-2">
            <h3 className="text-sm font-bold uppercase tracking-wider text-slate-900 pb-2 border-b border-slate-200 flex items-center gap-1.5">
              <Landmark className="w-4 h-4 text-purple-600" />
              <span>Hotels Near Major Railway Stations & Airports</span>
            </h3>
            <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 gap-2 text-xs">
              {TRANSIT_STATIONS.map((st, i) => (
                <Link
                  key={i}
                  href={`/hotels-in-mumbai/${st.subcity.toLowerCase().replace(/\s+/g, "-")}`}
                  className="text-slate-600 hover:text-[#17428B] hover:underline transition-colors truncate"
                >
                  Near {st.name}
                </Link>
              ))}
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}
