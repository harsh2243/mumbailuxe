"use client";

import { useState } from "react";
import Link from "next/link";
import { Building2, Send, CheckCircle2, AlertCircle, Phone, Mail, MapPin, BedDouble } from "lucide-react";
import { validateIndianMobileNumber } from "@/lib/utils";

export function FooterPartnerForm() {
  const [formData, setFormData] = useState({
    hotelName: "",
    ownerName: "",
    phone: "",
    email: "",
    area: "Andheri East",
    address: "",
    roomCount: 15,
    notes: "",
  });

  const [isSubmitting, setIsSubmitting] = useState(false);
  const [submitted, setSubmitted] = useState(false);
  const [error, setError] = useState("");

  const areas = [
    "Andheri East",
    "Bandra West",
    "BKC (Bandra Kurla)",
    "Juhu Beach",
    "Colaba & Fort",
    "Powai",
    "Mumbai Airport T1/T2",
    "Worli & Lower Parel",
    "Goregaon & Malad",
    "Borivali & Kandivali",
    "Dadar & Central Mumbai",
    "Navi Mumbai / Thane",
  ];

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsSubmitting(true);
    setError("");

    // Validate genuine mobile number
    const phoneCheck = validateIndianMobileNumber(formData.phone);
    if (!phoneCheck.isValid) {
      setError(phoneCheck.error || "Please enter a valid 10-digit mobile number.");
      setIsSubmitting(false);
      return;
    }

    try {
      const payload = {
        ...formData,
        phone: phoneCheck.formatted || formData.phone,
      };

      const res = await fetch("/api/partner-applications", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });

      const data = await res.json();
      if (!res.ok) {
        throw new Error(data.error || "Failed to submit application");
      }

      setSubmitted(true);
    } catch (err: any) {
      setError(err.message || "An error occurred while submitting. Please try again.");
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <section id="partner-with-us" className="scroll-mt-12 bg-[#091b3a] py-12 px-4 sm:px-8 border-t border-[#1b3d7a]">
      <div className="max-w-6xl mx-auto">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
          {/* Left Column: Heading & Benefits */}
          <div className="lg:col-span-5 space-y-4">
            <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-amber-500/10 border border-amber-400/30 text-[#FBBF24] text-xs font-bold">
              <Building2 className="w-3.5 h-3.5" />
              <span>Partner Hotel Network</span>
            </div>

            <h2 className="text-2xl sm:text-3xl font-black text-white tracking-tight leading-tight">
              List Your Hotel with <span className="text-[#FBBF24]">Mumbai Luxe</span>
            </h2>

            <p className="text-xs sm:text-sm text-blue-100 leading-relaxed">
              Grow your hotel occupancy with corporate business travelers, airport transit guests, and vacationers. We guarantee verified phone-confirmed reservations with direct weekly payouts on completed stays.
            </p>

            <div className="pt-2 space-y-3">
              <div className="flex items-start gap-3 text-xs text-slate-200">
                <div className="w-5 h-5 rounded-full bg-emerald-500/20 text-emerald-400 flex items-center justify-center font-bold text-xs shrink-0 mt-0.5">
                  ✓
                </div>
                <div>
                  <span className="font-bold text-white">Dedicated Partner Portal:</span> Manage rooms, live daily tariffs, and micro-stay hourly rates (3h, 4h, 6h).
                </div>
              </div>

              <div className="flex items-start gap-3 text-xs text-slate-200">
                <div className="w-5 h-5 rounded-full bg-emerald-500/20 text-emerald-400 flex items-center justify-center font-bold text-xs shrink-0 mt-0.5">
                  ✓
                </div>
                <div>
                  <span className="font-bold text-white">Admin-Assisted Onboarding:</span> Fill the application form below. Our team verifies your property and issues your hotel login credentials.
                </div>
              </div>

              <div className="flex items-start gap-3 text-xs text-slate-200">
                <div className="w-5 h-5 rounded-full bg-emerald-500/20 text-emerald-400 flex items-center justify-center font-bold text-xs shrink-0 mt-0.5">
                  ✓
                </div>
                <div>
                  <span className="font-bold text-white">Full Financial Transparency:</span> Track total bookings, fulfilled check-ins, verified payouts, and weekly bank settlements.
                </div>
              </div>
            </div>

            <div className="pt-3 border-t border-[#1b3d7a] text-xs text-slate-400">
              Already have an assigned hotel partner ID?{" "}
              <Link href="/login" className="text-[#FBBF24] font-bold hover:underline">
                Sign in to your Hotel Dashboard &rarr;
              </Link>
            </div>
          </div>

          {/* Right Column: Application Form */}
          <div className="lg:col-span-7 bg-white rounded-2xl p-6 sm:p-8 shadow-2xl text-slate-900 border border-slate-100">
            {submitted ? (
              <div className="py-8 text-center space-y-4">
                <div className="w-16 h-16 bg-emerald-100 text-emerald-600 rounded-full flex items-center justify-center mx-auto">
                  <CheckCircle2 className="w-9 h-9" />
                </div>
                <h3 className="text-xl font-black text-slate-900">
                  Application Submitted Successfully!
                </h3>
                <p className="text-xs text-slate-600 max-w-md mx-auto leading-relaxed">
                  Thank you, <strong>{formData.ownerName}</strong>. Our hotel onboarding concierge has received the listing application for <strong>{formData.hotelName}</strong> ({formData.area}).
                </p>
                <div className="bg-blue-50 border border-blue-200 rounded-xl p-4 text-xs text-left text-slate-700 space-y-1.5 max-w-md mx-auto">
                  <div className="font-bold text-[#17428B] flex items-center gap-1.5">
                    <span>What happens next?</span>
                  </div>
                  <p>1. We will verify your property details and contact you at <strong>{formData.phone}</strong>.</p>
                  <p>2. We will generate your official <strong>Hotelier Partner ID & Password</strong>.</p>
                  <p>3. You can then simply click <strong>Sign In</strong> at the top to access your Hotel Dashboard and upload required verification documents.</p>
                </div>
                <div className="pt-2">
                  <button
                    type="button"
                    onClick={() => {
                      setSubmitted(false);
                      setFormData({
                        hotelName: "",
                        ownerName: "",
                        phone: "",
                        email: "",
                        area: "Andheri East",
                        address: "",
                        roomCount: 15,
                        notes: "",
                      });
                    }}
                    className="text-xs text-[#17428B] font-bold hover:underline cursor-pointer"
                  >
                    Submit another property application
                  </button>
                </div>
              </div>
            ) : (
              <form onSubmit={handleSubmit} className="space-y-4">
                <div>
                  <h3 className="text-lg font-bold text-slate-900">
                    Apply to List Your Property
                  </h3>
                  <p className="text-xs text-slate-500">
                    Submit your basic property details. Our team will contact you to set up your partner account.
                  </p>
                </div>

                {error && (
                  <div className="p-3 rounded-xl bg-red-50 border border-red-200 flex items-center gap-2 text-xs text-red-600">
                    <AlertCircle className="w-4 h-4 shrink-0 text-red-500" />
                    <span>{error}</span>
                  </div>
                )}

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <div>
                    <label className="block text-xs font-bold text-slate-700 mb-1">
                      Hotel / Property Name *
                    </label>
                    <div className="relative">
                      <Building2 className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
                      <input
                        type="text"
                        required
                        placeholder="e.g. Hotel Grand Mumbai"
                        value={formData.hotelName}
                        onChange={(e) => setFormData({ ...formData, hotelName: e.target.value })}
                        className="w-full bg-slate-50 border border-slate-200 focus:border-[#17428B] focus:bg-white focus:outline-none rounded-xl pl-9 pr-3 py-2 text-xs text-slate-900 font-medium"
                      />
                    </div>
                  </div>

                  <div>
                    <label className="block text-xs font-bold text-slate-700 mb-1">
                      Owner / Manager Name *
                    </label>
                    <input
                      type="text"
                      required
                      placeholder="e.g. Rajesh Sharma"
                      value={formData.ownerName}
                      onChange={(e) => setFormData({ ...formData, ownerName: e.target.value })}
                      className="w-full bg-slate-50 border border-slate-200 focus:border-[#17428B] focus:bg-white focus:outline-none rounded-xl px-3 py-2 text-xs text-slate-900 font-medium"
                    />
                  </div>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <div>
                    <label className="block text-xs font-bold text-slate-700 mb-1">
                      Phone / WhatsApp Number *
                    </label>
                    <div className="relative">
                      <Phone className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
                      <input
                        type="tel"
                        required
                        placeholder="+91 98200 XXXXX"
                        value={formData.phone}
                        onChange={(e) => setFormData({ ...formData, phone: e.target.value })}
                        className="w-full bg-slate-50 border border-slate-200 focus:border-[#17428B] focus:bg-white focus:outline-none rounded-xl pl-9 pr-3 py-2 text-xs text-slate-900 font-medium"
                      />
                    </div>
                  </div>

                  <div>
                    <label className="block text-xs font-bold text-slate-700 mb-1">
                      Official Email Address *
                    </label>
                    <div className="relative">
                      <Mail className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
                      <input
                        type="email"
                        required
                        placeholder="reservations@hotel.com"
                        value={formData.email}
                        onChange={(e) => setFormData({ ...formData, email: e.target.value })}
                        className="w-full bg-slate-50 border border-slate-200 focus:border-[#17428B] focus:bg-white focus:outline-none rounded-xl pl-9 pr-3 py-2 text-xs text-slate-900 font-medium"
                      />
                    </div>
                  </div>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <div>
                    <label className="block text-xs font-bold text-slate-700 mb-1">
                      Mumbai Locality / Area *
                    </label>
                    <div className="relative">
                      <MapPin className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
                      <select
                        value={formData.area}
                        onChange={(e) => setFormData({ ...formData, area: e.target.value })}
                        className="w-full bg-slate-50 border border-slate-200 focus:border-[#17428B] focus:bg-white focus:outline-none rounded-xl pl-9 pr-3 py-2 text-xs text-slate-900 font-medium appearance-none"
                      >
                        {areas.map((a) => (
                          <option key={a} value={a}>
                            {a}
                          </option>
                        ))}
                      </select>
                    </div>
                  </div>

                  <div>
                    <label className="block text-xs font-bold text-slate-700 mb-1">
                      Total Room Inventory
                    </label>
                    <div className="relative">
                      <BedDouble className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
                      <input
                        type="number"
                        min="1"
                        max="500"
                        value={formData.roomCount}
                        onChange={(e) =>
                          setFormData({ ...formData, roomCount: parseInt(e.target.value) || 10 })
                        }
                        className="w-full bg-slate-50 border border-slate-200 focus:border-[#17428B] focus:bg-white focus:outline-none rounded-xl pl-9 pr-3 py-2 text-xs text-slate-900 font-medium"
                      />
                    </div>
                  </div>
                </div>

                <div>
                  <label className="block text-xs font-bold text-slate-700 mb-1">
                    Property Address / Landmarks (Optional)
                  </label>
                  <input
                    type="text"
                    placeholder="Near Marol Metro / Sakinaka Junction..."
                    value={formData.address}
                    onChange={(e) => setFormData({ ...formData, address: e.target.value })}
                    className="w-full bg-slate-50 border border-slate-200 focus:border-[#17428B] focus:bg-white focus:outline-none rounded-xl px-3 py-2 text-xs text-slate-900 font-medium"
                  />
                </div>

                <div>
                  <label className="block text-xs font-bold text-slate-700 mb-1">
                    Special Features / Notes
                  </label>
                  <textarea
                    rows={2}
                    placeholder="e.g. Couple friendly, 24/7 check-in, near Airport T2 terminal..."
                    value={formData.notes}
                    onChange={(e) => setFormData({ ...formData, notes: e.target.value })}
                    className="w-full bg-slate-50 border border-slate-200 focus:border-[#17428B] focus:bg-white focus:outline-none rounded-xl px-3 py-2 text-xs text-slate-900 font-medium resize-none"
                  />
                </div>

                <button
                  type="submit"
                  disabled={isSubmitting}
                  className="w-full py-2.5 px-4 rounded-xl fab-btn-primary text-xs font-bold tracking-wide flex items-center justify-center gap-2 cursor-pointer disabled:opacity-60 shadow-md"
                >
                  {isSubmitting ? (
                    <span>Submitting Application...</span>
                  ) : (
                    <>
                      <span>Submit Partnership Application</span>
                      <Send className="w-3.5 h-3.5" />
                    </>
                  )}
                </button>
              </form>
            )}
          </div>
        </div>
      </div>
    </section>
  );
}

