import { NextResponse } from "next/server";
import { auth } from "@/lib/auth";

export async function GET() {
  try {
    const session = await auth();

    if (!session || !session.user) {
      return NextResponse.json({ authenticated: false, role: null }, { status: 200 });
    }

    return NextResponse.json({
      authenticated: true,
      role: session.user.role || "user",
      name: session.user.name,
      email: session.user.email,
      hotelId: session.user.hotelId || null,
    });
  } catch (err: any) {
    console.error("Auth role GET error:", err);
    return NextResponse.json({ authenticated: false, role: null }, { status: 500 });
  }
}

