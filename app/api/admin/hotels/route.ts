import { NextResponse } from "next/server";
import { getCurrentUser } from "@/lib/auth-helpers";
import connectDB from "@/lib/mongodb";
import Hotel from "@/models/Hotel";
import Area from "@/models/Area";
import AuditLog from "@/models/AuditLog";
import { HotelSchema } from "@/validations/hotel";

export async function GET(req: Request) {
  try {
    const user = await getCurrentUser();
    if (!user || user.role !== "admin") {
      return NextResponse.json({ error: "Unauthorized access" }, { status: 401 });
    }

    const { searchParams } = new URL(req.url);
    const search = searchParams.get("search") || "";
    const status = searchParams.get("status") || "";
    const areaId = searchParams.get("areaId") || "";

    await connectDB();

    const query: Record<string, unknown> = {};
    if (search) {
      query.$or = [
        { name: { $regex: search, $options: "i" } },
        { address: { $regex: search, $options: "i" } },
      ];
    }
    if (status && status !== "all") {
      query.status = status;
    }
    if (areaId) {
      query.areaId = areaId;
    }

    const hotels = await Hotel.find(query)
      .populate("areaId", "name slug")
      .sort({ createdAt: -1 })
      .lean();

    return NextResponse.json({ hotels });
  } catch (error) {
    console.error("Admin hotels fetch error:", error);
    return NextResponse.json({ error: "Failed to fetch hotels" }, { status: 500 });
  }
}

export async function POST(req: Request) {
  try {
    const user = await getCurrentUser();
    if (!user || user.role !== "admin") {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const body = await req.json();
    const validatedData = HotelSchema.safeParse(body);

    if (!validatedData.success) {
      return NextResponse.json(
        { error: "Validation error", issues: validatedData.error.issues },
        { status: 400 }
      );
    }

    await connectDB();

    const data = validatedData.data;

    // Check slug uniqueness
    const existing = await Hotel.findOne({ slug: data.slug });
    if (existing) {
      return NextResponse.json(
        { error: "A hotel with this URL slug already exists. Please pick a unique slug." },
        { status: 409 }
      );
    }

    const areaDoc = await Area.findById(data.areaId);
    const resolvedSubcity = data.subcity || areaDoc?.subcity || "Western Suburbs";

    const newHotel = await Hotel.create({
      ...data,
      subcity: resolvedSubcity,
      geo: {
        type: "Point",
        coordinates: [data.geo?.lng || 72.8777, data.geo?.lat || 19.076],
      },
    });

    // Increment hotelCount on Area
    await Area.findByIdAndUpdate(data.areaId, { $inc: { hotelCount: 1 } });

    // Log admin action
    await AuditLog.create({
      adminId: user.id,
      adminEmail: user.email || "",
      action: "CREATE_HOTEL",
      entity: "Hotel",
      entityId: newHotel._id.toString(),
      after: { name: newHotel.name, slug: newHotel.slug, commission: newHotel.commissionPercent },
    });

    return NextResponse.json({ message: "Hotel created successfully", hotel: newHotel }, { status: 201 });
  } catch (error) {
    console.error("Create hotel error:", error);
    return NextResponse.json({ error: "Internal server error" }, { status: 500 });
  }
}
