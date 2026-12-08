"use client";

import { useState } from "react";
import { Phone, MessageCircle, Mail, MapPin, Send, CheckCircle, AlertCircle } from "lucide-react";
import { validateIndianMobileNumber } from "@/lib/utils";

export default function ContactPage() {
  const hotline = process.env.NEXT_PUBLIC_HOTLINE_PHONE || "+91 98200 12345";
  const whatsapp = process.env.NEXT_PUBLIC_WHATSAPP_PHONE || "+919820012345";

  const [name, setName] = useState("");
  const [phone, setPhone] = useState("");
  const [phoneError, setPhoneError] = useState("");
  const [email, setEmail] = useState("");
  const [message, setMessage] = useState("");
  const [submitted, setSubmitted] = useState(false);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const phoneCheck = validateIndianMobileNumber(phone);
    if (!phoneCheck.isValid) {
      setPhoneError(phoneCheck.error || "Please enter a valid 10-digit Indian mobile number.");
      return;
    }
    setPhoneError("");
    setSubmitted(true);
  };

  return (
    <div className="max-w-4xl mx-auto px-3 sm:px-8 py-8 sm:py-16 space-y-8 sm:space-y-12">
      <div className="text-center space-y-3">
        <span className="text-xs uppercase tracking-widest text-[#17428B] font-bold">
          24/7 Mumbai Travel Desk
        </span>
        <h1 className="text-3xl sm:text-5xl font-black text-slate-900 tracking-tight">
          Contact Our <span className="text-[#17428B]">Concierge Desk</span>
        </h1>
        <p className="text-xs sm:text-sm text-slate-600 max-w-xl mx-auto leading-relaxed">
          Need urgent flight layover rooms, corporate event blocks, or customized Mumbai suite recommendations? Talk to our dedicated desk.
        </p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
        {/* Direct contact channels */}
        <div className="space-y-4">
          <div className="bg-white border border-slate-200 p-6 rounded-2xl space-y-3 shadow-sm">
            <h3 className="text-sm font-bold text-slate-900 flex items-center gap-2">
              <Phone className="w-4 h-4 text-[#17428B]" />
              Telephone Helpline
            </h3>
            <p className="text-xs text-slate-600">
              Immediate reservation assistance and manual phone confirmations across all Mumbai areas.
            </p>
            <a
              href={`tel:${hotline.replace(/\s+/g, "")}`}
              className="text-lg font-bold text-[#17428B] hover:underline block font-mono"
            >
              {hotline}
            </a>
          </div>

          <div className="bg-white border border-slate-200 p-6 rounded-2xl space-y-3 shadow-sm">
            <h3 className="text-sm font-bold text-slate-900 flex items-center gap-2">
              <MessageCircle className="w-4 h-4 text-[#00A251]" />
              WhatsApp Concierge
            </h3>
            <p className="text-xs text-slate-600">
              Send your preferred dates and hotel name to get instant availability checks.
            </p>
            <a
              href={`https://wa.me/${whatsapp}?text=Hi,%20I%20am%20looking%20for%20a%20hotel%20booking%20in%20Mumbai`}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-2 px-4 py-2 rounded-xl bg-[#00A251] hover:bg-[#008744] text-white font-bold text-xs shadow-sm"
            >
              <span>Chat with Concierge</span>
            </a>
          </div>

          <div className="bg-white border border-slate-200 p-6 rounded-2xl space-y-2 text-xs text-slate-700 shadow-sm">
            <div className="flex items-center gap-2">
              <MapPin className="w-4 h-4 text-[#17428B] shrink-0" />
              <span>BKC & Sahar Airport Road, Mumbai, Maharashtra 400051</span>
            </div>
            <div className="flex items-center gap-2">
              <Mail className="w-4 h-4 text-[#17428B] shrink-0" />
              <span>concierge@mumbaihotels.com</span>
            </div>
          </div>
        </div>

        {/* Callback Request Form */}
        <div className="bg-white border border-slate-200 p-6 sm:p-8 rounded-2xl shadow-sm">
          {submitted ? (
            <div className="text-center py-10 space-y-3">
              <CheckCircle className="w-12 h-12 text-[#00A251] mx-auto" />
              <h3 className="text-base font-bold text-slate-900">Callback Request Logged!</h3>
              <p className="text-xs text-slate-600 leading-relaxed">
                Thank you, {name}. Our Mumbai concierge will call you at{" "}
                <span className="font-bold text-[#17428B]">{phone}</span> shortly.
              </p>
            </div>
          ) : (
            <form onSubmit={handleSubmit} className="space-y-4">
              <h3 className="text-base font-bold text-slate-900">
                Request an Instant Callback
              </h3>

              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1">Your Name</label>
                <input
                  type="text"
                  required
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  placeholder="e.g. Vikram Mehta"
                  className="w-full bg-slate-50 border border-slate-200 rounded-xl px-3 py-2 text-xs text-slate-900 focus:outline-none focus:border-[#17428B] focus:bg-white font-medium"
                />
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1">Phone Number (10 digits) *</label>
                <input
                  type="tel"
                  required
                  placeholder="+91 98200 12345"
                  value={phone}
                  onChange={(e) => {
                    setPhone(e.target.value);
                    if (phoneError) setPhoneError("");
                  }}
                  className="w-full bg-slate-50 border border-slate-200 rounded-xl px-3 py-2 text-xs text-slate-900 focus:outline-none focus:border-[#17428B] focus:bg-white font-medium"
                />
                {phoneError && (
                  <p className="mt-1 text-[11px] text-red-600 font-medium flex items-center gap-1">
                    <AlertCircle className="w-3 h-3 shrink-0" />
                    {phoneError}
                  </p>
                )}
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1">Email Address</label>
                <input
                  type="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="name@example.com"
                  className="w-full bg-slate-50 border border-slate-200 rounded-xl px-3 py-2 text-xs text-slate-900 focus:outline-none focus:border-[#17428B] focus:bg-white font-medium"
                />
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1">Requirements / Dates</label>
                <textarea
                  rows={3}
                  value={message}
                  onChange={(e) => setMessage(e.target.value)}
                  placeholder="Which area, dates, or suite type are you looking for?"
                  className="w-full bg-slate-50 border border-slate-200 rounded-xl px-3 py-2 text-xs text-slate-900 focus:outline-none focus:border-[#17428B] focus:bg-white font-medium resize-none"
                />
              </div>

              <button
                type="submit"
                className="w-full py-2.5 rounded-xl fab-btn-primary text-xs font-bold uppercase tracking-wider flex items-center justify-center gap-2 shadow-sm cursor-pointer"
              >
                <Send className="w-3.5 h-3.5" />
                <span>Request Call from Concierge</span>
              </button>
            </form>
          )}
        </div>
      </div>
    </div>
  );
}
