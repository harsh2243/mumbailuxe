import { NextResponse } from "next/server";
import { getCurrentUser } from "@/lib/auth-helpers";
import connectDB from "@/lib/mongodb";
import User from "@/models/User";
import AuditLog from "@/models/AuditLog";
import bcrypt from "bcryptjs";
import { validateIndianMobileNumber } from "@/lib/utils";

// GET: List all admin accounts
export async function GET() {
  try {
    const currentUser = await getCurrentUser();
    if (!currentUser || currentUser.role !== "admin") {
      return NextResponse.json({ error: "Unauthorized access" }, { status: 401 });
    }

    await connectDB();

    const admins = await User.find({ role: "admin" })
      .select("name email phone role createdAt updatedAt")
      .sort({ createdAt: -1 })
      .lean();

    return NextResponse.json({ admins });
  } catch (err: any) {
    console.error("Admins GET error:", err);
    return NextResponse.json(
      { error: err.message || "Failed to fetch admin accounts" },
      { status: 500 }
    );
  }
}

// POST: Create a new admin account
export async function POST(req: Request) {
  try {
    const currentUser = await getCurrentUser();
    if (!currentUser || currentUser.role !== "admin") {
      return NextResponse.json({ error: "Unauthorized access" }, { status: 401 });
    }

    const body = await req.json();
    const { name, email, password, phone } = body;

    if (!name || !email || !password) {
      return NextResponse.json(
        { error: "Name, email, and password are required" },
        { status: 400 }
      );
    }

    if (password.length < 6) {
      return NextResponse.json(
        { error: "Password must be at least 6 characters" },
        { status: 400 }
      );
    }

    if (phone && phone.trim()) {
      const phoneValidation = validateIndianMobileNumber(phone);
      if (!phoneValidation.isValid) {
        return NextResponse.json(
          { error: phoneValidation.error || "Please enter a valid 10-digit mobile number." },
          { status: 400 }
        );
      }
    }

    await connectDB();

    const normalizedEmail = email.trim().toLowerCase();

    // Check if email already exists
    const existing = await User.findOne({ email: normalizedEmail });
    if (existing) {
      return NextResponse.json(
        { error: `An account with email "${normalizedEmail}" already exists` },
        { status: 400 }
      );
    }

    const passwordHash = await bcrypt.hash(password, 10);

    const newAdmin = await User.create({
      name: name.trim(),
      email: normalizedEmail,
      phone: phone ? phone.trim() : "",
      passwordHash,
      role: "admin",
      emailVerified: new Date(),
    });

    await AuditLog.create({
      adminId: currentUser.id,
      adminEmail: currentUser.email || "",
      action: "CREATE_ADMIN_ACCOUNT",
      entity: "User",
      entityId: newAdmin._id.toString(),
      after: {
        adminName: newAdmin.name,
        adminEmail: newAdmin.email,
      },
    });

    return NextResponse.json(
      {
        message: "New admin account created successfully!",
        admin: {
          id: newAdmin._id,
          name: newAdmin.name,
          email: newAdmin.email,
          phone: newAdmin.phone,
          role: newAdmin.role,
          createdAt: newAdmin.createdAt,
        },
      },
      { status: 201 }
    );
  } catch (err: any) {
    console.error("Admins POST error:", err);
    return NextResponse.json(
      { error: err.message || "Failed to create admin account" },
      { status: 500 }
    );
  }
}

// DELETE: Delete an admin account
export async function DELETE(req: Request) {
  try {
    const currentUser = await getCurrentUser();
    if (!currentUser || currentUser.role !== "admin") {
      return NextResponse.json({ error: "Unauthorized access" }, { status: 401 });
    }

    const { searchParams } = new URL(req.url);
    const adminId = searchParams.get("id");

    if (!adminId) {
      return NextResponse.json({ error: "Admin ID is required" }, { status: 400 });
    }

    if (adminId === currentUser.id) {
      return NextResponse.json(
        { error: "Security restriction: You cannot delete your own admin account." },
        { status: 400 }
      );
    }

    await connectDB();

    const adminToDelete = await User.findById(adminId);
    if (!adminToDelete || adminToDelete.role !== "admin") {
      return NextResponse.json({ error: "Admin account not found" }, { status: 404 });
    }

    await User.findByIdAndDelete(adminId);

    await AuditLog.create({
      adminId: currentUser.id,
      adminEmail: currentUser.email || "",
      action: "DELETE_ADMIN_ACCOUNT",
      entity: "User",
      entityId: adminId,
      before: {
        deletedEmail: adminToDelete.email,
      },
    });

    return NextResponse.json({ message: "Admin account deleted successfully" });
  } catch (err: any) {
    console.error("Admins DELETE error:", err);
    return NextResponse.json(
      { error: err.message || "Failed to delete admin account" },
      { status: 500 }
    );
  }
}

