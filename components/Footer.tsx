"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { Phone, MessageCircle, MapPin, Mail, Shield, Award } from "lucide-react";
import { FooterPartnerForm } from "./partner/FooterPartnerForm";

export function Footer() {
  const pathname = usePathname();

  // Do not render consumer booking footer inside admin console or hotel-partner portal
  if (pathname?.startsWith("/admin") || pathname?.startsWith("/hotel-partner")) {
    return null;
  }

  const hotlinePhone = process.env.NEXT_PUBLIC_HOTLINE_PHONE || "+91 98200 12345";
  const whatsappPhone = process.env.NEXT_PUBLIC_WHATSAPP_PHONE || "+919820012345";

  // Comprehensive Locality-Wise SEO Links (Matching Image 5)
  const mumbaiLocalities = [
    { name: "Hotels in Andheri East", href: "/hotels-in-andheri-east" },
    { name: "Hotels in Bandra West", href: "/hotels-in-bandra-west" },
    { name: "Hotels in BKC (Bandra Kurla)", href: "/hotels-in-bkc" },
    { name: "Hotels in Juhu Beach", href: "/hotels-in-juhu" },
    { name: "Hotels in Colaba", href: "/hotels-in-colaba" },
    { name: "Hotels in Powai", href: "/hotels-in-powai" },
    { name: "Hotels near Mumbai Airport T2", href: "/hotels-in-mumbai-airport" },
    { name: "Hotels in Worli", href: "/hotels-in-worli" },
    { name: "Hotels in Andheri West", href: "/hotels-in-andheri-east" },
    { name: "Hotels in Andheri MIDC", href: "/hotels-in-andheri-east" },
    { name: "Hotels in Bandra East", href: "/hotels-in-bandra-west" },
    { name: "Hotels in Lower Parel", href: "/hotels-in-worli" },
    { name: "Hotels in Dadar West", href: "/hotels-in-andheri-east" },
    { name: "Hotels in Borivali East", href: "/hotels-in-andheri-east" },
    { name: "Hotels in Malad West", href: "/hotels-in-andheri-east" },
    { name: "Hotels in Goregaon East", href: "/hotels-in-andheri-east" },
    { name: "Hotels in Chembur", href: "/hotels-in-andheri-east" },
    { name: "Hotels in Vashi", href: "/hotels-in-andheri-east" },
    { name: "Hotels in Belapur CBD", href: "/hotels-in-andheri-east" },
    { name: "Hotels in Churchgate & Fort", href: "/hotels-in-colaba" },
    { name: "Hotels in Marine Drive", href: "/hotels-in-colaba" },
    { name: "Hotels in Nariman Point", href: "/hotels-in-colaba" },
    { name: "Hotels in Kurla West", href: "/hotels-in-bkc" },
    { name: "Hotels in Chakala", href: "/hotels-in-andheri-east" },
  ];

  // Comprehensive Landmark-Wise SEO Links (Matching Image 4)
  const mumbaiLandmarks = [
    { name: "Hotels Near Mumbai International Airport (T2)", href: "/hotels-in-mumbai-airport" },
    { name: "Hotels Near Mumbai Domestic Airport (T1)", href: "/hotels-in-mumbai-airport" },
    { name: "Hotels Near Bandra Kurla Complex (BKC)", href: "/hotels-in-bkc" },
    { name: "Hotels Near US Consulate BKC", href: "/hotels-in-bkc" },
    { name: "Hotels Near Gateway of India", href: "/hotels-in-colaba" },
    { name: "Hotels Near Juhu Beach", href: "/hotels-in-juhu" },
    { name: "Hotels Near Bombay Hospital", href: "/hotels-in-colaba" },
    { name: "Hotels Near SevenHills Hospital", href: "/hotels-in-andheri-east" },
    { name: "Hotels Near Lilavati Hospital Bandra", href: "/hotels-in-bandra-west" },
    { name: "Hotels Near NESCO Exhibition Centre", href: "/hotels-in-andheri-east" },
    { name: "Hotels Near Powai Lake & IIT Bombay", href: "/hotels-in-powai" },
    { name: "Hotels Near Bandra-Worli Sea Link", href: "/hotels-in-bandra-west" },
    { name: "Hotels Near Palladium Mall Lower Parel", href: "/hotels-in-worli" },
    { name: "Hotels Near Bandra Terminus", href: "/hotels-in-bandra-west" },
    { name: "Hotels Near Dadar Railway Station", href: "/hotels-in-andheri-east" },
    { name: "Hotels Near Chhatrapati Shivaji Terminus (CST)", href: "/hotels-in-colaba" },
  ];

  // Themewise SEO Links (Matching Image 4)
  const mumbaiThemes = [
    { name: "Couple-Friendly Hotels in Mumbai", href: "/hotels-in-andheri-east?amenity=Couple+Friendly" },
    { name: "Budget Hotels with Pay at Hotel", href: "/hotels-in-andheri-east?sort=price-low" },
    { name: "3 Star Business Hotels in Mumbai", href: "/hotels-in-andheri-east?rating=3" },
    { name: "4 Star Premium Stays in Mumbai", href: "/hotels-in-andheri-east?rating=4" },
    { name: "5 Star Luxury Suites in Mumbai", href: "/hotels-in-andheri-east?rating=5" },
    { name: "24-Hour Transit Hotels near Mumbai Airport", href: "/hotels-in-mumbai-airport" },
  ];

  return (
    <footer className="bg-[#102C5E] text-slate-300 text-sm mt-auto">
      {/* 1. Value Proposition Strip */}
      <div className="bg-white border-y border-slate-200 py-8 px-4 sm:px-8 text-slate-800">
        <div className="max-w-7xl mx-auto grid grid-cols-1 md:grid-cols-3 gap-6">
          <div className="flex items-start gap-4 p-4 rounded-xl bg-slate-50 border border-slate-200">
            <div className="p-2.5 rounded-lg bg-blue-100 text-[#17428B] shrink-0">
              <Phone className="w-5 h-5" />
            </div>
            <div>
              <h4 className="font-bold text-slate-900 text-base">
                100% Phone Confirmed
              </h4>
              <p className="text-xs text-slate-600 mt-1">
                Our concierge directly verifies room availability and negotiated rates with hotel managers before confirming.
              </p>
            </div>
          </div>

          <div className="flex items-start gap-4 p-4 rounded-xl bg-slate-50 border border-slate-200">
            <div className="p-2.5 rounded-lg bg-emerald-100 text-[#00A251] shrink-0">
              <Shield className="w-5 h-5" />
            </div>
            <div>
              <h4 className="font-bold text-slate-900 text-base">
                Handpicked & Inspected
              </h4>
              <p className="text-xs text-slate-600 mt-1">
                Every property undergoes on-site inspection for clean linens, high hygiene standards, and verified couple-friendly policies.
              </p>
            </div>
          </div>

          <div className="flex items-start gap-4 p-4 rounded-xl bg-slate-50 border border-slate-200">
            <div className="p-2.5 rounded-lg bg-amber-100 text-[#D97706] shrink-0">
              <Award className="w-5 h-5" />
            </div>
            <div>
              <h4 className="font-bold text-slate-900 text-base">
                Pay at Hotel & Best Rates
              </h4>
              <p className="text-xs text-slate-600 mt-1">
                No advance credit card risk. Reserve online or via phone and pay at the hotel front desk upon check-in.
              </p>
            </div>
          </div>
        </div>
      </div>

      {/* 2. THE COMPREHENSIVE MUMBAI SEO DIRECTORY (MATCHING IMAGE 4 & IMAGE 5) */}
      <div className="bg-[#0b1d3f] border-b border-[#1b3b75] py-10 px-4 sm:px-8 text-xs">
        <div className="max-w-7xl mx-auto space-y-8">
          {/* Locality Wise */}
          <div className="space-y-3">
            <h4 className="text-sm font-bold uppercase tracking-wider text-[#FBBF24]">
              Hotels in Mumbai (Locality Wise)
            </h4>
            <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-6 gap-2 text-slate-300">
              {mumbaiLocalities.map((loc, i) => (
                <Link
                  key={i}
                  href={loc.href}
                  className="hover:text-white hover:underline transition-colors truncate"
                >
                  {loc.name}
                </Link>
              ))}
            </div>
          </div>

          {/* Landmark Wise */}
          <div className="space-y-3 pt-4 border-t border-[#173264]">
            <h4 className="text-sm font-bold uppercase tracking-wider text-[#FBBF24]">
              Hotels in Mumbai (Landmark Wise)
            </h4>
            <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-2 text-slate-300">
              {mumbaiLandmarks.map((lm, i) => (
                <Link
                  key={i}
                  href={lm.href}
                  className="hover:text-white hover:underline transition-colors truncate"
                >
                  {lm.name}
                </Link>
              ))}
            </div>
          </div>

          {/* Themewise */}
          <div className="space-y-3 pt-4 border-t border-[#173264]">
            <h4 className="text-sm font-bold uppercase tracking-wider text-[#FBBF24]">
              Hotels in Mumbai (Themewise)
            </h4>
            <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-2 text-slate-300">
              {mumbaiThemes.map((th, i) => (
                <Link
                  key={i}
                  href={th.href}
                  className="hover:text-white hover:underline transition-colors"
                >
                  {th.name}
                </Link>
              ))}
            </div>
          </div>
        </div>
      </div>

      {/* 3. HOTEL PARTNER APPLICATION SECTION (FOOTER FORM) */}
      <FooterPartnerForm />

      {/* 4. Main Footer Links & Company Details */}
      <div className="max-w-7xl mx-auto px-4 sm:px-8 py-10">
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-8">
          {/* Brand Info */}
          <div className="lg:col-span-2 space-y-4">
            <div className="flex items-center gap-2">
              <span className="text-2xl font-black tracking-tight text-white">
                MUMBAI LUXE
              </span>
              <span className="bg-[#FBBF24] text-slate-950 font-bold text-[10px] px-2 py-0.5 rounded">
                VERIFIED STAYS
              </span>
            </div>
            <p className="text-xs leading-relaxed text-blue-100 pr-4">
              Mumbai’s dedicated hotel reservation network. We combine verified handpicked quality with the convenience of a personal 24/7 phone concierge desk.
            </p>

            <div className="space-y-2 pt-2 text-xs">
              <div className="flex items-center gap-2 text-slate-200">
                <MapPin className="w-4 h-4 text-[#FBBF24] shrink-0" />
                <span>BKC & Andheri East, Mumbai, Maharashtra 400051</span>
              </div>
              <div className="flex items-center gap-2 text-slate-200">
                <Phone className="w-4 h-4 text-[#FBBF24] shrink-0" />
                <a href={`tel:${hotlinePhone.replace(/\s+/g, "")}`} className="hover:text-[#FBBF24] font-bold">
                  {hotlinePhone} (Concierge Helpline)
                </a>
              </div>
              <div className="flex items-center gap-2 text-slate-200">
                <Mail className="w-4 h-4 text-[#FBBF24] shrink-0" />
                <span>concierge@mumbaihotels.com</span>
              </div>
            </div>
          </div>

          {/* Support & Policies */}
          <div>
            <h4 className="text-xs font-bold uppercase tracking-wider text-[#FBBF24] mb-3">
              Support & Company
            </h4>
            <ul className="space-y-2 text-xs text-slate-300">
              <li>
                <Link href="/about" className="hover:text-white transition-colors">
                  About Mumbai Luxe
                </Link>
              </li>
              <li>
                <Link href="/contact" className="hover:text-white transition-colors">
                  Contact Concierge
                </Link>
              </li>
              <li>
                <Link href="/terms" className="hover:text-white transition-colors">
                  Terms of Service
                </Link>
              </li>
              <li>
                <Link href="/privacy" className="hover:text-white transition-colors">
                  Privacy Policy
                </Link>
              </li>
              <li>
                <Link href="/cancellation-policy" className="hover:text-white transition-colors">
                  Cancellation Policy
                </Link>
              </li>
            </ul>
          </div>

          {/* Hotel Partner Network */}
          <div>
            <h4 className="text-xs font-bold uppercase tracking-wider text-[#FBBF24] mb-3">
              Partner Network
            </h4>
            <ul className="space-y-2 text-xs text-slate-300">
              <li>
                <a href="#partner-with-us" className="text-[#FBBF24] font-bold hover:underline transition-colors">
                  List Your Property Form &darr;
                </a>
              </li>
              <li>
                <Link href="/hotel-partner/login" className="hover:text-white transition-colors">
                  Hotel Partner Sign In
                </Link>
              </li>
              <li>
                <span className="text-slate-400">Verification: GST & Trade License Required</span>
              </li>
            </ul>
          </div>
        </div>

        {/* Bottom copyright */}
        <div className="border-t border-[#1b3d7a] mt-10 pt-6 flex flex-col sm:flex-row items-center justify-between gap-4 text-xs text-blue-200">
          <p>© {new Date().getFullYear()} Mumbai Luxe Stays. All rights reserved. Handcrafted for Mumbai hospitality.</p>
          <div className="flex items-center gap-4">
            <span className="inline-flex items-center gap-1.5 text-emerald-400 font-medium">
              <span className="w-2 h-2 rounded-full bg-emerald-400 animate-ping"></span>
              24/7 Phone Desk Live
            </span>
          </div>
        </div>
      </div>

      {/* Sticky Mobile Floating Call / WhatsApp Bar in FabHotels Style (Hidden on Hotel Detail page where direct room selection bar is active) */}
      {!pathname?.startsWith("/hotel/") && (
        <div className="lg:hidden fixed bottom-0 left-0 right-0 z-40 bg-white/95 backdrop-blur-md border-t border-slate-200 px-3 pt-2.5 pb-[max(0.625rem,env(safe-area-inset-bottom))] shadow-2xl flex items-center gap-2">
          <a
            href={`tel:${hotlinePhone.replace(/\s+/g, "")}`}
            className="flex-1 flex items-center justify-center gap-2 py-2.5 px-3 rounded-xl bg-[#17428B] text-white text-xs font-bold shadow-md hover:bg-[#102C5E] active:scale-95 transition-transform"
          >
            <Phone className="w-4 h-4 shrink-0" />
            <span>Call to Book</span>
          </a>
          <a
            href={`https://wa.me/${whatsappPhone}?text=Hi,%20I%20am%20looking%20for%20a%20hotel%20booking%20in%20Mumbai`}
            target="_blank"
            rel="noopener noreferrer"
            className="flex-1 flex items-center justify-center gap-2 py-2.5 px-3 rounded-xl bg-[#00A251] hover:bg-[#008744] text-white text-xs font-bold shadow-md active:scale-95 transition-transform"
          >
            <MessageCircle className="w-4 h-4 shrink-0" />
            <span>WhatsApp Concierge</span>
          </a>
        </div>
      )}
    </footer>
  );
}

export default Footer;
