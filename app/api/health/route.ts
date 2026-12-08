import { NextResponse } from "next/server";
import connectDB from "@/lib/mongodb";
import User from "@/models/User";

export const dynamic = "force-dynamic";

export async function GET() {
  const hasMongoUri = Boolean(process.env.MONGODB_URI?.trim());
  const hasAuthSecret = Boolean(
    process.env.AUTH_SECRET?.trim() || process.env.NEXTAUTH_SECRET?.trim()
  );

  try {
    await connectDB();
    const usersCount = await User.countDocuments({});
    return NextResponse.json({
      status: "ok",
      database: "connected",
      usersCount,
      env: {
        hasMongoUri,
        hasAuthSecret,
        hasNextAuthUrl: Boolean(process.env.NEXTAUTH_URL?.trim()),
      },
    });
  } catch (err: any) {
    const msg = String(err?.message || "");
    const lower = msg.toLowerCase();
    let reason = "connection_failed";
    if (!hasMongoUri) {
      reason = "missing_mongodb_uri_env";
    } else if (lower.includes("bad auth") || lower.includes("authentication failed")) {
      reason = "atlas_auth_failed_check_password_or_brackets";
    } else if (
      err?.name === "MongooseServerSelectionError" ||
      lower.includes("timed out") ||
      lower.includes("whitelist")
    ) {
      reason = "atlas_network_blocked_allow_0_0_0_0";
    } else if (lower.includes("enotfound") || lower.includes("scheme") || lower.includes("uri")) {
      reason = "invalid_mongodb_uri_format";
    }

    return NextResponse.json(
      {
        status: "error",
        database: "disconnected",
        reason,
        errorName: err?.name || "Error",
        env: {
          hasMongoUri,
          hasAuthSecret,
          hasNextAuthUrl: Boolean(process.env.NEXTAUTH_URL?.trim()),
        },
      },
      { status: 500 }
    );
  }
}
