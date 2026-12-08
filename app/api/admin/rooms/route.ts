import { NextResponse } from "next/server";
import { getCurrentUser } from "@/lib/auth-helpers";
import connectDB from "@/lib/mongodb";
import Room from "@/models/Room";
import Hotel from "@/models/Hotel";
import AuditLog from "@/models/AuditLog";
import { RoomSchema } from "@/validations/room";

export async function GET(req: Request) {
  try {
    const user = await getCurrentUser();
    if (!user || user.role !== "admin") {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const { searchParams } = new URL(req.url);
    const hotelId = searchParams.get("hotelId");

    await connectDB();

    const query: Record<string, unknown> = {};
    if (hotelId) {
      query.hotelId = hotelId;
    }

    const rooms = await Room.find(query)
      .populate("hotelId", "name slug")
      .sort({ createdAt: -1 })
      .lean();

    return NextResponse.json({ rooms });
  } catch (error) {
    return NextResponse.json({ error: "Failed to fetch rooms" }, { status: 500 });
  }
}

export async function POST(req: Request) {
  try {
    const user = await getCurrentUser();
    if (!user || user.role !== "admin") {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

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

    const newRoom: any = await Room.create(data as any);

    // Update startingPrice on Hotel if this room is cheaper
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
      action: "CREATE_ROOM",
      entity: "Room",
      entityId: newRoom._id.toString(),
      after: { name: newRoom.name, basePrice: newRoom.basePrice, hotelId: data.hotelId },
    });

    return NextResponse.json({ message: "Room created successfully", room: newRoom }, { status: 201 });
  } catch (error) {
    console.error("Create room error:", error);
    return NextResponse.json({ error: "Internal server error" }, { status: 500 });
  }
}
