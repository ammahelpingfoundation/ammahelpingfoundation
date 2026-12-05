export type CloudinaryUpload = {
  secure_url: string;
  public_id: string;
  width: number;
  height: number;
};

type Signature = {
  cloudName: string;
  apiKey: string;
  timestamp: number;
  folder: string;
  signature: string;
};

/**
 * Browser-side signed upload. The small signature endpoint is admin-only, so
 * this never exposes the Cloudinary API secret.
 */
export async function uploadImageToCloudinary(
  file: File,
  subfolder: "gallery" | "blog" | "receipts",
): Promise<CloudinaryUpload> {
  const signResponse = await fetch("/api/cloudinary/sign", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ subfolder }),
  });

  const signature = (await signResponse.json()) as Signature | { error: string };

  if (!signResponse.ok || "error" in signature) {
    throw new Error(
      "error" in signature
        ? signature.error
        : "We couldn’t prepare the image upload. Please try again.",
    );
  }

  const form = new FormData();
  form.append("file", file);
  form.append("api_key", signature.apiKey);
  form.append("timestamp", String(signature.timestamp));
  form.append("folder", signature.folder);
  form.append("signature", signature.signature);

  const uploadResponse = await fetch(
    `https://api.cloudinary.com/v1_1/${signature.cloudName}/image/upload`,
    { method: "POST", body: form },
  );

  const uploaded = (await uploadResponse.json()) as
    | CloudinaryUpload
    | { error?: { message?: string } };

  if (!uploadResponse.ok || !("secure_url" in uploaded)) {
    throw new Error(
      uploadResponse.status === 413
        ? "This image is too large to upload. Choose a smaller image and try again."
        : "The image couldn’t be uploaded. Check your connection and try again.",
    );
  }

  return uploaded;
}
