"use client";

import Link from "next/link";
import { useState } from "react";
import { useSession, signOut } from "next-auth/react";
import { usePathname, useRouter } from "next/navigation";
import {
  Phone,
  MessageCircle,
  Menu,
  X,
  User,
  ShieldCheck,
  MapPin,
  Sparkles,
  ChevronDown,
  Building2,
  Navigation,
  Calendar,
} from "lucide-react";
import CitySubcityPicker, { SelectedLocation } from "@/components/search/CitySubcityPicker";
import { SUBCITIES } from "@/lib/mumbaiLocations";

export function Navbar() {
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [areasDropdownOpen, setAreasDropdownOpen] = useState(false);
  const [locationPickerOpen, setLocationPickerOpen] = useState(false);
  const { data: session } = useSession();
  const pathname = usePathname();
  const router = useRouter();

  const handleLocationSelect = (loc: SelectedLocation) => {
    setLocationPickerOpen(false);
    setMobileMenuOpen(false);
    if (loc.type === "city") {
      router.push("/hotels-in-mumbai");
    } else {
      router.push(`/hotels-in-mumbai/${loc.slug}`);
    }
  };

  // Do not render consumer booking navbar inside admin console or hotel-partner portal
  if (pathname?.startsWith("/admin") || pathname?.startsWith("/hotel-partner")) {
    return null;
  }

  const hotlinePhone = process.env.NEXT_PUBLIC_HOTLINE_PHONE || "+91 98200 12345";
  const whatsappPhone = process.env.NEXT_PUBLIC_WHATSAPP_PHONE || "+919820012345";

  const popularAreas = [
    { name: "Andheri East & Airport", slug: "andheri-east" },
    { name: "Bandra West (Queen of Suburbs)", slug: "bandra-west" },
    { name: "BKC (Bandra Kurla Complex)", slug: "bkc" },
    { name: "Juhu Beach & Coastal Stays", slug: "juhu" },
    { name: "Colaba & Gateway of India", slug: "colaba" },
    { name: "Powai & Hiranandani", slug: "powai" },
    { name: "Mumbai Airport T2 Transit", slug: "mumbai-airport" },
    { name: "Worli & Lower Parel", slug: "worli" },
  ];

  return (
    <header className="sticky top-0 z-50 w-full shadow-sm bg-white">
      {/* Top Brand Announcement & Concierge Strip - Deep FabHotels Navy */}
      <div className="bg-[#102C5E] text-white text-[11px] sm:text-xs py-2 px-3 sm:px-8 border-b border-[#0d234a]">
        <div className="max-w-7xl mx-auto flex flex-col sm:flex-row sm:justify-between items-center gap-1.5 sm:gap-2">
          <div className="flex items-center gap-2 sm:gap-3 text-center sm:text-left">
            <span className="inline-flex items-center gap-1.5 text-[#FBBF24] font-bold">
              <Sparkles className="w-3.5 h-3.5 shrink-0" />
              Mumbai’s Verified Hotel Network
            </span>
            <span className="hidden md:inline text-blue-300">|</span>
            <span className="hidden md:inline text-blue-100">
              Pay at Hotel &bull; 100% Phone Confirmed &bull; Couple Friendly
            </span>
          </div>

          <div className="flex items-center gap-3 sm:gap-4 ml-0 sm:ml-auto">
            <a
              href={`https://wa.me/${whatsappPhone}?text=Hi,%20I%20am%20looking%20for%20a%20hotel%20booking%20in%20Mumbai`}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-1 text-emerald-300 hover:text-emerald-200 transition-colors font-medium text-[11px] sm:text-xs"
            >
              <MessageCircle className="w-3.5 h-3.5 fill-current shrink-0" />
              <span>WhatsApp</span>
            </a>
            <span className="text-blue-400">|</span>
            <a
              href={`tel:${hotlinePhone.replace(/\s+/g, "")}`}
              className="inline-flex items-center gap-1 text-white hover:text-[#FBBF24] font-bold text-[11px] sm:text-xs"
            >
              <Phone className="w-3.5 h-3.5 text-[#FBBF24] shrink-0" />
              <span>{hotlinePhone}</span>
            </a>
          </div>
        </div>
      </div>

      {/* Main Navigation Bar - Clean Crisp White with Royal Blue Branding */}
      <nav className="bg-white border-b border-slate-200 px-3 sm:px-8 py-2 sm:py-2.5">
        <div className="max-w-7xl mx-auto flex items-center justify-between gap-2 sm:gap-4">
          {/* Brand Logo */}
          <Link href="/" className="flex items-center gap-2 sm:gap-2.5 group shrink-0">
            <div className="w-8 h-8 sm:w-9 sm:h-9 rounded-xl bg-[#17428B] flex items-center justify-center shadow-sm group-hover:bg-[#102C5E] transition-colors">
              <Building2 className="w-4 h-4 sm:w-5 sm:h-5 text-white" />
            </div>
            <div>
              <div className="flex items-center gap-1.5">
                <span className="text-lg sm:text-2xl font-black tracking-tight text-[#17428B]">
                  MUMBAI LUXE
                </span>
                <span className="hidden sm:inline-block bg-[#FBBF24] text-slate-950 font-black text-[9px] px-1.5 py-0.5 rounded uppercase">
                  Verified
                </span>
              </div>
              <span className="block text-[8px] sm:text-[9px] uppercase tracking-wider text-slate-400 font-semibold -mt-0.5">
                Handpicked Stays & Stays
              </span>
            </div>
          </Link>

          {/* Navigation Links */}
          <div className="hidden md:flex items-center gap-6 text-xs font-bold text-slate-700">
            <button
              type="button"
              onClick={() => setLocationPickerOpen(true)}
              className="hover:text-[#17428B] transition-colors flex items-center gap-1.5 cursor-pointer bg-slate-50 hover:bg-blue-50 px-3 py-1.5 rounded-xl border border-slate-200"
            >
              <MapPin className="w-3.5 h-3.5 text-[#17428B]" />
              <span>Choose Area</span>
              <span className="text-[9px] bg-blue-100 text-[#17428B] px-1.5 py-0.5 rounded font-black border border-blue-200">
                Mumbai
              </span>
            </button>
            <Link
              href="/hotels-in-mumbai"
              className="text-slate-600 hover:text-[#17428B] transition-colors"
            >
              All Mumbai Stays
            </Link>
            <Link
              href="#partner-with-us"
              className="text-slate-600 hover:text-[#17428B] transition-colors flex items-center gap-1.5"
            >
              <Building2 className="w-3.5 h-3.5 text-[#17428B]" />
              <span>List Hotel</span>
            </Link>
          </div>

          {/* Right Action Buttons */}
          <div className="hidden lg:flex items-center gap-3 shrink-0">
            {/* Areas Dropdown */}
            <div className="relative">
              <button
                onClick={() => setAreasDropdownOpen(!areasDropdownOpen)}
                onMouseEnter={() => setAreasDropdownOpen(true)}
                className="flex items-center gap-1 text-xs font-bold text-slate-700 hover:text-[#17428B] transition-colors py-1 cursor-pointer"
              >
                <span>Areas</span>
                <ChevronDown className="w-3 h-3 text-slate-400" />
              </button>

              {areasDropdownOpen && (
                <div
                  onMouseLeave={() => setAreasDropdownOpen(false)}
                  className="absolute right-0 top-full mt-2 w-80 rounded-2xl bg-white border border-slate-200 shadow-xl py-3 z-50 animate-in fade-in slide-in-from-top-1 duration-150 divide-y divide-slate-100"
                >
                  <div className="px-4 pb-2">
                    <span className="text-[10px] font-bold uppercase tracking-wider text-[#17428B] block">
                      6 Mumbai Subcities
                    </span>
                    <div className="grid grid-cols-2 gap-1 mt-1.5">
                      {SUBCITIES.map((sub) => (
                        <Link
                          key={sub.slug}
                          href={`/hotels-in-mumbai/${sub.slug}`}
                          onClick={() => setAreasDropdownOpen(false)}
                          className="px-2.5 py-1.5 rounded-lg text-xs font-semibold text-slate-800 hover:bg-blue-50 hover:text-[#17428B] transition-colors truncate"
                        >
                          {sub.name}
                        </Link>
                      ))}
                    </div>
                  </div>

                  <div className="px-4 pt-2">
                    <span className="text-[10px] font-bold uppercase tracking-wider text-slate-400 block mb-1">
                      Popular Localities
                    </span>
                    <div className="grid grid-cols-2 gap-1">
                      {popularAreas.map((area) => (
                        <Link
                          key={area.slug}
                          href={`/hotels-in-mumbai/${area.slug}`}
                          onClick={() => setAreasDropdownOpen(false)}
                          className="px-2.5 py-1 text-xs text-slate-600 hover:text-[#17428B] hover:bg-slate-50 rounded transition-colors truncate"
                        >
                          {area.name}
                        </Link>
                      ))}
                    </div>
                  </div>

                  <div className="px-4 pt-2 mt-1">
                    <Link
                      href="/hotels-in-mumbai"
                      onClick={() => setAreasDropdownOpen(false)}
                      className="block text-center py-1.5 rounded-xl bg-blue-50 hover:bg-blue-100 text-[#17428B] text-xs font-bold transition-colors"
                    >
                      View All Mumbai Hotels &rarr;
                    </Link>
                  </div>
                </div>
              )}
            </div>

            {/* Call to Book Quick Action */}
            <a
              href={`tel:${hotlinePhone.replace(/\s+/g, "")}`}
              className="flex items-center gap-1.5 px-3.5 py-1.5 rounded-full border-2 border-[#17428B] text-[#17428B] hover:bg-blue-50 transition-all text-xs font-bold tracking-wide"
            >
              <Phone className="w-3 h-3 text-[#17428B]" />
              <span>Call to Book</span>
            </a>

            {/* Auth / Account */}
            {session ? (
              <div className="flex items-center gap-2">
                {session.user.role === "admin" && (
                  <Link
                    href="/admin"
                    className="flex items-center gap-1 px-3 py-1.5 rounded-lg bg-amber-100 border border-amber-300 text-amber-900 text-xs font-bold hover:bg-amber-200 transition-all"
                  >
                    <ShieldCheck className="w-3.5 h-3.5 text-amber-700" />
                    <span>Admin</span>
                  </Link>
                )}
                {session.user.role === "hotelier" && (
                  <Link
                    href="/hotel-partner/dashboard"
                    className="flex items-center gap-1 px-3 py-1.5 rounded-lg bg-blue-100 border border-blue-300 text-[#17428B] text-xs font-bold hover:bg-blue-200 transition-all"
                  >
                    <Building2 className="w-3.5 h-3.5 text-[#17428B]" />
                    <span>Hotel Dashboard</span>
                  </Link>
                )}
                <Link
                  href="/account"
                  className="flex items-center gap-1 px-3 py-1.5 rounded-lg bg-slate-100 hover:bg-slate-200 text-slate-800 text-xs font-semibold transition-all"
                >
                  <User className="w-3.5 h-3.5 text-[#17428B]" />
                  <span>{session.user.name?.split(" ")[0] || "Account"}</span>
                </Link>
                <button
                  onClick={() => signOut({ callbackUrl: "/" })}
                  className="text-xs text-slate-400 hover:text-red-600 px-1 py-1 font-medium transition-colors cursor-pointer"
                >
                  Logout
                </button>
              </div>
            ) : (
              <div className="flex items-center gap-2">
                <Link
                  href="/account"
                  className="text-xs font-semibold text-slate-600 hover:text-[#17428B] px-2.5 py-1.5 transition-colors hidden sm:inline-flex items-center gap-1"
                >
                  <Calendar className="w-3.5 h-3.5 text-[#17428B]" />
                  <span>My Bookings</span>
                </Link>
                <Link
                  href="/login"
                  className="text-xs font-bold text-slate-700 hover:text-[#17428B] px-3 py-1.5 transition-colors"
                >
                  Sign In
                </Link>
                <Link
                  href="/register"
                  className="fab-btn-primary px-3.5 py-1.5 rounded-lg text-xs font-bold shadow-sm"
                >
                  Sign Up
                </Link>
              </div>
            )}
          </div>

          {/* Mobile Hamburger Toggle */}
          <div className="flex items-center gap-2 lg:hidden">
            <a
              href={`tel:${hotlinePhone.replace(/\s+/g, "")}`}
              className="p-2 rounded-lg bg-blue-50 text-[#17428B] border border-blue-200"
              aria-label="Call concierge"
            >
              <Phone className="w-4 h-4" />
            </a>
            <button
              onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
              className="p-2 rounded-lg bg-slate-100 text-slate-800 hover:bg-slate-200 cursor-pointer"
              aria-label="Toggle navigation menu"
            >
              {mobileMenuOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
            </button>
          </div>
        </div>

        {/* Mobile Dropdown Menu */}
        {mobileMenuOpen && (
          <div className="lg:hidden mt-3 pt-3 border-t border-slate-200 space-y-3 pb-2 animate-in fade-in duration-150">
            <button
              type="button"
              onClick={() => {
                setMobileMenuOpen(false);
                setLocationPickerOpen(true);
              }}
              className="w-full text-left py-2.5 px-3 bg-blue-50 hover:bg-blue-100 text-[#17428B] rounded-xl font-bold text-xs flex items-center justify-between cursor-pointer border border-blue-200"
            >
              <span className="flex items-center gap-2">
                <MapPin className="w-4 h-4 text-[#17428B]" />
                <span>Choose Locality (Mumbai)</span>
              </span>
              <span className="text-xs">&rarr;</span>
            </button>

            <Link
              href="/hotels-in-mumbai"
              onClick={() => setMobileMenuOpen(false)}
              className="block text-sm font-semibold text-slate-800 hover:text-[#17428B] py-1"
            >
              All Mumbai Stays
            </Link>

            <div className="space-y-1">
              <span className="text-xs font-bold text-[#17428B] uppercase tracking-wider block pt-1">
                6 Mumbai Subcities:
              </span>
              <div className="grid grid-cols-2 gap-1.5 pt-1">
                {SUBCITIES.map((sub) => (
                  <Link
                    key={sub.slug}
                    href={`/hotels-in-mumbai/${sub.slug}`}
                    onClick={() => setMobileMenuOpen(false)}
                    className="text-xs font-bold text-slate-800 hover:text-[#17428B] bg-blue-50/60 hover:bg-blue-100 px-2.5 py-1.5 rounded-lg truncate border border-blue-100"
                  >
                    {sub.name}
                  </Link>
                ))}
              </div>
            </div>

            <div className="space-y-1">
              <span className="text-xs font-bold text-slate-500 uppercase tracking-wider block pt-1">
                Popular Localities:
              </span>
              <div className="grid grid-cols-2 gap-1.5 pt-1">
                {popularAreas.map((area) => (
                  <Link
                    key={area.slug}
                    href={`/hotels-in-mumbai/${area.slug}`}
                    onClick={() => setMobileMenuOpen(false)}
                    className="text-xs font-medium text-slate-700 hover:text-[#17428B] bg-slate-100 hover:bg-slate-200 px-2.5 py-1.5 rounded-lg truncate"
                  >
                    {area.name.split(" ")[0]}
                  </Link>
                ))}
              </div>
            </div>

            <div className="pt-2 border-t border-slate-200 flex flex-col gap-2">
              <Link
                href="#partner-with-us"
                onClick={() => setMobileMenuOpen(false)}
                className="w-full text-center py-2 bg-slate-100 hover:bg-slate-200 text-slate-800 rounded-lg font-bold text-xs flex items-center justify-center gap-1.5"
              >
                <Building2 className="w-3.5 h-3.5 text-[#17428B]" />
                <span>List Hotel / Partner Hotel</span>
              </Link>

              {session ? (
                <>
                  {session.user.role === "admin" && (
                    <Link
                      href="/admin"
                      onClick={() => setMobileMenuOpen(false)}
                      className="w-full text-center py-2 bg-amber-100 text-amber-900 border border-amber-300 rounded-lg font-bold text-xs"
                    >
                      Admin Dashboard
                    </Link>
                  )}
                  {session.user.role === "hotelier" && (
                    <Link
                      href="/hotel-partner/dashboard"
                      onClick={() => setMobileMenuOpen(false)}
                      className="w-full text-center py-2 bg-blue-600 text-white rounded-lg font-bold text-xs"
                    >
                      Hotel Partner Dashboard
                    </Link>
                  )}
                  <Link
                    href="/account"
                    onClick={() => setMobileMenuOpen(false)}
                    className="w-full text-center py-2 bg-slate-100 text-slate-800 rounded-lg font-semibold text-xs"
                  >
                    My Bookings ({session.user.name})
                  </Link>
                  <button
                    onClick={() => signOut({ callbackUrl: "/" })}
                    className="w-full text-center py-1.5 text-red-600 text-xs font-medium cursor-pointer"
                  >
                    Sign Out
                  </button>
                </>
              ) : (
                <div className="flex gap-2">
                  <Link
                    href="/login"
                    onClick={() => setMobileMenuOpen(false)}
                    className="flex-1 text-center py-2 bg-slate-100 text-slate-800 rounded-lg font-bold text-xs"
                  >
                    Sign In
                  </Link>
                  <Link
                    href="/register"
                    onClick={() => setMobileMenuOpen(false)}
                    className="flex-1 text-center py-2 fab-btn-primary rounded-lg font-bold text-xs"
                  >
                    Sign Up
                  </Link>
                </div>
              )}
            </div>
          </div>
        )}
      </nav>

      {/* City & Subcity Hierarchical Picker Modal */}
      {locationPickerOpen && (
        <div
          onClick={() => setLocationPickerOpen(false)}
          className="fixed inset-0 z-50 bg-black/60 backdrop-blur-sm flex items-center justify-center p-3 sm:p-4 animate-in fade-in duration-150"
        >
          <div onClick={(e) => e.stopPropagation()} className="w-full max-w-2xl flex justify-center">
            <CitySubcityPicker
              onSelect={handleLocationSelect}
              onClose={() => setLocationPickerOpen(false)}
            />
          </div>
        </div>
      )}
    </header>
  );
}

export default Navbar;
