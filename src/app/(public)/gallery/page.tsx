import type { Metadata } from "next";
import { GalleryGrid } from "@/components/gallery-grid";
import { getPublishedGallery } from "@/lib/data/gallery";

export const revalidate = 60;

export const metadata: Metadata = {
  title: "Gallery",
  description:
    "Photos from Amma Helping Foundation volunteer activities, orphanage visits and medical support drives.",
};

export default async function GalleryPage() {
  const images = await getPublishedGallery();

  return (
    <div className="mx-auto max-w-6xl px-4 py-16 sm:px-6">
      <p className="text-sm font-bold uppercase tracking-widest text-brand-700">
        Gallery
      </p>
      <h1 className="mt-2 text-3xl font-bold text-zinc-900 sm:text-4xl">
        Moments from the field
      </h1>
      <p className="mt-3 max-w-2xl text-zinc-600">
        A look at the children, families and volunteers behind AHF&apos;s work.
        New photos are added by our team.
      </p>

      <GalleryGrid images={images} className="mt-10" />
    </div>
  );
}
