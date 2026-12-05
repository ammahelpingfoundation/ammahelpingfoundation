import Image from "next/image";
import { GalleryImageActions } from "@/components/admin/gallery-image-actions";
import { GalleryUploader } from "@/components/admin/gallery-uploader";
import { requireAdmin } from "@/lib/auth";
import type { GalleryImage } from "@/lib/constants";
import { isCloudinaryServerConfigured } from "@/lib/env";
import { createClient } from "@/lib/supabase/server";
import { formatDate } from "@/lib/utils";

export const dynamic = "force-dynamic";

export const metadata = { title: "Gallery" };

export default async function AdminGalleryPage() {
  await requireAdmin();
  const supabase = await createClient();
  const { data } = await supabase
    .from("gallery_images")
    .select("*")
    .order("sort_order", { ascending: true })
    .order("created_at", { ascending: false })
    .limit(500);

  const images = (data ?? []) as GalleryImage[];
  const ready = isCloudinaryServerConfigured();

  return (
    <div className="space-y-6">
      <div>
        <p className="text-sm font-semibold uppercase tracking-widest text-brand-400">
          Public content
        </p>
        <h1 className="mt-1 text-3xl font-bold text-white">Gallery</h1>
        <p className="mt-2 text-sm text-zinc-400">
          Photos uploaded here appear on the public home page and gallery. Images
          are stored on Cloudinary; only admins can upload or delete.
        </p>
      </div>

      {!ready ? (
        <p className="rounded-2xl border border-amber-500/30 bg-amber-500/10 px-4 py-3 text-sm text-amber-200">
          Cloudinary is not configured yet. Add{" "}
          <code className="font-mono text-xs">NEXT_PUBLIC_CLOUDINARY_CLOUD_NAME</code>,{" "}
          <code className="font-mono text-xs">CLOUDINARY_API_KEY</code> and{" "}
          <code className="font-mono text-xs">CLOUDINARY_API_SECRET</code> to
          .env.local to enable uploads.
        </p>
      ) : null}

      <GalleryUploader />

      <section className="rounded-3xl border border-white/10 bg-zinc-900 p-6">
        <h2 className="text-lg font-bold text-white">
          Uploaded photos ({images.length})
        </h2>

        {images.length === 0 ? (
          <p className="mt-4 rounded-2xl bg-white/5 px-4 py-8 text-center text-sm text-zinc-400">
            No photos uploaded yet. The public gallery falls back to the bundled
            launch photos until you add some.
          </p>
        ) : (
          <ul className="mt-5 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {images.map((image) => (
              <li
                key={image.id}
                className="overflow-hidden rounded-2xl border border-white/10 bg-zinc-800/60"
              >
                <div className="relative aspect-[4/3]">
                  <Image
                    src={image.image_url}
                    alt={image.alt_text}
                    fill
                    sizes="(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 33vw"
                    className="object-cover"
                  />
                  {!image.is_published ? (
                    <span className="absolute left-2 top-2 rounded-full bg-zinc-950/80 px-2 py-0.5 text-xs font-semibold text-zinc-300">
                      Hidden
                    </span>
                  ) : null}
                </div>
                <div className="p-4">
                  <p className="font-semibold text-white">
                    {image.title || "Untitled photo"}
                  </p>
                  <p className="mt-0.5 text-xs text-zinc-400">
                    {image.alt_text}
                  </p>
                  <p className="mt-1 text-xs text-zinc-500">
                    Added {formatDate(image.created_at)}
                  </p>
                  <div className="mt-3">
                    <GalleryImageActions
                      imageId={image.id}
                      published={image.is_published}
                    />
                  </div>
                </div>
              </li>
            ))}
          </ul>
        )}
      </section>
    </div>
  );
}
