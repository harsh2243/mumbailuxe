import { NextResponse } from "next/server";
import { getPartnerHotel } from "@/lib/partner-helpers";
import connectDB from "@/lib/mongodb";
import Hotel from "@/models/Hotel";

export async function GET() {
  try {
    const { error, status, hotel } = await getPartnerHotel();
    if (error || !hotel) {
      return NextResponse.json({ error }, { status });
    }

    await hotel.populate("areaId", "name slug");
    return NextResponse.json({ hotel });
  } catch (err) {
    console.error("Partner hotel GET error:", err);
    return NextResponse.json({ error: "Failed to fetch hotel details" }, { status: 500 });
  }
}

export async function PUT(req: Request) {
  try {
    const { error, status, hotel } = await getPartnerHotel();
    if (error || !hotel) {
      return NextResponse.json({ error }, { status });
    }

    const body = await req.json();

    // Editable fields for hotel partners
    if (body.address) hotel.address = body.address;
    if (body.shortDescription) hotel.shortDescription = body.shortDescription;
    if (body.fullDescription) hotel.fullDescription = body.fullDescription;
    if (body.contactPhone) hotel.contactPhone = body.contactPhone;
    if (body.photos && Array.isArray(body.photos)) hotel.photos = body.photos;
    if (body.amenities && Array.isArray(body.amenities)) hotel.amenities = body.amenities;
    if (body.policies) {
      hotel.policies = {
        ...hotel.policies,
        ...body.policies,
      };
    }
    if (body.startingPrice) hotel.startingPrice = Number(body.startingPrice);

    await hotel.save();

    return NextResponse.json({
      message: "Hotel profile updated successfully",
      hotel,
    });
  } catch (err) {
    console.error("Partner hotel PUT error:", err);
    return NextResponse.json({ error: "Failed to update hotel profile" }, { status: 500 });
  }
}

