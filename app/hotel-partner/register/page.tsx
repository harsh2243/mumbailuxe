"use client";

import { useState, useMemo } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import {
  Building2,
  User,
  Mail,
  Phone,
  Lock,
  MapPin,
  Star,
  CheckCircle,
  AlertCircle,
  ArrowRight,
  ShieldCheck,
  FileText,
} from "lucide-react";
import { validateIndianMobileNumber } from "@/lib/utils";
import { SUBCITIES, MUMBAI_LOCALITIES } from "@/lib/mumbaiLocations";

export function PartnerRegisterPage() {
  const router = useRouter();

  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [phone, setPhone] = useState("");
  const [password, setPassword] = useState("");

  const [hotelName, setHotelName] = useState("");
  const [subcity, setSubcity] = useState("Western Suburbs");
  const [areaSlug, setAreaSlug] = useState("andheri-east");
  const [address, setAddress] = useState("");
  const [starRating, setStarRating] = useState(3);
  const [contactPhone, setContactPhone] = useState("");
  const [shortDescription, setShortDescription] = useState("");

  const [error, setError] = useState("");
  const [isLoading, setIsLoading] = useState(false);

  const filteredLocalities = useMemo(() => {
    return MUMBAI_LOCALITIES.filter((l) => l.subcity.toLowerCase() === subcity.toLowerCase());
  }, [subcity]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsLoading(true);
    setError("");

    const phoneCheck = validateIndianMobileNumber(phone);
    if (!phoneCheck.isValid) {
      setError(`Owner Mobile: ${phoneCheck.error || "Please enter a valid 10-digit mobile number."}`);
      setIsLoading(false);
      return;
    }

    const contactCheck = validateIndianMobileNumber(contactPhone);
    if (!contactCheck.isValid) {
      setError(`Hotel Front Desk Phone: ${contactCheck.error || "Please enter a valid 10-digit mobile number."}`);
      setIsLoading(false);
      return;
    }

    try {
      const res = await fetch("/api/hotel-partner/register", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          name,
          email,
          phone: phoneCheck.formatted || phone,
          password,
          hotelName,
          subcity,
          areaSlug,
          address,
          starRating,
          contactPhone: contactCheck.formatted || contactPhone,
          shortDescription,
        }),
      });

      const data = await res.json();

      if (!res.ok) {
        setError(data.error || "Failed to register hotel partner account.");
        setIsLoading(false);
        return;
      }

      router.push("/hotel-partner/login?registered=true");
    } catch {
      setError("An unexpected network error occurred. Please try again.");
      setIsLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-slate-50 py-8 sm:py-12 px-3 sm:px-8 flex justify-center items-center">
      <div className="w-full max-w-2xl bg-white border border-slate-200 rounded-2xl sm:rounded-3xl p-4 sm:p-10 shadow-xl space-y-6 sm:space-y-8">
        {/* Header */}
        <div className="space-y-2 text-center">
          <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-amber-50 border border-amber-200 text-amber-900 text-xs font-bold">
            <Building2 className="w-3.5 h-3.5 text-amber-700" />
            Partner With Mumbai Luxe
          </div>
          <h1 className="text-2xl sm:text-3xl font-black text-slate-900 tracking-tight">
            List Your Hotel on Mumbai Luxe
          </h1>
          <p className="text-xs sm:text-sm text-slate-500 max-w-lg mx-auto">
            Join Mumbai&apos;s verified hotel network. Accept overnight & hourly bookings, manage room rates, and receive verified phone-confirmed guests.
          </p>
        </div>

        {/* Verification Guarantee Notice */}
        <div className="p-4 rounded-2xl bg-blue-50 border border-blue-200 text-xs text-blue-900 flex items-start gap-3">
          <ShieldCheck className="w-5 h-5 text-[#17428B] shrink-0 mt-0.5" />
          <div className="space-y-1">
            <span className="font-bold block">100% Verified Hotel Network Policy</span>
            <p className="text-blue-800 leading-relaxed text-[11px]">
              To protect guests and ensure quality, all newly registered hotels are placed under review. You can upload required compliance documents (GST Certificate, Trade License, ID Proof) in the partner dashboard. Once verified by our compliance team, your hotel is immediately published live to public search.
            </p>
          </div>
        </div>

        {error && (
          <div className="p-3.5 rounded-xl bg-red-50 border border-red-200 text-xs text-red-600 flex items-center gap-2">
            <AlertCircle className="w-4 h-4 text-red-500 shrink-0" />
            <span>{error}</span>
          </div>
        )}

        <form onSubmit={handleSubmit} className="space-y-6">
          {/* Section 1: Owner / Contact Information */}
          <div className="space-y-3">
            <span className="text-xs font-bold uppercase tracking-wider text-[#17428B] block border-b border-slate-100 pb-2">
              1. Hotelier / Owner Account
            </span>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1">
                  Full Name *
                </label>
                <div className="relative">
                  <User className="w-3.5 h-3.5 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
                  <input
                    type="text"
                    required
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    placeholder="e.g. Vikram Singhania"
                    className="w-full pl-9 pr-3 py-2 rounded-xl border border-slate-200 text-xs text-slate-900 focus:outline-none focus:border-[#17428B] font-medium"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1">
                  Business Email (Login) *
                </label>
                <div className="relative">
                  <Mail className="w-3.5 h-3.5 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
                  <input
                    type="email"
                    required
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    placeholder="manager@hotel.com"
                    className="w-full pl-9 pr-3 py-2 rounded-xl border border-slate-200 text-xs text-slate-900 focus:outline-none focus:border-[#17428B] font-medium"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1">
                  Mobile Phone *
                </label>
                <div className="relative">
                  <Phone className="w-3.5 h-3.5 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
                  <input
                    type="tel"
                    required
                    value={phone}
                    onChange={(e) => setPhone(e.target.value)}
                    placeholder="+91 98200 12345"
                    className="w-full pl-9 pr-3 py-2 rounded-xl border border-slate-200 text-xs text-slate-900 focus:outline-none focus:border-[#17428B] font-medium"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1">
                  Create Password *
                </label>
                <div className="relative">
                  <Lock className="w-3.5 h-3.5 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
                  <input
                    type="password"
                    required
                    minLength={6}
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    placeholder="Min 6 characters"
                    className="w-full pl-9 pr-3 py-2 rounded-xl border border-slate-200 text-xs text-slate-900 focus:outline-none focus:border-[#17428B] font-medium"
                  />
                </div>
              </div>
            </div>
          </div>

          {/* Section 2: Hotel Property Information */}
          <div className="space-y-3">
            <span className="text-xs font-bold uppercase tracking-wider text-[#17428B] block border-b border-slate-100 pb-2">
              2. Hotel Property Details
            </span>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1">
                  Hotel Name *
                </label>
                <div className="relative">
                  <Building2 className="w-3.5 h-3.5 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
                  <input
                    type="text"
                    required
                    value={hotelName}
                    onChange={(e) => setHotelName(e.target.value)}
                    placeholder="e.g. Grand Royal Heritage Stays"
                    className="w-full pl-9 pr-3 py-2 rounded-xl border border-slate-200 text-xs text-slate-900 focus:outline-none focus:border-[#17428B] font-medium"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1">
                  City *
                </label>
                <div className="w-full px-3 py-2 rounded-xl border border-slate-200 text-xs text-slate-900 bg-slate-100 font-bold flex items-center gap-1.5">
                  <MapPin className="w-3.5 h-3.5 text-[#17428B]" />
                  <span>Mumbai</span>
                </div>
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1">
                  Subcity / Region *
                </label>
                <select
                  value={subcity}
                  onChange={(e) => {
                    setSubcity(e.target.value);
                    const matched = MUMBAI_LOCALITIES.find(
                      (l) => l.subcity.toLowerCase() === e.target.value.toLowerCase()
                    );
                    if (matched) setAreaSlug(matched.slug);
                  }}
                  className="w-full px-3 py-2 rounded-xl border border-slate-200 text-xs text-slate-900 focus:outline-none focus:border-[#17428B] font-bold bg-white cursor-pointer"
                >
                  {SUBCITIES.map((s) => (
                    <option key={s.slug} value={s.name}>
                      {s.name}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1">
                  Locality / Search Area in {subcity} ({filteredLocalities.length}) *
                </label>
                <div className="relative">
                  <MapPin className="w-3.5 h-3.5 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
                  <select
                    value={areaSlug}
                    onChange={(e) => setAreaSlug(e.target.value)}
                    className="w-full pl-9 pr-3 py-2 rounded-xl border border-slate-200 text-xs text-slate-900 focus:outline-none focus:border-[#17428B] font-medium bg-white cursor-pointer"
                  >
                    {filteredLocalities.map((a) => (
                      <option key={a.slug} value={a.slug}>
                        {a.name}
                      </option>
                    ))}
                  </select>
                </div>
              </div>

              <div className="sm:col-span-2">
                <label className="block text-xs font-bold text-slate-700 mb-1">
                  Complete Address *
                </label>
                <input
                  type="text"
                  required
                  value={address}
                  onChange={(e) => setAddress(e.target.value)}
                  placeholder="e.g. Plot 42, Marol Naka, Andheri-Kurla Road, Mumbai 400059"
                  className="w-full px-3 py-2 rounded-xl border border-slate-200 text-xs text-slate-900 focus:outline-none focus:border-[#17428B] font-medium"
                />
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1">
                  Front Desk Contact Phone *
                </label>
                <input
                  type="tel"
                  required
                  value={contactPhone}
                  onChange={(e) => setContactPhone(e.target.value)}
                  placeholder="+91 22 2835 1234"
                  className="w-full px-3 py-2 rounded-xl border border-slate-200 text-xs text-slate-900 focus:outline-none focus:border-[#17428B] font-medium"
                />
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1">
                  Star Rating Category
                </label>
                <select
                  value={starRating}
                  onChange={(e) => setStarRating(Number(e.target.value))}
                  className="w-full px-3 py-2 rounded-xl border border-slate-200 text-xs text-slate-900 focus:outline-none focus:border-[#17428B] font-medium bg-white cursor-pointer"
                >
                  <option value={3}>3 Star Standard</option>
                  <option value={4}>4 Star Executive</option>
                  <option value={5}>5 Star Luxury</option>
                </select>
              </div>

              <div className="sm:col-span-2">
                <label className="block text-xs font-bold text-slate-700 mb-1">
                  Short Highlights (Optional)
                </label>
                <textarea
                  rows={2}
                  value={shortDescription}
                  onChange={(e) => setShortDescription(e.target.value)}
                  placeholder="e.g. 5 mins from Mumbai Airport T2, soundproof suites, complimentary breakfast, couple friendly..."
                  className="w-full px-3 py-2 rounded-xl border border-slate-200 text-xs text-slate-900 focus:outline-none focus:border-[#17428B] font-medium"
                />
              </div>
            </div>
          </div>

          <button
            type="submit"
            disabled={isLoading}
            className="w-full py-3.5 rounded-xl bg-[#17428B] hover:bg-[#102C5E] text-white text-xs font-black uppercase tracking-wider flex items-center justify-center gap-2 shadow-lg cursor-pointer transition-transform hover:scale-[1.01] disabled:opacity-50"
          >
            {isLoading ? (
              <span>Registering Hotel...</span>
            ) : (
              <>
                <span>Register Hotel &bull; Continue to Documents</span>
                <ArrowRight className="w-4 h-4" />
              </>
            )}
          </button>
        </form>

        <div className="text-center pt-2 border-t border-slate-100">
          <p className="text-xs text-slate-600">
            Already registered as a partner?{" "}
            <Link
              href="/hotel-partner/login"
              className="font-bold text-[#17428B] hover:underline"
            >
              Sign In to Partner Central &rarr;
            </Link>
          </p>
        </div>
      </div>
    </div>
  );
}

export default PartnerRegisterPage;

