import { redirect } from "next/navigation";
import { getCurrentUser } from "@/lib/auth-helpers";
import { getPartnerHotel } from "@/lib/partner-helpers";
import PartnerSidebar from "@/components/partner/PartnerSidebar";
import { PartnerNavProvider } from "@/components/partner/PartnerNavContext";

export default async function HotelPartnerLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const user = await getCurrentUser();

  // If not logged in, redirect to standard unified login
  if (!user) {
    redirect("/login?callbackUrl=/hotel-partner/dashboard");
  }

  // If logged in as regular user, redirect to guest account
  if (user.role !== "hotelier" && user.role !== "admin") {
    redirect("/account");
  }

  const { hotel } = await getPartnerHotel();

  return (
    <PartnerNavProvider>
      <div className="min-h-screen bg-[#07111E] text-slate-100 flex flex-col lg:flex-row">
        <PartnerSidebar
          hotelName={hotel?.name || "Partner Property"}
          verificationStatus={
            hotel?.verificationStatus || "pending_verification"
          }
          hotelSlug={hotel?.slug}
        />
        <div className="flex-1 flex flex-col min-w-0 overflow-y-auto">
          {children}
        </div>
      </div>
    </PartnerNavProvider>
  );
}

