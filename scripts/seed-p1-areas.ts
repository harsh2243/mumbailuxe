import mongoose from "mongoose";
import dotenv from "dotenv";
import Area from "../models/Area";
import Hotel from "../models/Hotel";
import {
  SUBCITIES,
  MUMBAI_LOCALITIES,
  METRO_CORRIDORS,
  TRANSIT_STATIONS,
  ICONIC_LANDMARKS,
} from "../lib/mumbaiLocations";

dotenv.config({ path: ".env.local" });
dotenv.config();

const MONGODB_URI = process.env.MONGODB_URI || "mongodb://127.0.0.1:27017/mumbai_hotel_booking";

async function seedP1Areas() {
  console.log("Connecting to MongoDB...");
  await mongoose.connect(MONGODB_URI, { serverSelectionTimeoutMS: 8000 });
  console.log("Connected to MongoDB successfully.");

  // 1. Seed / Upsert the 6 Subcities as Hub Areas
  console.log("Upserting 6 Subcity Hubs...");
  for (const sub of SUBCITIES) {
    const existing = await Area.findOne({ slug: sub.slug });
    const subcityData = {
      city: "Mumbai",
      subcity: sub.name,
      isSubcityHub: true,
      name: `${sub.name}`,
      slug: sub.slug,
      description: sub.description,
      metaTitle: sub.metaTitle,
      metaDescription: sub.metaDescription,
      popularRank: 10,
      heroImage: "https://images.unsplash.com/photo-1570168007204-dfb528c6958f?auto=format&fit=crop&w=1200&q=80",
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
        {
          question: `Are hourly microstay hotels available in ${sub.name}?`,
          answer: `Yes, 3-hour, 6-hour, and 12-hour flexible transit stays are available across all primary hotels in ${sub.name}.`,
        },
      ],
      isActive: true,
    };

    if (existing) {
      await Area.updateOne({ _id: existing._id }, { $set: subcityData });
      console.log(`Updated subcity hub: ${sub.name} (${sub.slug})`);
    } else {
      await Area.create(subcityData);
      console.log(`Created subcity hub: ${sub.name} (${sub.slug})`);
    }
  }

  // 2. Seed / Upsert All ~120 Localities from Excel
  console.log(`Upserting ${MUMBAI_LOCALITIES.length} Localities from P1 Excel dataset...`);
  let createdCount = 0;
  let updatedCount = 0;

  for (const loc of MUMBAI_LOCALITIES) {
    const existing = await Area.findOne({ slug: loc.slug });

    const landmarksList = [
      loc.popularLandmark || "Key Commercial Precinct",
      loc.nearestMetro ? `${loc.nearestMetro}` : "Metro Connectivity",
      loc.nearestStation ? `${loc.nearestStation}` : "Suburban Railway",
      `${loc.subcity} Hub`,
    ].filter(Boolean);

    const localityData = {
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
      faqs: [
        {
          question: `Are couple-friendly hotels available in ${loc.name}, Mumbai?`,
          answer: `Yes, verified hotels in ${loc.name} welcome adult couples with valid original Indian Government IDs (Aadhaar Card, Passport, Voter ID).`,
        },
        {
          question: `Can I book rooms by the hour in ${loc.name}?`,
          answer: `Yes, you can reserve flexible 3-hour, 6-hour, and 12-hour hourly transit stays with instant telephone confirmation.`,
        },
        {
          question: `How do I reach ${loc.name} from Mumbai Airport / Railway Stations?`,
          answer: `${loc.name} is well connected via ${landmarksList.slice(0, 2).join(" and ")} across ${loc.subcity}.`,
        },
      ],
      heroImage: "https://images.unsplash.com/photo-1566073771259-6a8506099945?auto=format&fit=crop&w=1200&q=80",
      isActive: true,
    };

    if (existing) {
      // Update subcity, metadata, and landmarks without wiping custom descriptions if already customized
      await Area.updateOne(
        { _id: existing._id },
        {
          $set: {
            subcity: loc.subcity,
            nearestStation: loc.nearestStation || existing.nearestStation || "",
            popularLandmark: loc.popularLandmark || existing.popularLandmark || "",
            landmarks: existing.landmarks && existing.landmarks.length > 0 ? existing.landmarks : landmarksList,
            isActive: true,
          },
        }
      );
      updatedCount++;
    } else {
      await Area.create(localityData);
      createdCount++;
    }
  }

  console.log(`Localities processed: ${createdCount} created, ${updatedCount} updated.`);

  // 3. Update Existing Hotels with subcity & transit details
  console.log("Updating existing hotels with subcity & metro coordinates...");
  const hotels = await Hotel.find({}).populate("areaId");
  for (const h of hotels) {
    const areaDoc = h.areaId as any;
    const subcityVal = areaDoc?.subcity || "Western Suburbs";
    const metroVal = areaDoc?.metroStations?.[0] || "Airport Road Metro Station";
    const stationVal = areaDoc?.nearestStation || "Andheri Railway Station";

    await Hotel.updateOne(
      { _id: h._id },
      {
        $set: {
          subcity: subcityVal,
          nearestMetro: h.nearestMetro || metroVal,
          nearestStation: h.nearestStation || stationVal,
          city: "Mumbai",
        },
      }
    );
  }
  console.log(`Updated ${hotels.length} existing hotels.`);

  await mongoose.disconnect();
  console.log("Seeding completed successfully!");
}

seedP1Areas().catch((err) => {
  console.error("Error during P1 areas seeding:", err);
  process.exit(1);
});

