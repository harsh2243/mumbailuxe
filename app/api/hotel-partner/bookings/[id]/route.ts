import { NextResponse } from "next/server";
import { getPartnerHotel } from "@/lib/partner-helpers";
import connectDB from "@/lib/mongodb";
import Booking from "@/models/Booking";

interface RouteParams {
  params: Promise<{ id: string }>;
}

export async function PATCH(req: Request, { params }: RouteParams) {
  try {
    const { id } = await params;
    const { error, status, hotel, user } = await getPartnerHotel();
    if (error || !hotel) {
      return NextResponse.json({ error }, { status });
    }

    const body = await req.json();
    const { action, note } = body;

    if (!["confirmed", "completed", "rejected", "no_show"].includes(action)) {
      return NextResponse.json({ error: "Invalid booking status action" }, { status: 400 });
    }

    await connectDB();
    const booking = await Booking.findOne({ _id: id, hotelId: hotel._id });

    if (!booking) {
      return NextResponse.json({ error: "Booking not found or not authorized" }, { status: 404 });
    }

    booking.status = action;
    booking.statusHistory.push({
      status: action,
      changedBy: `Hotel Partner (${user?.name || hotel.name})`,
      note: note || `Booking status updated to ${action} by hotel manager`,
      timestamp: new Date(),
    });

    await booking.save();

    return NextResponse.json({
      message: `Booking ${action} successfully`,
      booking,
    });
  } catch (err) {
    console.error("Partner booking update error:", err);
    return NextResponse.json({ error: "Failed to update booking status" }, { status: 500 });
  }
}

