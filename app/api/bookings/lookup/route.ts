import { NextResponse } from "next/server";
import connectDB from "@/lib/mongodb";
import Booking from "@/models/Booking";

export async function POST(req: Request) {
  try {
    const body = await req.json();
    const { bookingCode, phone } = body;

    if (!bookingCode || !phone) {
      return NextResponse.json(
        { error: "Booking code and phone number are required." },
        { status: 400 }
      );
    }

    const cleanCode = bookingCode.toString().trim().toUpperCase().replace(/^#/, "");
    const cleanPhone = phone.toString().replace(/\D/g, "");

    await connectDB();
    const booking = await Booking.findOne({
      bookingCode: cleanCode,
    })
      .populate("hotelId", "name slug address contactPhone photos")
      .populate("roomId", "name basePrice bedType")
      .lean();

    if (!booking) {
      return NextResponse.json(
        { error: "No reservation found with this booking code." },
        { status: 404 }
      );
    }

    const dbPhone = (booking.guest?.phone || "").toString().replace(/\D/g, "");
    if (!dbPhone.endsWith(cleanPhone.slice(-10))) {
      return NextResponse.json(
        { error: "The mobile number provided does not match the reservation." },
        { status: 403 }
      );
    }

    return NextResponse.json({
      success: true,
      booking,
    });
  } catch (error) {
    console.error("Booking lookup error:", error);
    return NextResponse.json(
      { error: "Failed to lookup booking reservation." },
      { status: 500 }
    );
  }
}

