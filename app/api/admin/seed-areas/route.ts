import { NextResponse } from "next/server";
import { getCurrentUser } from "@/lib/auth-helpers";
import connectDB from "@/lib/mongodb";
import Area from "@/models/Area";
import Hotel from "@/models/Hotel";
import { SUBCITIES, MUMBAI_LOCALITIES } from "@/lib/mumbaiLocations";

export async function POST() {
  try {
    const user = await getCurrentUser();
    if (!user || user.role !== "admin") {
      return NextResponse.json({ error: "Unauthorized access" }, { status: 401 });
    }

    await connectDB();

    let subcitiesProcessed = 0;
    for (const sub of SUBCITIES) {
      const existing = await Area.findOne({ slug: sub.slug });
      const subcityData = {
        city: "Mumbai",
        subcity: sub.name,
        isSubcityHub: true,
        name: sub.name,
        slug: sub.slug,
        description: sub.description,
        metaTitle: sub.metaTitle,
        metaDescription: sub.metaDescription,
        popularRank: 10,
        heroImage:
          "https://images.unsplash.com/photo-1570168007204-dfb528c6958f?auto=format&fit=crop&w=1200&q=80",
        landmarks: sub.popularLocalities,
        faqs: [
          {
            question: `Which are the best localities to stay in ${sub.name}, Mumbai?`,
            answer: `Popular areas in ${sub.name} include ${sub.popularLocalities.slice(0, 4).join(", ")}, known for top corporate hubs, transit accessibility, and verified hotels.`,
          },
          {
            question: `Can I book couple-friendly hotels in ${sub.name} with pay-at-hotel option?`,
            answer: `Yes, all partner hotels in ${sub.name} accept local Indian Gov IDs and allow guests to pay directly at check-in with zero advance card requirements.`,
          },
        ],
        isActive: true,
      };

      if (existing) {
        await Area.updateOne({ _id: existing._id }, { $set: subcityData });
      } else {
        await Area.create(subcityData);
      }
      subcitiesProcessed++;
    }

    let createdCount = 0;
    let updatedCount = 0;

    for (const loc of MUMBAI_LOCALITIES) {
      const existing = await Area.findOne({ slug: loc.slug });
      const landmarksList = [
        loc.popularLandmark || "Key Commercial Precinct",
        loc.nearestMetro || "Metro Connectivity",
        loc.nearestStation || "Suburban Railway",
        `${loc.subcity} Hub`,
      ].filter(Boolean);

      if (existing) {
        await Area.updateOne(
          { _id: existing._id },
          {
            $set: {
              subcity: loc.subcity,
              nearestStation: loc.nearestStation || existing.nearestStation || "",
              popularLandmark: loc.popularLandmark || existing.popularLandmark || "",
              landmarks:
                existing.landmarks && existing.landmarks.length > 0
                  ? existing.landmarks
                  : landmarksList,
              isActive: true,
            },
          }
        );
        updatedCount++;
      } else {
        await Area.create({
          city: "Mumbai",
          subcity: loc.subcity,
          isSubcityHub: false,
          name: loc.name,
          slug: loc.slug,
          popularRank: loc.popularRank || 50,
          description: `Book handpicked budget & luxury hotels in ${loc.name}, located in Mumbai's prestigious ${loc.subcity}. Ideal for corporate travelers, medical visits, and vacationers with 100% pay-at-hotel guarantee.`,
          metaTitle: `Hotels in ${loc.name}, Mumbai | Verified Stays near ${loc.popularLandmark || loc.subcity}`,
          metaDescription: `Find verified hotels in ${loc.name}, ${loc.subcity}, Mumbai. Free cancellation, 100% couple friendly, pay at hotel check-in. Book 3h/6h hourly microstays & full day stays.`,
          landmarks: landmarksList,
          nearestStation: loc.nearestStation || "",
          popularLandmark: loc.popularLandmark || "",
          metroStations: loc.nearestMetro ? [loc.nearestMetro] : [],
          heroImage:
            "https://images.unsplash.com/photo-1566073771259-6a8506099945?auto=format&fit=crop&w=1200&q=80",
          isActive: true,
        });
        createdCount++;
      }
    }

    const totalAreas = await Area.countDocuments({});
    const totalHotels = await Hotel.countDocuments({});

    return NextResponse.json({
      success: true,
      message: `Synced ${subcitiesProcessed} subcities and ${createdCount + updatedCount} localities (${createdCount} created, ${updatedCount} updated).`,
      stats: { totalAreas, totalHotels },
    });
  } catch (err: any) {
    console.error("Admin seed-areas error:", err);
    return NextResponse.json(
      { error: err.message || "Failed to sync Mumbai areas" },
      { status: 500 }
    );
  }
}
