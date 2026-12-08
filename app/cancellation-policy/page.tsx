import { Phone, Clock, ShieldCheck } from "lucide-react";

export const metadata = {
  title: "Cancellation & Refund Policy | Mumbai Luxe Stays",
  description: "Learn about cancellation terms, modification procedures, and pay-at-hotel policies.",
};

export default function CancellationPolicyPage() {
  const hotline = process.env.NEXT_PUBLIC_HOTLINE_PHONE || "+91 98200 12345";

  return (
    <div className="max-w-4xl mx-auto px-3 sm:px-8 py-8 sm:py-16 space-y-8">
      <div>
        <span className="text-xs uppercase tracking-widest text-[#17428B] font-bold">
          Flexible Travel
        </span>
        <h1 className="text-2xl sm:text-3xl font-black text-slate-900 mt-1">
          Cancellation Policy
        </h1>
        <p className="text-xs text-slate-500 mt-1">Zero Hidden Penalty Guarantee</p>
      </div>

      <div className="bg-white border border-slate-200 p-5 sm:p-8 rounded-2xl sm:rounded-3xl space-y-6 text-xs sm:text-sm text-slate-700 leading-relaxed shadow-sm">
        <section className="space-y-2">
          <h2 className="text-base font-bold text-slate-900 flex items-center gap-2">
            <Clock className="w-4 h-4 text-[#17428B]" />
            1. Free 24-Hour Cancellation
          </h2>
          <p>
            We believe hotel booking should be stress-free. Most partner properties in Mumbai provide free cancellation up to 24 hours prior to standard check-in time (12:00 PM or 2:00 PM). If your flight is rescheduled or your travel itinerary changes, simply notify our concierge desk.
          </p>
        </section>

        <section className="space-y-2">
          <h2 className="text-base font-bold text-slate-900 flex items-center gap-2">
            <ShieldCheck className="w-4 h-4 text-[#00A251]" />
            2. Pay at Hotel Protection
          </h2>
          <p>
            Because your reservation does not require an upfront card charge, you never have to wait weeks for bank refunds. If an unexpected emergency occurs, you have zero monetary exposure.
          </p>
        </section>

        <section className="space-y-2">
          <h2 className="text-base font-bold text-slate-900 flex items-center gap-2">
            <Phone className="w-4 h-4 text-[#17428B]" />
            3. How to Cancel or Modify
          </h2>
          <p>
            To cancel or amend your booking dates, either log into your member account dashboard under &quot;My Bookings&quot; or phone our 24/7 concierge helpline directly at{" "}
            <a href={`tel:${hotline.replace(/\s+/g, "")}`} className="text-[#17428B] font-bold underline">
              {hotline}
            </a>
            . Our team handles the cancellation directly with the hotel manager.
          </p>
          <div className="pt-2">
            <a
              href="/account"
              className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-[#17428B] hover:bg-[#102C5E] text-white text-xs font-bold transition-colors shadow-xs"
            >
              <span>Manage & Cancel Stays in My Account &rarr;</span>
            </a>
          </div>
        </section>
      </div>
    </div>
  );
}
