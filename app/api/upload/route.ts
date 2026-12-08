import { NextResponse } from "next/server";
import { writeFile, mkdir } from "fs/promises";
import path from "path";
import crypto from "crypto";

function hasRealCloudinaryConfig() {
  const cloudName = process.env.CLOUDINARY_CLOUD_NAME;
  const apiKey = process.env.CLOUDINARY_API_KEY;
  const apiSecret = process.env.CLOUDINARY_API_SECRET;
  if (!cloudName || !apiKey || !apiSecret) return false;
  if (
    cloudName === "demo" ||
    cloudName === "your_cloud_name" ||
    apiKey === "your_api_key" ||
    apiKey === "123456789" ||
    apiSecret === "your_api_secret" ||
    apiSecret === "sample_secret"
  ) {
    return false;
  }
  return true;
}

async function uploadToCloudinary(buffer: Buffer, mimeType: string, filename: string) {
  const cloudName = process.env.CLOUDINARY_CLOUD_NAME!;
  const apiKey = process.env.CLOUDINARY_API_KEY!;
  const apiSecret = process.env.CLOUDINARY_API_SECRET!;
  const timestamp = Math.floor(Date.now() / 1000).toString();
  const folder = "mumbai-luxe-hotels";

  const signaturePayload = `folder=${folder}&timestamp=${timestamp}${apiSecret}`;
  const signature = crypto.createHash("sha1").update(signaturePayload).digest("hex");

  const dataUri = `data:${mimeType};base64,${buffer.toString("base64")}`;
  const body = new FormData();
  body.append("file", dataUri);
  body.append("api_key", apiKey);
  body.append("timestamp", timestamp);
  body.append("folder", folder);
  body.append("signature", signature);

  const res = await fetch(`https://api.cloudinary.com/v1_1/${cloudName}/auto/upload`, {
    method: "POST",
    body,
  });

  if (!res.ok) {
    const errText = await res.text();
    throw new Error(`Cloudinary upload failed: ${errText}`);
  }

  const json = await res.json();
  return json.secure_url as string;
}

export async function POST(req: Request) {
  try {
    const formData = await req.formData();
    const file = formData.get("file") as File | null;

    if (!file) {
      return NextResponse.json({ error: "No file uploaded" }, { status: 400 });
    }

    const bytes = await file.arrayBuffer();
    const buffer = Buffer.from(bytes);
    const originalName = file.name || "upload.jpg";
    const mimeType = file.type || "application/octet-stream";

    // 1. Prefer Cloudinary when real credentials are configured (works everywhere including Vercel)
    if (hasRealCloudinaryConfig()) {
      const cloudUrl = await uploadToCloudinary(buffer, mimeType, originalName);
      return NextResponse.json({
        url: cloudUrl,
        fileName: originalName,
        size: file.size,
        mimeType,
        success: true,
      });
    }

    // 2. Try local disk storage in non-serverless environments
    if (!process.env.VERCEL) {
      try {
        const ext = path.extname(originalName).toLowerCase() || ".jpg";
        const randomHex = crypto.randomBytes(8).toString("hex");
        const safeBaseName = path
          .basename(originalName, ext)
          .toLowerCase()
          .replace(/[^a-z0-9_-]/g, "_");
        const filename = `${Date.now()}-${randomHex}-${safeBaseName}${ext}`;

        const uploadDir = path.join(process.cwd(), "public", "uploads");
        await mkdir(uploadDir, { recursive: true });

        const filePath = path.join(uploadDir, filename);
        await writeFile(filePath, buffer);

        return NextResponse.json({
          url: `/uploads/${filename}`,
          fileName: originalName,
          size: file.size,
          mimeType,
          success: true,
        });
      } catch (fsErr: any) {
        if (fsErr?.code !== "EROFS" && fsErr?.code !== "EACCES") {
          throw fsErr;
        }
      }
    }

    // 3. Serverless read-only filesystem fallback (Vercel without Cloudinary):
    // Encode files <= 4MB as base64 Data URL so uploads work without crashing with 500 EROFS.
    const maxInlineBytes = 4 * 1024 * 1024;
    if (buffer.byteLength > maxInlineBytes) {
      return NextResponse.json(
        {
          error:
            "File exceeds 4MB limit on serverless hosting without Cloudinary configured. Please compress the file or configure CLOUDINARY_* env vars.",
        },
        { status: 400 }
      );
    }

    const dataUrl = `data:${mimeType};base64,${buffer.toString("base64")}`;
    return NextResponse.json({
      url: dataUrl,
      fileName: originalName,
      size: file.size,
      mimeType,
      success: true,
    });
  } catch (err: any) {
    console.error("File upload error:", err);
    return NextResponse.json(
      { error: err.message || "Failed to upload file from device" },
      { status: 500 }
    );
  }
}

