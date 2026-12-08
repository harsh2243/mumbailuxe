export const metadata = {
  title: "Privacy Policy | Mumbai Luxe Stays",
  description: "Privacy policy and data protection practices of Mumbai Luxe Stays.",
};

export default function PrivacyPage() {
  return (
    <div className="max-w-4xl mx-auto px-3 sm:px-8 py-8 sm:py-16 space-y-8">
      <div>
        <span className="text-xs uppercase tracking-widest text-[#17428B] font-bold">
          Data Protection
        </span>
        <h1 className="text-2xl sm:text-3xl font-black text-slate-900 mt-1">
          Privacy Policy
        </h1>
        <p className="text-xs text-slate-500 mt-1">Last updated: November 2026</p>
      </div>

      <div className="bg-white border border-slate-200 p-5 sm:p-8 rounded-2xl sm:rounded-3xl space-y-6 text-xs sm:text-sm text-slate-700 leading-relaxed shadow-sm">
        <section className="space-y-2">
          <h2 className="text-base font-bold text-slate-900">1. Information We Collect</h2>
          <p>
            When placing a hotel reservation request, we collect contact information including your full name, telephone number, and email address to facilitate telephone verification and sending official booking confirmations.
          </p>
        </section>

        <section className="space-y-2">
          <h2 className="text-base font-bold text-slate-900">2. Purpose of Processing</h2>
          <p>
            Your details are utilized strictly for contacting the selected hotel front desk manager, transmitting your reservation arrival details, and providing real-time concierge assistance. We do not sell your personal data to marketing third parties.
          </p>
        </section>

        <section className="space-y-2">
          <h2 className="text-base font-bold text-slate-900">3. Security Standards</h2>
          <p>
            All communications are encrypted using modern Transport Layer Security (TLS/HTTPS). User passwords are cryptographically hashed using salted bcrypt hashes.
          </p>
        </section>
      </div>
    </div>
  );
}
