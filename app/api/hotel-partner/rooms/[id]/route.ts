import { NextResponse } from "next/server";
import { getPartnerHotel } from "@/lib/partner-helpers";
import connectDB from "@/lib/mongodb";
import Room from "@/models/Room";
import Hotel from "@/models/Hotel";

interface RouteParams {
  params: Promise<{ id: string }>;
}

export async function PUT(req: Request, { params }: RouteParams) {
  try {
    const { id } = await params;
    const { error, status, hotel } = await getPartnerHotel();
    if (error || !hotel) {
      return NextResponse.json({ error }, { status });
    }

    const body = await req.json();

    await connectDB();
    const room = await Room.findOne({ _id: id, hotelId: hotel._id });

    if (!room) {
      return NextResponse.json({ error: "Room not found or access denied" }, { status: 404 });
    }

    // Editable fields for hotelier
    if (body.name) room.name = body.name;
    if (body.basePrice !== undefined) room.basePrice = Number(body.basePrice);
    if (body.taxesPercent !== undefined) room.taxesPercent = Number(body.taxesPercent);
    if (body.totalRooms !== undefined) room.totalRooms = Number(body.totalRooms);
    if (body.isActive !== undefined) room.isActive = Boolean(body.isActive);
    if (body.bedType) room.bedType = body.bedType;
    if (body.sizeSqft) room.sizeSqft = Number(body.sizeSqft);
    if (body.maxGuests) room.maxGuests = Number(body.maxGuests);
    if (body.photos && Array.isArray(body.photos)) room.photos = body.photos;

    // Hourly prices updates (min 3h, 4h, 5h, 6h, 12h)
    if (body.hourlyPrices) {
      room.hourlyPrices = {
        hours3: body.hourlyPrices.hours3 !== undefined ? (body.hourlyPrices.hours3 ? Number(body.hourlyPrices.hours3) : null) : room.hourlyPrices?.hours3,
        hours4: body.hourlyPrices.hours4 !== undefined ? (body.hourlyPrices.hours4 ? Number(body.hourlyPrices.hours4) : null) : room.hourlyPrices?.hours4,
        hours5: body.hourlyPrices.hours5 !== undefined ? (body.hourlyPrices.hours5 ? Number(body.hourlyPrices.hours5) : null) : room.hourlyPrices?.hours5,
        hours6: body.hourlyPrices.hours6 !== undefined ? (body.hourlyPrices.hours6 ? Number(body.hourlyPrices.hours6) : null) : room.hourlyPrices?.hours6,
        hours12: body.hourlyPrices.hours12 !== undefined ? (body.hourlyPrices.hours12 ? Number(body.hourlyPrices.hours12) : null) : room.hourlyPrices?.hours12,
      };
    }

    await room.save();

    // Check lowest room price to sync startingPrice on hotel
    const lowestRoom = await Room.findOne({ hotelId: hotel._id, isActive: true })
      .sort({ basePrice: 1 })
      .lean();
    if (lowestRoom) {
      hotel.startingPrice = lowestRoom.basePrice;
      await hotel.save();
    }

    return NextResponse.json({
      message: "Room pricing & inventory updated successfully",
      room,
    });
  } catch (err) {
    console.error("Partner room update error:", err);
    return NextResponse.json({ error: "Failed to update room" }, { status: 500 });
  }
}

export async function DELETE(req: Request, { params }: RouteParams) {
  try {
    const { id } = await params;
    const { error, status, hotel } = await getPartnerHotel();
    if (error || !hotel) {
      return NextResponse.json({ error }, { status });
    }

    await connectDB();
    const result = await Room.deleteOne({ _id: id, hotelId: hotel._id });

    if (result.deletedCount === 0) {
      return NextResponse.json({ error: "Room not found or access denied" }, { status: 404 });
    }

    return NextResponse.json({ message: "Room removed successfully" });
  } catch (err) {
    console.error("Partner room delete error:", err);
    return NextResponse.json({ error: "Failed to delete room" }, { status: 500 });
  }
}

