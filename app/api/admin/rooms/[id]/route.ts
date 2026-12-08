import { NextResponse } from "next/server";
import { getCurrentUser } from "@/lib/auth-helpers";
import connectDB from "@/lib/mongodb";
import Room from "@/models/Room";
import Hotel from "@/models/Hotel";
import AuditLog from "@/models/AuditLog";
import { RoomSchema } from "@/validations/room";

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

    const room = await Room.findById(id).populate("hotelId", "name slug").lean();
    if (!room) {
      return NextResponse.json({ error: "Room not found" }, { status: 404 });
    }

    return NextResponse.json({ room });
  } catch (error) {
    return NextResponse.json({ error: "Failed to fetch room" }, { status: 500 });
  }
}

export async function PUT(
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
    const validatedData = RoomSchema.safeParse(body);

    if (!validatedData.success) {
      return NextResponse.json(
        { error: "Validation error", issues: validatedData.error.issues },
        { status: 400 }
      );
    }

    await connectDB();
    const data = validatedData.data;

    const updatedRoom = await Room.findByIdAndUpdate(id, data, { new: true });
    if (!updatedRoom) {
      return NextResponse.json({ error: "Room not found" }, { status: 404 });
    }

    // Resync hotel lowest price
    const lowestRoom = await Room.findOne({ hotelId: data.hotelId, isActive: true })
      .sort({ basePrice: 1 })
      .lean();

    if (lowestRoom) {
      await Hotel.findByIdAndUpdate(data.hotelId, { startingPrice: lowestRoom.basePrice });
    }

    // Audit log
    await AuditLog.create({
      adminId: user.id,
      adminEmail: user.email || "",
      action: "UPDATE_ROOM",
      entity: "Room",
      entityId: id,
      after: { name: updatedRoom.name, basePrice: updatedRoom.basePrice },
    });

    return NextResponse.json({ message: "Room updated successfully", room: updatedRoom });
  } catch (error) {
    console.error("Update room error:", error);
    return NextResponse.json({ error: "Failed to update room" }, { status: 500 });
  }
}

export async function DELETE(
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

    const room = await Room.findById(id);
    if (!room) {
      return NextResponse.json({ error: "Room not found" }, { status: 404 });
    }

    await Room.findByIdAndDelete(id);

    // Resync lowest price
    const lowestRoom = await Room.findOne({ hotelId: room.hotelId, isActive: true })
      .sort({ basePrice: 1 })
      .lean();

    if (lowestRoom) {
      await Hotel.findByIdAndUpdate(room.hotelId, { startingPrice: lowestRoom.basePrice });
    }

    await AuditLog.create({
      adminId: user.id,
      adminEmail: user.email || "",
      action: "DELETE_ROOM",
      entity: "Room",
      entityId: id,
      before: { name: room.name, basePrice: room.basePrice },
    });

    return NextResponse.json({ message: "Room deleted successfully" });
  } catch (error) {
    return NextResponse.json({ error: "Failed to delete room" }, { status: 500 });
  }
}
