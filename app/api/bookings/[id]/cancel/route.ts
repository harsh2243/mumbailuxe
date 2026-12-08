import { NextResponse } from "next/server";
import { getCurrentUser } from "@/lib/auth-helpers";
import connectDB from "@/lib/mongodb";
import Booking from "@/models/Booking";
import AuditLog from "@/models/AuditLog";

interface RouteParams {
  params: Promise<{ id: string }>;
}

export async function PATCH(req: Request, { params }: RouteParams) {
  try {
    const { id } = await params;
    const body = await req.json().catch(() => ({}));
    const { reason, bookingCode, phone } = body;

    await connectDB();
    const booking = await Booking.findById(id);

    if (!booking) {
      return NextResponse.json({ error: "Booking reservation not found" }, { status: 404 });
    }

    // Check authorization:
    // 1. Logged in user who owns the booking
    // 2. Or matching bookingCode + phone provided in body
    // 3. Or admin user
    const user = await getCurrentUser();
    let isAuthorized = false;
    let actorName = "Guest";

    if (user) {
      if (
        user.role === "admin" ||
        booking.userId?.toString() === user.id ||
        (Boolean(user.email) && Boolean(booking.guest?.email) && booking.guest.email.toLowerCase() === user.email!.toLowerCase())
      ) {
        isAuthorized = true;
        actorName = user.role === "admin" ? `Admin (${user.name})` : `Guest (${user.name})`;
      }
    }

    if (!isAuthorized && bookingCode && phone) {
      const cleanBookingCode = bookingCode.toString().trim().toUpperCase().replace(/^#/, "");
      const cleanInputPhone = phone.toString().replace(/\D/g, "");
      const cleanDbPhone = (booking.guest?.phone || "").toString().replace(/\D/g, "");

      if (
        booking.bookingCode.toUpperCase() === cleanBookingCode &&
        cleanDbPhone.endsWith(cleanInputPhone.slice(-10))
      ) {
        isAuthorized = true;
        actorName = `Guest (${booking.guest.name})`;
      }
    }

    if (!isAuthorized) {
      return NextResponse.json(
        { error: "You are not authorized to cancel this booking." },
        { status: 403 }
      );
    }

    // State validation
    if (booking.status === "cancelled") {
      return NextResponse.json(
        { error: "This booking is already cancelled." },
        { status: 400 }
      );
    }

    if (booking.status === "completed") {
      return NextResponse.json(
        { error: "Completed stays cannot be cancelled." },
        { status: 400 }
      );
    }

    if (booking.status === "rejected") {
      return NextResponse.json(
        { error: "This reservation request was already declined." },
        { status: 400 }
      );
    }

    const previousStatus = booking.status;
    const cancelReasonText = reason?.trim() || "Change of travel plans";

    booking.status = "cancelled";
    booking.statusHistory.push({
      status: "cancelled",
      changedBy: actorName,
      note: `Cancelled by ${actorName}. Reason: ${cancelReasonText}`,
      timestamp: new Date(),
    });

    await booking.save();

    // Log to audit trail if AuditLog model exists
    try {
      await AuditLog.create({
        adminId: user?.id,
        adminEmail: user?.email || booking.guest?.email || "guest@website",
        action: "CANCEL_BOOKING",
        entity: "Booking",
        entityId: booking._id.toString(),
        before: { status: previousStatus },
        after: { status: "cancelled", reason: cancelReasonText },
      });
    } catch {
      // Non-blocking if audit fails
    }

    return NextResponse.json({
      success: true,
      message: `Booking #${booking.bookingCode} cancelled successfully.`,
      booking: {
        _id: booking._id.toString(),
        bookingCode: booking.bookingCode,
        status: booking.status,
      },
    });
  } catch (error) {
    console.error("User booking cancel error:", error);
    return NextResponse.json(
      { error: "Failed to process cancellation request." },
      { status: 500 }
    );
  }
}
