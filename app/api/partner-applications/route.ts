import { NextResponse } from "next/server";
import { getCurrentUser } from "@/lib/auth-helpers";
import connectDB from "@/lib/mongodb";
import PartnerApplication from "@/models/PartnerApplication";
import { validateIndianMobileNumber } from "@/lib/utils";

// POST: Public submission from footer "List Your Hotel / Partner With Us"
export async function POST(req: Request) {
  try {
    const body = await req.json();
    const { hotelName, ownerName, phone, email, area, address, roomCount, notes } = body;

    if (!hotelName || !ownerName || !phone || !email || !area) {
      return NextResponse.json(
        { error: "Please fill in all required fields (Hotel Name, Owner Name, Phone, Email, Area)." },
        { status: 400 }
      );
    }

    const phoneValidation = validateIndianMobileNumber(phone);
    if (!phoneValidation.isValid) {
      return NextResponse.json(
        { error: phoneValidation.error || "Please provide a valid 10-digit Indian mobile number." },
        { status: 400 }
      );
    }

    await connectDB();

    const application = await PartnerApplication.create({
      hotelName: hotelName.trim(),
      ownerName: ownerName.trim(),
      phone: phoneValidation.formatted || phone.trim(),
      email: email.trim().toLowerCase(),
      area: area.trim(),
      address: address ? address.trim() : "",
      roomCount: Number(roomCount) || 10,
      notes: notes ? notes.trim() : "",
      status: "pending",
    });

    return NextResponse.json(
      {
        message:
          "Partnership application submitted successfully. Our team will contact you to issue your hotel login credentials.",
        applicationId: application._id,
      },
      { status: 201 }
    );
  } catch (err: any) {
    console.error("Partner application POST error:", err);
    return NextResponse.json(
      { error: err.message || "Failed to submit partnership application" },
      { status: 500 }
    );
  }
}

// GET: Admin-only retrieval of all applications
export async function GET() {
  try {
    const user = await getCurrentUser();
    if (!user || user.role !== "admin") {
      return NextResponse.json({ error: "Unauthorized access" }, { status: 401 });
    }

    await connectDB();

    const applications = await PartnerApplication.find({})
      .populate("createdUserId", "name email phone")
      .populate("createdHotelId", "name slug verificationStatus")
      .sort({ createdAt: -1 })
      .lean();

    return NextResponse.json({ applications });
  } catch (err: any) {
    console.error("Partner application GET error:", err);
    return NextResponse.json(
      { error: err.message || "Failed to fetch partner applications" },
      { status: 500 }
    );
  }
}

// PATCH: Admin updates status or notes
export async function PATCH(req: Request) {
  try {
    const user = await getCurrentUser();
    if (!user || user.role !== "admin") {
      return NextResponse.json({ error: "Unauthorized access" }, { status: 401 });
    }

    const body = await req.json();
    const { id, status, adminNotes } = body;

    if (!id) {
      return NextResponse.json({ error: "Application ID is required" }, { status: 400 });
    }

    await connectDB();

    const application = await PartnerApplication.findById(id);
    if (!application) {
      return NextResponse.json({ error: "Application not found" }, { status: 404 });
    }

    if (status) application.status = status;
    if (adminNotes !== undefined) application.adminNotes = adminNotes;

    await application.save();

    return NextResponse.json({ message: "Application updated successfully", application });
  } catch (err: any) {
    console.error("Partner application PATCH error:", err);
    return NextResponse.json(
      { error: err.message || "Failed to update application" },
      { status: 500 }
    );
  }
}

