import type { GalleryImage } from "@/lib/constants";
import { createPublicClient } from "@/lib/supabase/public";

export type GalleryItem = {
  id: string;
  src: string;
  alt: string;
  width?: number | null;
  height?: number | null;
  title?: string | null;
};

const FALLBACK_IMAGES: GalleryItem[] = Array.from({ length: 12 }, (_, i) => ({
  id: `static-${i + 1}`,
  src: `/images/img-${i + 1}.jpeg`,
  alt: `Amma Helping Foundation activity ${i + 1}`,
  width: 1200,
  height: 900,
}));

export function getFallbackGallery(): GalleryItem[] {
  return FALLBACK_IMAGES;
}

export async function getPublishedGallery(): Promise<GalleryItem[]> {
  const supabase = createPublicClient();
  if (!supabase) return FALLBACK_IMAGES;

  const { data, error } = await supabase
    .from("gallery_images")
    .select("id, title, alt_text, image_url, width, height")
    .eq("is_published", true)
    .order("sort_order", { ascending: true })
    .order("created_at", { ascending: false });

  if (error || !data?.length) return FALLBACK_IMAGES;

  return (data as Pick<
    GalleryImage,
    "id" | "title" | "alt_text" | "image_url" | "width" | "height"
  >[]).map((image) => ({
    id: image.id,
    src: image.image_url,
    alt: image.alt_text,
    width: image.width,
    height: image.height,
    title: image.title,
  }));
}
