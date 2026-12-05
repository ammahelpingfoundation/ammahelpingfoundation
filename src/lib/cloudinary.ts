import { v2 as cloudinary } from "cloudinary";
import {
  cloudinaryCloudName,
  cloudinaryUploadFolder,
  isCloudinaryServerConfigured,
} from "@/lib/env";

let configured = false;

function getCloudinary() {
  if (!isCloudinaryServerConfigured()) {
    throw new Error(
      "Cloudinary is not configured. Add NEXT_PUBLIC_CLOUDINARY_CLOUD_NAME, CLOUDINARY_API_KEY and CLOUDINARY_API_SECRET to .env.local.",
    );
  }

  if (!configured) {
    cloudinary.config({
      cloud_name: cloudinaryCloudName,
      api_key: process.env.CLOUDINARY_API_KEY,
      api_secret: process.env.CLOUDINARY_API_SECRET,
      secure: true,
    });
    configured = true;
  }

  return cloudinary;
}

export type UploadSignature = {
  cloudName: string;
  apiKey: string;
  timestamp: number;
  folder: string;
  signature: string;
};

/**
 * Signs a direct browser upload. Only the timestamp, folder and public id are
 * signed, so the browser cannot alter the destination or inject other params
 * that change the asset type.
 */
export function createUploadSignature(subfolder?: string): UploadSignature {
  const client = getCloudinary();
  const folder = subfolder
    ? `${cloudinaryUploadFolder}/${subfolder.replace(/^\/+|\/+$/g, "")}`
    : cloudinaryUploadFolder;
  const timestamp = Math.round(Date.now() / 1000);

  const signature = client.utils.api_sign_request(
    { timestamp, folder },
    process.env.CLOUDINARY_API_SECRET as string,
  );

  return {
    cloudName: cloudinaryCloudName,
    apiKey: process.env.CLOUDINARY_API_KEY as string,
    timestamp,
    folder,
    signature,
  };
}

export async function destroyCloudinaryAsset(publicId: string) {
  const client = getCloudinary();
  await client.uploader.destroy(publicId, { invalidate: true });
}
