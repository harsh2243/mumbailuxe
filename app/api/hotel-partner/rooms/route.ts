import { NextResponse } from "next/server";
import { getPartnerHotel } from "@/lib/partner-helpers";
import connectDB from "@/lib/mongodb";
import Room from "@/models/Room";
import Hotel from "@/models/Hotel";
import { RoomSchema } from "@/validations/room";

export async function GET() {
  try {
    const { error, status, hotel } = await getPartnerHotel();
    if (error || !hotel) {
      return NextResponse.json({ error }, { status });
    }

    await connectDB();
    const rooms = await Room.find({ hotelId: hotel._id }).sort({ basePrice: 1 }).lean();

    return NextResponse.json({ rooms });
  } catch (err) {
    console.error("Partner rooms GET error:", err);
    return NextResponse.json({ error: "Failed to fetch rooms" }, { status: 500 });
  }
}

export async function POST(req: Request) {
  try {
    const { error, status, hotel } = await getPartnerHotel();
    if (error || !hotel) {
      return NextResponse.json({ error }, { status });
    }

    const body = await req.json();
    // inject hotelId
    body.hotelId = hotel._id.toString();

    const validated = RoomSchema.safeParse(body);
    if (!validated.success) {
      return NextResponse.json(
        { error: "Validation error", issues: validated.error.issues },
        { status: 400 }
      );
    }

    await connectDB();
    const data = validated.data;

    const newRoom: any = await Room.create(data as any);

    // Update starting price if this is lower
    if (!hotel.startingPrice || data.basePrice < hotel.startingPrice) {
      hotel.startingPrice = data.basePrice;
      await hotel.save();
    }

    return NextResponse.json(
      { message: "Room added successfully", room: newRoom },
      { status: 201 }
    );
  } catch (err) {
    console.error("Partner room create error:", err);
    return NextResponse.json({ error: "Failed to create room" }, { status: 500 });
  }
}

