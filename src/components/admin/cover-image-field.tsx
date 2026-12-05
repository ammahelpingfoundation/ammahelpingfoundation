"use client";

import Image from "next/image";
import { useRef, useState } from "react";
import { ImagePlus, Loader2, X } from "lucide-react";
import { toast } from "sonner";
import { uploadImageToCloudinary } from "@/lib/cloudinary-client";

export type CoverImage = {
  url: string;
  publicId: string;
};

export function CoverImageField({
  value,
  onChange,
}: {
  value: CoverImage | null;
  onChange: (value: CoverImage | null) => void;
}) {
  const inputRef = useRef<HTMLInputElement>(null);
  const [uploading, setUploading] = useState(false);

  async function onFileChange(file: File | null) {
    if (!file) return;

    setUploading(true);
    try {
      const uploaded = await uploadImageToCloudinary(file, "blog");
      onChange({ url: uploaded.secure_url, publicId: uploaded.public_id });
      toast.success("Cover image uploaded.");
    } catch (error) {
      toast.error(
        error instanceof Error ? error.message : "Could not upload the image.",
      );
    } finally {
      setUploading(false);
      if (inputRef.current) inputRef.current.value = "";
    }
  }

  return (
    <div>
      <p className="mb-1.5 block text-sm font-medium text-zinc-300">
        Cover image <span className="text-zinc-500">(optional)</span>
      </p>

      <div className="relative aspect-[16/9] w-full overflow-hidden rounded-2xl border border-dashed border-zinc-700 bg-zinc-800/60">
        {value ? (
          <>
            <Image
              src={value.url}
              alt="Blog cover preview"
              fill
              sizes="(max-width: 768px) 100vw, 640px"
              className="object-cover"
            />
            <button
              type="button"
              onClick={() => onChange(null)}
              className="absolute right-2 top-2 rounded-full bg-zinc-950/80 p-1.5 text-zinc-200 hover:bg-zinc-950"
              aria-label="Remove cover image"
            >
              <X className="h-4 w-4" />
            </button>
          </>
        ) : (
          <button
            type="button"
            onClick={() => inputRef.current?.click()}
            disabled={uploading}
            className="flex h-full w-full flex-col items-center justify-center gap-2 text-zinc-500 transition hover:bg-white/5 disabled:opacity-60"
          >
            {uploading ? (
              <>
                <Loader2 className="h-6 w-6 animate-spin" />
                <span className="text-xs">Uploading…</span>
              </>
            ) : (
              <>
                <ImagePlus className="h-7 w-7" />
                <span className="text-xs">Upload a cover image</span>
              </>
            )}
          </button>
        )}
      </div>

      {value ? (
        <button
          type="button"
          onClick={() => inputRef.current?.click()}
          disabled={uploading}
          className="mt-2 text-xs font-semibold text-brand-300 hover:text-brand-200 disabled:opacity-60"
        >
          {uploading ? "Uploading…" : "Replace image"}
        </button>
      ) : null}

      <input
        ref={inputRef}
        type="file"
        accept="image/*"
        onChange={(event) => onFileChange(event.target.files?.[0] ?? null)}
        className="sr-only"
      />
    </div>
  );
}
