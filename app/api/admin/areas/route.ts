import { NextResponse } from "next/server";
import { getCurrentUser } from "@/lib/auth-helpers";
import connectDB from "@/lib/mongodb";
import Area from "@/models/Area";
import AuditLog from "@/models/AuditLog";
import { AreaSchema } from "@/validations/area";

export async function GET() {
  try {
    const user = await getCurrentUser();
    if (!user || user.role !== "admin") {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    await connectDB();
    const areas = await Area.find({}).sort({ popularRank: 1 }).lean();

    return NextResponse.json({ areas });
  } catch (error) {
    return NextResponse.json({ error: "Failed to fetch areas" }, { status: 500 });
  }
}

export async function POST(req: Request) {
  try {
    const user = await getCurrentUser();
    if (!user || user.role !== "admin") {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const body = await req.json();
    const validatedData = AreaSchema.safeParse(body);

    if (!validatedData.success) {
      return NextResponse.json(
        { error: "Validation error", issues: validatedData.error.issues },
        { status: 400 }
      );
    }

    await connectDB();
    const data = validatedData.data;

    const existing = await Area.findOne({ slug: data.slug });
    if (existing) {
      return NextResponse.json(
        { error: "An area with this URL slug already exists." },
        { status: 409 }
      );
    }

    const newArea = await Area.create(data);

    await AuditLog.create({
      adminId: user.id,
      adminEmail: user.email || "",
      action: "CREATE_AREA",
      entity: "Area",
      entityId: newArea._id.toString(),
      after: { name: newArea.name, slug: newArea.slug },
    });

    return NextResponse.json({ message: "Area created successfully", area: newArea }, { status: 201 });
  } catch (error) {
    console.error("Create area error:", error);
    return NextResponse.json({ error: "Internal server error" }, { status: 500 });
  }
}
