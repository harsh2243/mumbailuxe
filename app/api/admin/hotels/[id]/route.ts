import { NextResponse } from "next/server";
import { getCurrentUser } from "@/lib/auth-helpers";
import connectDB from "@/lib/mongodb";
import Hotel from "@/models/Hotel";
import Room from "@/models/Room";
import Area from "@/models/Area";
import AuditLog from "@/models/AuditLog";
import { HotelSchema } from "@/validations/hotel";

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

    const hotel = await Hotel.findById(id).populate("areaId", "name slug").lean();
    if (!hotel) {
      return NextResponse.json({ error: "Hotel not found" }, { status: 404 });
    }

    return NextResponse.json({ hotel });
  } catch (error) {
    return NextResponse.json({ error: "Failed to fetch hotel" }, { status: 500 });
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
    const validatedData = HotelSchema.safeParse(body);

    if (!validatedData.success) {
      return NextResponse.json(
        { error: "Validation error", issues: validatedData.error.issues },
        { status: 400 }
      );
    }

    await connectDB();
    const existing = await Hotel.findById(id);
    if (!existing) {
      return NextResponse.json({ error: "Hotel not found" }, { status: 404 });
    }

    const data = validatedData.data;

    // Check slug conflict if slug was modified
    if (data.slug !== existing.slug) {
      const slugConflict = await Hotel.findOne({ slug: data.slug, _id: { $ne: id } });
      if (slugConflict) {
        return NextResponse.json({ error: "Slug is already in use by another hotel." }, { status: 409 });
      }
    }

    // Capture before state for audit log
    const beforeState = {
      name: existing.name,
      status: existing.status,
      commissionPercent: existing.commissionPercent,
    };

    const updatedHotel = await Hotel.findByIdAndUpdate(
      id,
      {
        ...data,
        geo: {
          type: "Point",
          coordinates: [data.geo?.lng || 72.8777, data.geo?.lat || 19.076],
        },
      },
      { new: true }
    );

    // Audit log
    await AuditLog.create({
      adminId: user.id,
      adminEmail: user.email || "",
      action: "UPDATE_HOTEL",
      entity: "Hotel",
      entityId: id,
      before: beforeState,
      after: {
        name: updatedHotel?.name,
        status: updatedHotel?.status,
        commissionPercent: updatedHotel?.commissionPercent,
      },
    });

    return NextResponse.json({ message: "Hotel updated successfully", hotel: updatedHotel });
  } catch (error) {
    console.error("Update hotel error:", error);
    return NextResponse.json({ error: "Failed to update hotel" }, { status: 500 });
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

    const hotel = await Hotel.findById(id);
    if (!hotel) {
      return NextResponse.json({ error: "Hotel not found" }, { status: 404 });
    }

    // Soft delete / hide or hard delete
    await Hotel.findByIdAndDelete(id);
    await Room.deleteMany({ hotelId: id });
    await Area.findByIdAndUpdate(hotel.areaId, { $inc: { hotelCount: -1 } });

    await AuditLog.create({
      adminId: user.id,
      adminEmail: user.email || "",
      action: "DELETE_HOTEL",
      entity: "Hotel",
      entityId: id,
      before: { name: hotel.name, slug: hotel.slug },
    });

    return NextResponse.json({ message: "Hotel and associated rooms removed successfully" });
  } catch (error) {
    return NextResponse.json({ error: "Failed to delete hotel" }, { status: 500 });
  }
}
