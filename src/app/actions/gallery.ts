"use server";

import { revalidatePath } from "next/cache";
import {
  databaseErrorMessage,
  validationErrorMessage,
  type ActionResult,
} from "@/lib/action-result";
import { requireAdmin } from "@/lib/auth";
import { destroyCloudinaryAsset } from "@/lib/cloudinary";
import { createClient } from "@/lib/supabase/server";
import { galleryImageSchema } from "@/lib/validation";

function revalidateGallery() {
  revalidatePath("/");
  revalidatePath("/gallery");
  revalidatePath("/admin/gallery");
}

export async function saveGalleryImage(input: unknown): Promise<ActionResult> {
  const { user } = await requireAdmin();

  const parsed = galleryImageSchema.safeParse(input);
  if (!parsed.success) {
    return {
      ok: false,
      error: validationErrorMessage(parsed.error, "Please check the image details."),
    };
  }

  const supabase = await createClient();
  const { data, error } = await supabase
    .from("gallery_images")
    .insert({
      title: parsed.data.title,
      alt_text: parsed.data.alt_text,
      image_url: parsed.data.image_url,
      public_id: parsed.data.public_id,
      width: parsed.data.width ?? null,
      height: parsed.data.height ?? null,
      sort_order: parsed.data.sort_order ?? 0,
      is_published: true,
      uploaded_by: user.id,
    })
    .select("id")
    .single();

  if (error || !data) {
    return {
      ok: false,
      error: error
        ? databaseErrorMessage(error, "We couldn’t save the image. Please try again.")
        : "We couldn’t save the image. Please try again.",
    };
  }

  revalidateGallery();
  return { ok: true, id: data.id };
}

export async function setGalleryPublished(
  id: string,
  published: boolean,
): Promise<ActionResult> {
  await requireAdmin();
  const supabase = await createClient();
  const { error } = await supabase
    .from("gallery_images")
    .update({ is_published: published })
    .eq("id", id);

  if (error) {
    return {
      ok: false,
      error: databaseErrorMessage(error, "We couldn’t update the image. Please try again."),
    };
  }

  revalidateGallery();
  return { ok: true };
}

export async function deleteGalleryImage(id: string): Promise<ActionResult> {
  await requireAdmin();
  const supabase = await createClient();

  const { data: image } = await supabase
    .from("gallery_images")
    .select("public_id")
    .eq("id", id)
    .maybeSingle();

  const { error } = await supabase.from("gallery_images").delete().eq("id", id);
  if (error) {
    return {
      ok: false,
      error: databaseErrorMessage(error, "We couldn’t delete the image. Please try again."),
    };
  }

  if (image?.public_id) {
    try {
      await destroyCloudinaryAsset(image.public_id);
    } catch (destroyError) {
      console.error("Could not delete the Cloudinary asset:", destroyError);
    }
  }

  revalidateGallery();
  return { ok: true };
}
