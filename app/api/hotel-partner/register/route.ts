import { NextResponse } from "next/server";
import bcrypt from "bcryptjs";
import connectDB from "@/lib/mongodb";
import User from "@/models/User";
import Hotel from "@/models/Hotel";
import Area from "@/models/Area";
import { getLocalityBySlug } from "@/lib/mumbaiLocations";
import { z } from "zod";

const PartnerRegisterSchema = z.object({
  // Partner owner details
  name: z.string().min(2, "Owner name is required").trim(),
  email: z.string().email("Valid business email is required").toLowerCase().trim(),
  phone: z.string().min(10, "Valid phone number is required").trim(),
  password: z.string().min(6, "Password must be at least 6 characters"),

  // Hotel property details
  hotelName: z.string().min(2, "Hotel property name is required").trim(),
  areaSlug: z.string().min(1, "Area is required"),
  address: z.string().min(5, "Property address is required").trim(),
  starRating: z.coerce.number().min(1).max(5).default(3),
  contactPhone: z.string().min(10, "Hotel desk phone is required").trim(),
  shortDescription: z.string().optional().default(""),
});

export async function POST(req: Request) {
  try {
    const body = await req.json();
    const validated = PartnerRegisterSchema.safeParse(body);

    if (!validated.success) {
      return NextResponse.json(
        { error: "Validation error", issues: validated.error.issues },
        { status: 400 }
      );
    }

    const {
      name,
      email,
      phone,
      password,
      hotelName,
      areaSlug,
      address,
      starRating,
      contactPhone,
      shortDescription,
    } = validated.data;

    await connectDB();

    // Check if user already exists
    const existingUser = await User.findOne({ email });
    if (existingUser) {
      return NextResponse.json(
        { error: "An account with this email address already exists. Please log in." },
        { status: 400 }
      );
    }

    // Find area or create from Mumbai P1 locations master
    let area = await Area.findOne({ slug: areaSlug });
    const localityMaster = getLocalityBySlug(areaSlug);

    if (!area) {
      if (localityMaster) {
        area = await Area.create({
          name: localityMaster.name,
          slug: localityMaster.slug,
          city: "Mumbai",
          subcity: localityMaster.subcity,
          nearestStation: localityMaster.nearestStation || "",
          popularLandmark: localityMaster.popularLandmark || "",
          metroStations: localityMaster.nearestMetro ? [localityMaster.nearestMetro] : [],
          description: `Popular locality in ${localityMaster.subcity}, Mumbai. Verified couple-friendly and budget hotels with hourly stays.`,
          heroImage: "https://images.unsplash.com/photo-1570168007204-dfb528c6958f?auto=format&fit=crop&w=1200&q=80",
          metaTitle: `Hotels in ${localityMaster.name}, Mumbai | Couple Friendly Stays`,
          metaDescription: `Book best budget and verified hotels in ${localityMaster.name}, ${localityMaster.subcity}, Mumbai. Free cancellation, hourly stays, pay at check-in.`,
          hotelCount: 0,
          isActive: true,
          popularRank: localityMaster.popularRank || 50,
          landmarks: localityMaster.popularLandmark ? [localityMaster.popularLandmark] : [],
          faqs: [],
        });
      } else {
        return NextResponse.json({ error: "Selected Mumbai area is invalid." }, { status: 400 });
      }
    }

    // Generate unique slug for the hotel
    let baseSlug = hotelName
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, "-")
      .replace(/^-|-$/g, "");
    let slug = baseSlug;
    let counter = 1;
    while (await Hotel.findOne({ slug })) {
      slug = `${baseSlug}-${counter}`;
      counter++;
    }

    const passwordHash = await bcrypt.hash(password, 12);

    // Create Hotelier User
    const user = await User.create({
      name,
      email,
      phone,
      passwordHash,
      role: "hotelier",
      businessName: hotelName,
      emailVerified: new Date(),
    });

    // Create Hotel in draft & pending_verification status
    // Crucial rule: it will NOT be shown on public site until admin verifies!
    const hotel = await Hotel.create({
      name: hotelName,
      slug,
      city: "Mumbai",
      subcity: area.subcity || localityMaster?.subcity || "Western Suburbs",
      nearestMetro: localityMaster?.nearestMetro || "",
      nearestStation: localityMaster?.nearestStation || area.nearestStation || "",
      areaId: area._id,
      ownerId: user._id,
      address,
      starRating,
      shortDescription:
        shortDescription ||
        `Verified partner hotel located in ${area.name}, Mumbai. Offering overnight stays and flexible hourly bookings with pay at check-in guarantee.`,
      fullDescription: `Welcome to ${hotelName}, a boutique hotel partner in ${area.name}, Mumbai. Verified for cleanliness, couple-friendly stays, and flexible hourly stays.`,
      amenities: [
        "Couple Friendly",
        "Hourly Stays Available",
        "Free High-Speed Wi-Fi",
        "Air Conditioning",
        "24/7 Front Desk",
        "Pay at Hotel Check-In",
      ],
      photos: [
        {
          url: "https://images.unsplash.com/photo-1566073771259-6a8506099945?auto=format&fit=crop&w=1200&q=80",
          alt: `${hotelName} Exterior`,
          isCover: true,
          order: 0,
        },
      ],
      policies: {
        checkIn: "12:00",
        checkOut: "11:00",
        cancellation: "Free cancellation prior to check-in.",
        coupleFriendly: true,
        idRequired: "Valid Government ID proof required at check-in (Aadhaar / Passport / DL).",
        pets: false,
      },
      landmarksNearby: [
        { name: "Nearest Mumbai Metro Station", distanceKm: 1.2 },
        { name: "Chhatrapati Shivaji Maharaj Airport (T2)", distanceKm: 4.5 },
      ],
      contactPhone,
      commissionPercent: 20, // 20% standard platform commission
      status: "draft", // Stays draft until verified
      verificationStatus: "pending_verification", // Awaiting required documents and verification
      verificationNotes: "Newly submitted hotel partner application. Documents pending verification.",
      documents: [],
      startingPrice: 2499,
      avgRating: 4.7,
      reviewCount: 0,
      seo: {
        metaTitle: `${hotelName} | Hotels in ${area.name} Mumbai`,
        metaDescription: `Book verified rooms at ${hotelName} in ${area.name}, Mumbai. Best rates for overnight and hourly stays.`,
      },
    });

    // Link user to the hotel
    user.hotelId = hotel._id as any;
    await user.save();

    return NextResponse.json(
      {
        message: "Hotel partner account registered successfully. Please submit required documents for verification.",
        userId: user._id.toString(),
        hotelId: hotel._id.toString(),
      },
      { status: 201 }
    );
  } catch (error) {
    console.error("Partner registration error:", error);
    return NextResponse.json({ error: "Failed to register hotel partner account" }, { status: 500 });
  }
}

