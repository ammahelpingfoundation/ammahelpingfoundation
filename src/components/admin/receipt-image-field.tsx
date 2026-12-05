"use client";

import Image from "next/image";
import { useRef, useState } from "react";
import { FileImage, Loader2, X } from "lucide-react";
import { toast } from "sonner";
import { uploadImageToCloudinary } from "@/lib/cloudinary-client";

export type ReceiptImage = {
  url: string;
  publicId: string;
};

export function ReceiptImageField({
  value,
  onChange,
}: {
  value: ReceiptImage | null;
  onChange: (value: ReceiptImage | null) => void;
}) {
  const inputRef = useRef<HTMLInputElement>(null);
  const [uploading, setUploading] = useState(false);

  async function onFileChange(file: File | null) {
    if (!file) return;

    setUploading(true);
    try {
      const uploaded = await uploadImageToCloudinary(file, "receipts");
      onChange({ url: uploaded.secure_url, publicId: uploaded.public_id });
      toast.success("Receipt uploaded.");
    } catch (error) {
      toast.error(
        error instanceof Error ? error.message : "Could not upload the receipt.",
      );
    } finally {
      setUploading(false);
      if (inputRef.current) inputRef.current.value = "";
    }
  }

  return (
    <div>
      <p className="mb-1.5 block text-sm font-medium text-zinc-300">
        Receipt or bill <span className="text-zinc-500">(optional)</span>
      </p>

      <div className="flex items-center gap-4">
        <div className="relative h-24 w-24 shrink-0 overflow-hidden rounded-2xl border border-dashed border-zinc-700 bg-zinc-800/60">
          {value ? (
            <>
              <Image
                src={value.url}
                alt="Receipt preview"
                fill
                sizes="96px"
                className="object-cover"
              />
              <button
                type="button"
                onClick={() => onChange(null)}
                className="absolute right-1 top-1 rounded-full bg-zinc-950/80 p-1 text-zinc-200 hover:bg-zinc-950"
                aria-label="Remove receipt"
              >
                <X className="h-3.5 w-3.5" />
              </button>
            </>
          ) : (
            <button
              type="button"
              onClick={() => inputRef.current?.click()}
              disabled={uploading}
              className="flex h-full w-full flex-col items-center justify-center gap-1 text-zinc-500 transition hover:bg-white/5 disabled:opacity-60"
            >
              {uploading ? (
                <Loader2 className="h-5 w-5 animate-spin" />
              ) : (
                <FileImage className="h-6 w-6" />
              )}
              <span className="text-[11px]">
                {uploading ? "Uploading…" : "Add photo"}
              </span>
            </button>
          )}
        </div>

        <div className="text-sm">
          <button
            type="button"
            onClick={() => inputRef.current?.click()}
            disabled={uploading}
            className="text-sm font-semibold text-brand-300 hover:text-brand-200 disabled:opacity-60"
          >
            {value ? "Replace receipt" : "Upload a receipt photo"}
          </button>
          <p className="mt-1 max-w-xs text-xs text-zinc-500">
            A photo of the bill or receipt is shown publicly as proof. Do not
            upload anything with private contact details.
          </p>
        </div>
      </div>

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
