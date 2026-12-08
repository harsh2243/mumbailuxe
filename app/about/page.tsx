import { ShieldCheck, Phone, Award } from "lucide-react";
import Link from "next/link";

export const metadata = {
  title: "About Us | Mumbai Luxe Stays",
  description:
    "Learn about Mumbai Luxe Stays — Mumbai's premier handpicked hotel reservation network with manual telephone verification.",
};

export default function AboutPage() {
  const hotline = process.env.NEXT_PUBLIC_HOTLINE_PHONE || "+91 98200 12345";

  return (
    <div className="max-w-4xl mx-auto px-3 sm:px-8 py-8 sm:py-16 space-y-8 sm:space-y-12">
      <div className="text-center space-y-3">
        <span className="text-xs uppercase tracking-widest text-[#17428B] font-bold">
          Our Heritage & Philosophy
        </span>
        <h1 className="text-2xl sm:text-4xl md:text-5xl font-black text-slate-900 tracking-tight">
          About <span className="text-[#17428B]">Mumbai Luxe Stays</span>
        </h1>
        <p className="text-xs sm:text-sm text-slate-600 max-w-2xl mx-auto leading-relaxed">
          Founded in Mumbai with a singular mission: to eliminate the uncertainty, overbooking risk, and hidden charges of mass automated travel portals.
        </p>
      </div>

      <div className="bg-white border border-slate-200 p-5 sm:p-8 rounded-2xl sm:rounded-3xl space-y-6 leading-relaxed text-xs sm:text-sm text-slate-700 shadow-sm">
        <h2 className="text-xl font-bold text-slate-900">
          The Human Concierge Philosophy
        </h2>
        <p>
          In a world where booking websites are governed by rigid algorithms and overbooked room quotas, Mumbai Luxe brings the reliability of personal concierge service into modern hotel booking. Every hotel in our Mumbai portfolio is personally visited and inspected.
        </p>
        <p>
          When you request a room on our platform, an experienced Mumbai travel desk executive immediately phones the hotel manager. We verify room readiness, secure the lowest negotiated tariff, confirm special requests such as airport transfers or couple-friendly check-in, and only then confirm your reservation.
        </p>

        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 pt-4 border-t border-slate-100">
          <div className="p-4 rounded-2xl bg-slate-50 border border-slate-200 space-y-2">
            <ShieldCheck className="w-6 h-6 text-[#00A251]" />
            <h4 className="font-bold text-slate-900 text-sm">100% Inspected</h4>
            <p className="text-xs text-slate-600">Strict hygiene, verified clean linens, and verified amenities.</p>
          </div>

          <div className="p-4 rounded-2xl bg-slate-50 border border-slate-200 space-y-2">
            <Phone className="w-6 h-6 text-[#17428B]" />
            <h4 className="font-bold text-slate-900 text-sm">Phone Confirmed</h4>
            <p className="text-xs text-slate-600">Direct phone call to hotel manager before locking in your stay.</p>
          </div>

          <div className="p-4 rounded-2xl bg-slate-50 border border-slate-200 space-y-2">
            <Award className="w-6 h-6 text-[#D97706]" />
            <h4 className="font-bold text-slate-900 text-sm">Pay at Hotel</h4>
            <p className="text-xs text-slate-600">Zero advance card risk. Pay directly at the front desk upon arrival.</p>
          </div>
        </div>
      </div>

      <div className="text-center pt-4">
        <a
          href={`tel:${hotline.replace(/\s+/g, "")}`}
          className="inline-flex items-center gap-2 px-6 py-3 rounded-xl fab-btn-accent text-xs font-black uppercase tracking-wider shadow-md"
        >
          <Phone className="w-4 h-4 text-slate-950" />
          <span>Call 24/7 Helpline: {hotline}</span>
        </a>
      </div>
    </div>
  );
}
