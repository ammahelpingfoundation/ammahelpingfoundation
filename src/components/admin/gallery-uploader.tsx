"use client";

import Image from "next/image";
import { useEffect, useRef, useState } from "react";
import { ImagePlus, Loader2, Upload } from "lucide-react";
import { toast } from "sonner";
import { saveGalleryImage } from "@/app/actions/gallery";

type Signature = {
  cloudName: string;
  apiKey: string;
  timestamp: number;
  folder: string;
  signature: string;
};

type CloudinaryUpload = {
  secure_url: string;
  public_id: string;
  width: number;
  height: number;
};

const inputClass =
  "w-full rounded-xl border border-zinc-700 bg-zinc-800 px-4 py-2.5 text-sm text-zinc-100 outline-none transition focus:border-brand-500 focus:ring-4 focus:ring-brand-500/15";
const labelClass = "mb-1.5 block text-sm font-medium text-zinc-300";

export function GalleryUploader() {
  const [file, setFile] = useState<File | null>(null);
  const [preview, setPreview] = useState<string | null>(null);
  const [title, setTitle] = useState("");
  const [altText, setAltText] = useState("");
  const [uploading, setUploading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const previewUrlRef = useRef<string | null>(null);

  useEffect(() => {
    return () => {
      if (previewUrlRef.current) URL.revokeObjectURL(previewUrlRef.current);
    };
  }, []);

  function selectFile(next: File | null) {
    if (previewUrlRef.current) URL.revokeObjectURL(previewUrlRef.current);
    previewUrlRef.current = next ? URL.createObjectURL(next) : null;
    setPreview(previewUrlRef.current);
    setFile(next);
  }

  async function onSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setError(null);

    if (!file) {
      setError("Choose an image to upload.");
      return;
    }

    if (!altText.trim()) {
      setError("Add a short description of the photo.");
      return;
    }

    setUploading(true);
    try {
      const signResponse = await fetch("/api/cloudinary/sign", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ subfolder: "gallery" }),
      });
      const signature = (await signResponse.json()) as
        | Signature
        | { error: string };

      if (!signResponse.ok || "error" in signature) {
        throw new Error(
          "error" in signature ? signature.error : "Could not sign the upload.",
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
          ("error" in uploaded && uploaded.error?.message) ||
            "Cloudinary rejected the upload.",
        );
      }

      const result = await saveGalleryImage({
        title: title.trim() || null,
        alt_text: altText.trim(),
        image_url: uploaded.secure_url,
        public_id: uploaded.public_id,
        width: uploaded.width,
        height: uploaded.height,
      });

      if (!result.ok) throw new Error(result.error);

      toast.success("Photo added to the public gallery.");
      selectFile(null);
      setTitle("");
      setAltText("");
      const input = document.getElementById(
        "gallery-file",
      ) as HTMLInputElement | null;
      if (input) input.value = "";
    } catch (uploadError) {
      const message =
        uploadError instanceof Error
          ? uploadError.message
          : "Could not upload the image.";
      setError(message);
      toast.error(message);
    } finally {
      setUploading(false);
    }
  }

  return (
    <form
      onSubmit={onSubmit}
      className="grid gap-5 rounded-3xl border border-white/10 bg-zinc-900 p-6 md:grid-cols-[220px_1fr]"
    >
      <div>
        <div className="flex aspect-[4/3] items-center justify-center overflow-hidden rounded-2xl border border-dashed border-zinc-700 bg-zinc-800/60">
          {preview ? (
            <Image
              src={preview}
              alt="Selected photo preview"
              width={400}
              height={300}
              unoptimized
              className="h-full w-full object-cover"
            />
          ) : (
            <div className="flex flex-col items-center gap-2 text-zinc-500">
              <ImagePlus className="h-8 w-8" />
              <span className="text-xs">No image selected</span>
            </div>
          )}
        </div>
        <label
          htmlFor="gallery-file"
          className="mt-3 flex cursor-pointer items-center justify-center gap-2 rounded-full border border-white/15 px-4 py-2 text-xs font-semibold text-zinc-200 hover:bg-white/5"
        >
          Choose image
        </label>
        <input
          id="gallery-file"
          type="file"
          accept="image/*"
          onChange={(event) => selectFile(event.target.files?.[0] ?? null)}
          className="sr-only"
        />
      </div>

      <div className="space-y-4">
        {error ? (
          <p className="rounded-xl bg-rose-500/10 px-4 py-3 text-sm text-rose-300">
            {error}
          </p>
        ) : null}

        <div>
          <label htmlFor="gallery-title" className={labelClass}>
            Title <span className="text-zinc-500">(optional)</span>
          </label>
          <input
            id="gallery-title"
            value={title}
            onChange={(event) => setTitle(event.target.value)}
            maxLength={160}
            placeholder="Orphanage visit, March 2026"
            className={inputClass}
          />
        </div>

        <div>
          <label htmlFor="gallery-alt" className={labelClass}>
            Photo description (alt text)
          </label>
          <input
            id="gallery-alt"
            value={altText}
            onChange={(event) => setAltText(event.target.value)}
            maxLength={200}
            required
            placeholder="Volunteers handing out meals to children"
            className={inputClass}
          />
          <p className="mt-1 text-xs text-zinc-500">
            Read aloud by screen readers. Describe who and what is in the photo.
          </p>
        </div>

        <button
          type="submit"
          disabled={uploading}
          className="inline-flex items-center gap-2 rounded-full bg-brand-500 px-5 py-2.5 text-sm font-semibold text-brand-950 transition hover:bg-brand-400 disabled:cursor-not-allowed disabled:opacity-60"
        >
          {uploading ? (
            <Loader2 className="h-4 w-4 animate-spin" />
          ) : (
            <Upload className="h-4 w-4" />
          )}
          {uploading ? "Uploading…" : "Upload to gallery"}
        </button>
      </div>
    </form>
  );
}
