import { NextResponse } from "next/server";
import { getCurrentUser } from "@/lib/auth-helpers";
import connectDB from "@/lib/mongodb";
import Hotel from "@/models/Hotel";
import AuditLog from "@/models/AuditLog";

export async function GET() {
  try {
    const user = await getCurrentUser();
    if (!user || user.role !== "admin") {
      return NextResponse.json({ error: "Unauthorized access" }, { status: 401 });
    }

    await connectDB();

    const hotels = await Hotel.find({})
      .populate("ownerId", "name email phone")
      .populate("areaId", "name slug")
      .sort({ createdAt: -1 })
      .lean();

    return NextResponse.json({ hotels });
  } catch (err) {
    console.error("Admin verifications GET error:", err);
    return NextResponse.json({ error: "Failed to fetch verifications" }, { status: 500 });
  }
}

export async function POST(req: Request) {
  try {
    const user = await getCurrentUser();
    if (!user || user.role !== "admin") {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const body = await req.json();
    const { hotelId, action, notes } = body;

    if (!hotelId || !["approve", "reject"].includes(action)) {
      return NextResponse.json({ error: "Invalid action parameters" }, { status: 400 });
    }

    await connectDB();
    const hotel = await Hotel.findById(hotelId);
    if (!hotel) {
      return NextResponse.json({ error: "Hotel not found" }, { status: 404 });
    }

    if (action === "approve") {
      hotel.verificationStatus = "verified";
      hotel.status = "published"; // Immediately live on public website
      hotel.verificationNotes = notes || "All compliance documents verified & property approved by admin.";

      // Mark all uploaded documents as verified
      if (hotel.documents && hotel.documents.length > 0) {
        hotel.documents = hotel.documents.map((doc: any) => ({
          ...doc,
          status: "verified",
        })) as any;
      }
    } else {
      hotel.verificationStatus = "rejected";
      hotel.verificationNotes = notes || "Verification rejected. Please re-upload valid government certificates.";
    }

    await hotel.save();

    await AuditLog.create({
      adminId: user.id,
      adminEmail: user.email || "",
      action: action === "approve" ? "VERIFY_HOTEL" : "REJECT_HOTEL",
      entity: "Hotel",
      entityId: hotel._id.toString(),
      after: {
        verificationStatus: hotel.verificationStatus,
        status: hotel.status,
        notes: hotel.verificationNotes,
      },
    });

    return NextResponse.json({
      message:
        action === "approve"
          ? "Hotel verified successfully and published live to Mumbai Luxe website!"
          : "Hotel verification marked as rejected with notes.",
      hotel,
    });
  } catch (err) {
    console.error("Admin verification action error:", err);
    return NextResponse.json({ error: "Failed to process verification" }, { status: 500 });
  }
}

