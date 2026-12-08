export const metadata = {
  title: "Terms of Service | Mumbai Luxe Stays",
  description: "Terms and conditions for booking hotel accommodations across Mumbai.",
};

export default function TermsPage() {
  return (
    <div className="max-w-4xl mx-auto px-3 sm:px-8 py-8 sm:py-16 space-y-8">
      <div>
        <span className="text-xs uppercase tracking-widest text-[#17428B] font-bold">
          Legal Agreement
        </span>
        <h1 className="text-2xl sm:text-3xl font-black text-slate-900 mt-1">
          Terms of Service
        </h1>
        <p className="text-xs text-slate-500 mt-1">Last updated: November 2026</p>
      </div>

      <div className="bg-white border border-slate-200 p-5 sm:p-8 rounded-2xl sm:rounded-3xl space-y-6 text-xs sm:text-sm text-slate-700 leading-relaxed shadow-sm">
        <section className="space-y-2">
          <h2 className="text-base font-bold text-slate-900">1. Service Nature & Confirmation</h2>
          <p>
            Mumbai Luxe Stays acts as an independent hotel booking and concierge reservation platform. All room requests submitted through the website are manually confirmed by phone with partner hotel managers to guarantee current room availability and locked-in tariffs.
          </p>
        </section>

        <section className="space-y-2">
          <h2 className="text-base font-bold text-slate-900">2. Guest Identification at Check-In</h2>
          <p>
            In compliance with Mumbai Police guidelines, every adult guest checking in must present a valid Government-issued original Photo ID (Aadhaar Card, Passport, Voter ID, or Driving License). Under local Indian municipal rules, PAN cards are not accepted as valid proof of address.
          </p>
        </section>

        <section className="space-y-2">
          <h2 className="text-base font-bold text-slate-900">3. Payment Model</h2>
          <p>
            Standard reservations do not require advance credit card payments online. Guests settle room charges and applicable taxes directly with the hotel reception during check-in or checkout via UPI, cash, or credit/debit card.
          </p>
        </section>

        <section className="space-y-2">
          <h2 className="text-base font-bold text-slate-900">4. Cancellation & Modifications</h2>
          <p>
            Standard cancellation is free up to 24 hours prior to scheduled check-in time unless stated otherwise on individual property policies. Guests can modify dates by calling our concierge hotline.
          </p>
        </section>
      </div>
    </div>
  );
}
