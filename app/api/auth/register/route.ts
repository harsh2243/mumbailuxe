import { NextResponse } from "next/server";
import bcrypt from "bcryptjs";
import connectDB from "@/lib/mongodb";
import User from "@/models/User";
import { RegisterSchema } from "@/validations/auth";

export async function POST(req: Request) {
  try {
    const body = await req.json();
    const validatedData = RegisterSchema.safeParse(body);

    if (!validatedData.success) {
      return NextResponse.json(
        { error: "Invalid form data", issues: validatedData.error.issues },
        { status: 400 }
      );
    }

    const { name, email, phone, password } = validatedData.data;

    await connectDB();

    const existingUser = await User.findOne({ email });
    if (existingUser) {
      return NextResponse.json(
        { error: "An account with this email address already exists." },
        { status: 409 }
      );
    }

    const salt = await bcrypt.genSalt(12);
    const passwordHash = await bcrypt.hash(password, salt);

    const newUser = await User.create({
      name,
      email,
      phone,
      passwordHash,
      role: "user",
    });

    return NextResponse.json(
      {
        message: "Registration successful",
        user: {
          id: newUser._id.toString(),
          name: newUser.name,
          email: newUser.email,
          role: newUser.role,
        },
      },
      { status: 201 }
    );
  } catch (error: any) {
    console.error("Registration error:", error);
    if (error?.code === 11000) {
      return NextResponse.json(
        { error: "An account with this email address already exists." },
        { status: 409 }
      );
    }

    const msg = String(error?.message || "");
    const lower = msg.toLowerCase();
    let userMessage =
      "Unable to create account right now. Please check database configuration and try again.";

    if (lower.includes("mongodb_uri") && lower.includes("missing")) {
      userMessage =
        "Database not configured: MONGODB_URI environment variable is missing in Vercel Project Settings.";
    } else if (lower.includes("bad auth") || lower.includes("authentication failed")) {
      userMessage =
        "Database authentication failed: Check MONGODB_URI password in Vercel (remove any < > angle brackets around password).";
    } else if (
      error?.name === "MongooseServerSelectionError" ||
      lower.includes("server selection") ||
      lower.includes("timed out") ||
      lower.includes("whitelist") ||
      lower.includes("econnrefused")
    ) {
      userMessage =
        "Cannot connect to MongoDB Atlas from server. Enable 0.0.0.0/0 (Allow Access from Anywhere) in MongoDB Atlas -> Network Access.";
    } else if (lower.includes("uri") || lower.includes("scheme") || lower.includes("enotfound")) {
      userMessage =
        "Invalid MONGODB_URI format in environment variables. Verify your MongoDB Atlas connection string.";
    }

    return NextResponse.json({ error: userMessage }, { status: 500 });
  }
}
