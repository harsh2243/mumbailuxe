import { NextResponse } from "next/server";
import { getCurrentUser } from "@/lib/auth-helpers";
import connectDB from "@/lib/mongodb";
import Area from "@/models/Area";
import AuditLog from "@/models/AuditLog";
import { AreaSchema } from "@/validations/area";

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

    const area = await Area.findById(id).lean();
    if (!area) {
      return NextResponse.json({ error: "Area not found" }, { status: 404 });
    }

    return NextResponse.json({ area });
  } catch (error) {
    return NextResponse.json({ error: "Failed to fetch area" }, { status: 500 });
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
    const validatedData = AreaSchema.safeParse(body);

    if (!validatedData.success) {
      return NextResponse.json(
        { error: "Validation error", issues: validatedData.error.issues },
        { status: 400 }
      );
    }

    await connectDB();
    const data = validatedData.data;

    // Check slug collision
    const existing = await Area.findOne({ slug: data.slug, _id: { $ne: id } });
    if (existing) {
      return NextResponse.json({ error: "This area slug is already used." }, { status: 409 });
    }

    const updatedArea = await Area.findByIdAndUpdate(id, data, { new: true });
    if (!updatedArea) {
      return NextResponse.json({ error: "Area not found" }, { status: 404 });
    }

    await AuditLog.create({
      adminId: user.id,
      adminEmail: user.email || "",
      action: "UPDATE_AREA",
      entity: "Area",
      entityId: id,
      after: { name: updatedArea.name, slug: updatedArea.slug },
    });

    return NextResponse.json({ message: "Area updated successfully", area: updatedArea });
  } catch (error) {
    console.error("Update area error:", error);
    return NextResponse.json({ error: "Internal server error" }, { status: 500 });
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

    await Area.findByIdAndDelete(id);

    await AuditLog.create({
      adminId: user.id,
      adminEmail: user.email || "",
      action: "DELETE_AREA",
      entity: "Area",
      entityId: id,
    });

    return NextResponse.json({ message: "Area removed successfully" });
  } catch (error) {
    return NextResponse.json({ error: "Failed to delete area" }, { status: 500 });
  }
}
