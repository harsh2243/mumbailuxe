import { NextResponse } from "next/server";
import { getPartnerHotel } from "@/lib/partner-helpers";
import connectDB from "@/lib/mongodb";
import Hotel from "@/models/Hotel";
import { z } from "zod";

const DocumentUploadSchema = z.object({
  type: z.enum([
    "gst",
    "trade_license",
    "property_lease",
    "owner_id",
    "bank_cheque",
    "fire_safety",
  ]),
  name: z.string().min(2, "Document name is required"),
  fileUrl: z.string().min(5, "Document URL / file path is required"),
  notes: z.string().optional().default(""),
});

export async function GET() {
  try {
    const { error, status, hotel } = await getPartnerHotel();
    if (error || !hotel) {
      return NextResponse.json({ error }, { status });
    }

    return NextResponse.json({
      documents: hotel.documents || [],
      verificationStatus: hotel.verificationStatus || "pending_verification",
      verificationNotes: hotel.verificationNotes || "",
      isLive: hotel.verificationStatus === "verified" && hotel.status === "published",
    });
  } catch (err) {
    console.error("Partner documents GET error:", err);
    return NextResponse.json({ error: "Failed to fetch documents" }, { status: 500 });
  }
}

export async function POST(req: Request) {
  try {
    const { error, status, hotel } = await getPartnerHotel();
    if (error || !hotel) {
      return NextResponse.json({ error }, { status });
    }

    const body = await req.json();
    const validated = DocumentUploadSchema.safeParse(body);

    if (!validated.success) {
      return NextResponse.json(
        { error: "Validation error", issues: validated.error.issues },
        { status: 400 }
      );
    }

    const { type, name, fileUrl, notes } = validated.data;

    // Remove existing document of same type if re-uploading
    const existingDocs = (hotel.documents || []).filter((doc: any) => doc.type !== type);

    const newDoc = {
      type,
      name,
      fileUrl,
      uploadedAt: new Date(),
      status: "pending" as const,
      notes,
    };

    existingDocs.push(newDoc as any);
    hotel.documents = existingDocs as any;

    // If hotel was previously rejected, setting documents resets to pending_verification
    if (hotel.verificationStatus === "rejected") {
      hotel.verificationStatus = "pending_verification";
      hotel.verificationNotes = "New compliance documents re-submitted for review.";
    }

    await hotel.save();

    return NextResponse.json({
      message: `${name} uploaded successfully and queued for verification.`,
      document: newDoc,
      documents: hotel.documents,
      verificationStatus: hotel.verificationStatus,
    });
  } catch (err) {
    console.error("Partner document upload error:", err);
    return NextResponse.json({ error: "Failed to upload document" }, { status: 500 });
  }
}

