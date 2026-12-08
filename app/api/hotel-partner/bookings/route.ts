import { NextResponse } from "next/server";
import { getPartnerHotel } from "@/lib/partner-helpers";
import connectDB from "@/lib/mongodb";
import Booking from "@/models/Booking";

export async function GET(req: Request) {
  try {
    const { error, status, hotel } = await getPartnerHotel();
    if (error || !hotel) {
      return NextResponse.json({ error }, { status });
    }

    if (hotel.verificationStatus !== "verified") {
      return NextResponse.json({
        isLocked: true,
        verificationStatus: hotel.verificationStatus,
        bookings: [],
        stats: {
          totalBookings: 0,
          totalGrossVolume: 0,
          totalCommissionCut: 0,
          totalNetHotelPayout: 0,
          commissionRate: hotel.commissionPercent || 20,
        },
        message:
          "Guest bookings are locked until property documents are verified and approved by the admin team.",
      });
    }

    const { searchParams } = new URL(req.url);
    const filterStatus = searchParams.get("status") || "all";
    const stayType = searchParams.get("stayType") || "all";

    await connectDB();

    const query: Record<string, unknown> = {
      hotelId: hotel._id,
    };

    if (filterStatus === "cancelled") {
      query.status = { $in: ["cancelled", "rejected"] };
    } else if (filterStatus !== "all") {
      query.status = filterStatus;
    }

    if (stayType !== "all") {
      query.stayType = stayType;
    }

    const bookings = await Booking.find(query)
      .populate("roomId", "name basePrice hourlyPrices")
      .sort({ createdAt: -1 })
      .lean();

    // Calculate Financial Aggregates: ONLY count fulfilled/completed stays where customer checked in!
    // Cancelled, rejected, or pending bookings do NOT accrue commission or payouts.
    const completedBookings = bookings.filter((b) => b.status === "completed");
    const totalVolume = completedBookings.reduce((sum, b) => sum + (b.totalAmount || 0), 0);
    const totalCommissionCut = completedBookings.reduce((sum, b) => sum + (b.commissionAmount || 0), 0);
    const totalNetHotelPayout = completedBookings.reduce((sum, b) => sum + (b.hotelPayable || 0), 0);

    return NextResponse.json({
      bookings,
      stats: {
        totalBookings: bookings.length,
        completedStaysCount: completedBookings.length,
        totalGrossVolume: totalVolume,
        totalCommissionCut,
        totalNetHotelPayout,
        commissionRate: hotel.commissionPercent || 20,
      },
    });
  } catch (err) {
    console.error("Partner bookings GET error:", err);
    return NextResponse.json({ error: "Failed to fetch bookings" }, { status: 500 });
  }
}

