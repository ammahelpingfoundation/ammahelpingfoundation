import { NextResponse } from "next/server";
import { getCurrentProfile, getCurrentUser } from "@/lib/auth";
import { createUploadSignature } from "@/lib/cloudinary";
import { isCloudinaryServerConfigured } from "@/lib/env";

const ALLOWED_SUBFOLDERS = new Set(["gallery", "blog", "receipts"]);

export async function POST(request: Request) {
  const user = await getCurrentUser();
  if (!user) {
    return NextResponse.json(
      { error: "Please sign in to upload images." },
      { status: 401 },
    );
  }

  const profile = await getCurrentProfile();
  if (profile?.role !== "admin") {
    return NextResponse.json(
      { error: "You don’t have permission to upload images." },
      { status: 403 },
    );
  }

  if (!isCloudinaryServerConfigured()) {
    return NextResponse.json(
      { error: "Image uploads are temporarily unavailable. Please try again later." },
      { status: 500 },
    );
  }

  let subfolder: string | undefined;
  try {
    const body = (await request.json()) as { subfolder?: unknown };
    if (typeof body.subfolder === "string" && ALLOWED_SUBFOLDERS.has(body.subfolder)) {
      subfolder = body.subfolder;
    }
  } catch {
    // Empty body is fine; fall back to the root upload folder.
  }

  try {
    return NextResponse.json(createUploadSignature(subfolder));
  } catch (error) {
    console.error("Could not create an image upload signature:", error);
    return NextResponse.json(
      { error: "We couldn’t prepare the image upload. Please try again." },
      { status: 500 },
    );
  }
}
