import { NextResponse } from "next/server";
import { getCurrentUser } from "@/lib/auth-helpers";
import connectDB from "@/lib/mongodb";
import User from "@/models/User";
import Hotel from "@/models/Hotel";
import Area from "@/models/Area";
import PartnerApplication from "@/models/PartnerApplication";
import AuditLog from "@/models/AuditLog";
import bcrypt from "bcryptjs";
import { validateIndianMobileNumber } from "@/lib/utils";

export async function POST(req: Request) {
  try {
    const adminUser = await getCurrentUser();
    if (!adminUser || adminUser.role !== "admin") {
      return NextResponse.json({ error: "Unauthorized access" }, { status: 401 });
    }

    const body = await req.json();
    const {
      applicationId,
      existingHotelId,
      hotelName,
      ownerName,
      email,
      phone,
      password,
      areaName,
      address,
      commissionPercent,
    } = body;

    if (!ownerName || !email || !password) {
      return NextResponse.json(
        { error: "Owner Name, Email, and Password are required" },
        { status: 400 }
      );
    }

    if (!existingHotelId && !hotelName) {
      return NextResponse.json(
        { error: "Please enter a Hotel Name or select an existing hotel" },
        { status: 400 }
      );
    }

    if (password.length < 6) {
      return NextResponse.json(
        { error: "Password must be at least 6 characters long" },
        { status: 400 }
      );
    }

    if (phone) {
      const phoneValidation = validateIndianMobileNumber(phone);
      if (!phoneValidation.isValid) {
        return NextResponse.json(
          { error: phoneValidation.error || "Please enter a valid 10-digit mobile number." },
          { status: 400 }
        );
      }
    }

    await connectDB();

    const normalizedEmail = email.trim().toLowerCase();
    const passwordHash = await bcrypt.hash(password, 10);

    let hotel: any = null;

    if (existingHotelId) {
      hotel = await Hotel.findById(existingHotelId);
      if (!hotel) {
        return NextResponse.json(
          { error: "Selected existing hotel was not found" },
          { status: 404 }
        );
      }
    } else {
      // Resolve or find Area
      let area = await Area.findOne({
        $or: [
          { name: new RegExp(areaName || "Andheri East", "i") },
          { slug: new RegExp(areaName || "andheri-east", "i") },
        ],
      });

      if (!area) {
        area = await Area.findOne({});
      }

      if (!area) {
        return NextResponse.json(
          { error: "No destination areas found in system. Please seed areas first." },
          { status: 400 }
        );
      }

      // Generate unique slug for the hotel
      const baseSlug = hotelName
        .toLowerCase()
        .replace(/[^a-z0-9]+/g, "-")
        .replace(/(^-|-$)+/g, "");
      let hotelSlug = baseSlug;
      let counter = 1;
      while (await Hotel.findOne({ slug: hotelSlug })) {
        hotelSlug = `${baseSlug}-${counter++}`;
      }

      // Create the Hotel with pending verification
      hotel = await Hotel.create({
        name: hotelName.trim(),
        slug: hotelSlug,
        city: "Mumbai",
        areaId: area._id,
        address: address ? address.trim() : `${hotelName}, ${area.name}, Mumbai, Maharashtra`,
        starRating: 3,
        shortDescription: `Comfortable partner property ${hotelName} located in ${area.name}, Mumbai with modern amenities and 100% phone booking certainty.`,
        fullDescription: `Welcome to ${hotelName}, a premier hospitality partner offering comfortable overnight accommodations and flexible hourly micro-stays in ${area.name}, Mumbai. Verified for high hygiene and couple-friendly stays.`,
        amenities: ["Free Wi-Fi", "Air Conditioning", "24/7 Front Desk", "Room Service", "Daily Housekeeping", "Couple Friendly"],
        photos: [
          {
            url: "https://images.unsplash.com/photo-1566073771259-6a8506099945?auto=format&fit=crop&w=1200&q=80",
            alt: `${hotelName} Exterior`,
            order: 0,
            isCover: true,
          },
        ],
        policies: {
          checkIn: "12:00 PM",
          checkOut: "11:00 AM",
          cancellation: "Free cancellation up to 24 hours before check-in time",
          coupleFriendly: true,
          idRequired: "Valid Government ID (Aadhaar, Passport, Driving License) required at check-in",
          pets: false,
        },
        landmarksNearby: [],
        contactPhone: phone ? phone.trim() : "+91 98200 12345",
        commissionPercent: Number(commissionPercent) || 20,
        status: "draft", // Draft until verified
        verificationStatus: "pending_verification",
        verificationNotes: "Awaiting legal compliance document uploads (GST, Trade License, Lease Deed, Owner ID).",
        documents: [],
        isFeatured: false,
        startingPrice: 1999,
        avgRating: 4.2,
        reviewCount: 0,
        seo: {
          metaTitle: `${hotelName} | Best Hotel in ${area.name}, Mumbai`,
          metaDescription: `Book ${hotelName} in ${area.name}, Mumbai at lowest rates. Pay at hotel, couple friendly with hourly stays available.`,
        },
      });
    }

    // Check if user already exists
    let user = await User.findOne({ email: normalizedEmail });
    if (user) {
      // If user exists, update their role to hotelier, link to this hotel, and update password
      user.role = "hotelier";
      user.name = ownerName.trim();
      user.phone = phone ? phone.trim() : user.phone;
      user.passwordHash = passwordHash;
      user.hotelId = hotel._id;
      user.businessName = hotel.name;
      await user.save();
    } else {
      user = await User.create({
        name: ownerName.trim(),
        email: normalizedEmail,
        phone: phone ? phone.trim() : "",
        passwordHash,
        role: "hotelier",
        hotelId: hotel._id,
        businessName: hotel.name,
        emailVerified: new Date(),
      });
    }

    // Update Hotel ownerId
    hotel.ownerId = user._id;
    await hotel.save();

    // If linked to an application, update application status
    if (applicationId) {
      await PartnerApplication.findByIdAndUpdate(applicationId, {
        status: "account_created",
        createdUserId: user._id,
        createdHotelId: hotel._id,
        adminNotes: `Account created by ${adminUser.email} on ${new Date().toLocaleDateString()}`,
      });
    }

    // Audit Log
    await AuditLog.create({
      adminId: adminUser.id,
      adminEmail: adminUser.email || "",
      action: "CREATE_HOTELIER_ACCOUNT",
      entity: "User",
      entityId: user._id.toString(),
      after: {
        hotelierEmail: normalizedEmail,
        hotelName: hotel.name,
        hotelId: hotel._id.toString(),
        verificationStatus: hotel.verificationStatus,
      },
    });

    return NextResponse.json(
      {
        message: "Hotel partner account created successfully!",
        hotelier: {
          id: user._id,
          name: user.name,
          email: user.email,
          phone: user.phone,
          hotelId: hotel._id,
          hotelName: hotel.name,
        },
        credentials: {
          email: normalizedEmail,
          password: password, // Returned once so admin can copy and send to hotelier
        },
      },
      { status: 201 }
    );
  } catch (err: any) {
    console.error("Admin create hotelier account error:", err);
    return NextResponse.json(
      { error: err.message || "Failed to create hotelier account" },
      { status: 500 }
    );
  }
}

