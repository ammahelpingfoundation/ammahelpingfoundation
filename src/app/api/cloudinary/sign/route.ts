import { NextResponse } from "next/server";
import { getCurrentProfile, getCurrentUser } from "@/lib/auth";
import { createUploadSignature } from "@/lib/cloudinary";
import { isCloudinaryServerConfigured } from "@/lib/env";

const ALLOWED_SUBFOLDERS = new Set(["gallery", "blog", "receipts"]);

export async function POST(request: Request) {
  const user = await getCurrentUser();
  if (!user) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const profile = await getCurrentProfile();
  if (profile?.role !== "admin") {
    return NextResponse.json({ error: "Forbidden" }, { status: 403 });
  }

  if (!isCloudinaryServerConfigured()) {
    return NextResponse.json(
      {
        error:
          "Cloudinary is not configured. Add the cloud name, API key and secret to .env.local.",
      },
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
    const message =
      error instanceof Error ? error.message : "Could not sign the upload.";
    return NextResponse.json({ error: message }, { status: 500 });
  }
}
