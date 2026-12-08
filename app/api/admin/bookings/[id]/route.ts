import { NextResponse } from "next/server";
import { getCurrentUser } from "@/lib/auth-helpers";
import connectDB from "@/lib/mongodb";
import Booking from "@/models/Booking";
import AuditLog from "@/models/AuditLog";

export async function GET(
  req: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const user = await getCurrentUser();
    if (!user || user.role !== "admin") {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const { id } = await params;
    await connectDB();

    const booking = await Booking.findById(id)
      .populate("hotelId", "name slug contactPhone address photos")
      .populate("roomId", "name basePrice bedType")
      .lean();

    if (!booking) {
      return NextResponse.json({ error: "Booking not found" }, { status: 404 });
    }

    return NextResponse.json({ booking });
  } catch (error) {
    return NextResponse.json({ error: "Failed to fetch booking" }, { status: 500 });
  }
}

export async function PATCH(
  req: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const user = await getCurrentUser();
    if (!user || user.role !== "admin") {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const { id } = await params;
    const body = await req.json();
    const { status, note, adminNotes, commissionStatus } = body;

    await connectDB();
    const booking = await Booking.findById(id);
    if (!booking) {
      return NextResponse.json({ error: "Booking not found" }, { status: 404 });
    }

    const beforeStatus = booking.status;

    if (status && status !== booking.status) {
      booking.status = status;
      booking.statusHistory.push({
        status,
        changedBy: user.name || "Admin Concierge",
        note: note || `Status updated to ${status} by admin`,
        timestamp: new Date(),
      });
    }

    if (adminNotes !== undefined) {
      booking.adminNotes = adminNotes;
    }

    if (commissionStatus !== undefined) {
      booking.commissionStatus = commissionStatus;
    }

    // If marked completed, ensure commission calculations are fully updated
    if (status === "completed" && (!booking.commissionAmount || booking.commissionAmount === 0)) {
      booking.commissionAmount = (booking.totalAmount * booking.commissionPercent) / 100;
      booking.hotelPayable = booking.totalAmount - booking.commissionAmount;
    }

    await booking.save();

    await AuditLog.create({
      adminId: user.id,
      adminEmail: user.email || "",
      action: "UPDATE_BOOKING_STATUS",
      entity: "Booking",
      entityId: id,
      before: { status: beforeStatus },
      after: { status: booking.status, commissionStatus: booking.commissionStatus },
    });

    return NextResponse.json({
      message: `Booking #${booking.bookingCode} updated to ${booking.status}`,
      booking,
    });
  } catch (error) {
    console.error("Booking update error:", error);
    return NextResponse.json({ error: "Failed to update booking status" }, { status: 500 });
  }
}
