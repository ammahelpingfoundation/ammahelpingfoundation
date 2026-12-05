"use server";

import { revalidatePath } from "next/cache";
import type { SupabaseClient } from "@supabase/supabase-js";
import {
  databaseErrorMessage,
  validationErrorMessage,
  type ActionResult,
} from "@/lib/action-result";
import { requireAdmin } from "@/lib/auth";
import { sanitizePostHtml } from "@/lib/blog";
import { destroyCloudinaryAsset } from "@/lib/cloudinary";
import { slugify } from "@/lib/slug";
import { createClient } from "@/lib/supabase/server";
import { blogPostSchema } from "@/lib/validation";

function revalidateBlog(slug?: string | null) {
  revalidatePath("/blog");
  revalidatePath("/admin/posts");
  if (slug) revalidatePath(`/blog/${slug}`);
}

async function findUniqueSlug(
  supabase: SupabaseClient,
  rawSlug: string,
  excludeId?: string,
) {
  const base = slugify(rawSlug) || `post-${Date.now()}`;
  let candidate = base;

  for (let attempt = 2; attempt < 50; attempt += 1) {
    const { data } = await supabase
      .from("blog_posts")
      .select("id")
      .eq("slug", candidate)
      .maybeSingle();

    if (!data || data.id === excludeId) return candidate;

    candidate = `${base}-${attempt}`;
  }

  return `${base}-${Date.now()}`;
}

export async function saveBlogPost(
  id: string | null,
  input: unknown,
): Promise<ActionResult> {
  const { user } = await requireAdmin();

  const parsed = blogPostSchema.safeParse(input);
  if (!parsed.success) {
    return {
      ok: false,
      error: validationErrorMessage(parsed.error, "Please check the post details."),
    };
  }

  const supabase = await createClient();

  let existing: { slug: string; published_at: string | null } | null = null;
  if (id) {
    const { data } = await supabase
      .from("blog_posts")
      .select("slug, published_at")
      .eq("id", id)
      .maybeSingle();
    if (!data) return { ok: false, error: "Post not found." };
    existing = data as { slug: string; published_at: string | null };
  }

  const slug = await findUniqueSlug(
    supabase,
    parsed.data.slug ?? parsed.data.title,
    id ?? undefined,
  );

  const publishedAt =
    parsed.data.status === "published"
      ? (existing?.published_at ?? new Date().toISOString())
      : null;

  const row = {
    slug,
    title: parsed.data.title,
    excerpt: parsed.data.excerpt,
    content_html: sanitizePostHtml(parsed.data.content_html),
    cover_image_url: parsed.data.cover_image_url,
    cover_public_id: parsed.data.cover_public_id,
    status: parsed.data.status,
    author_id: user.id,
    published_at: publishedAt,
  };

  if (id) {
    const { error } = await supabase.from("blog_posts").update(row).eq("id", id);
    if (error) {
      return {
        ok: false,
        error: databaseErrorMessage(error, "We couldn’t update the post. Please try again."),
      };
    }

    revalidateBlog(existing?.slug);
    revalidateBlog(slug);
    return { ok: true, id };
  }

  const { data, error } = await supabase
    .from("blog_posts")
    .insert(row)
    .select("id")
    .single();

  if (error || !data) {
    return {
      ok: false,
      error: error
        ? databaseErrorMessage(error, "We couldn’t save the post. Please try again.")
        : "We couldn’t save the post. Please try again.",
    };
  }

  revalidateBlog(slug);
  return { ok: true, id: data.id };
}

export async function deleteBlogPost(id: string): Promise<ActionResult> {
  await requireAdmin();
  const supabase = await createClient();

  const { data: post } = await supabase
    .from("blog_posts")
    .select("slug, cover_public_id")
    .eq("id", id)
    .maybeSingle();

  const { error } = await supabase.from("blog_posts").delete().eq("id", id);
  if (error) {
    return {
      ok: false,
      error: databaseErrorMessage(error, "We couldn’t delete the post. Please try again."),
    };
  }

  if (post?.cover_public_id) {
    try {
      await destroyCloudinaryAsset(post.cover_public_id);
    } catch (destroyError) {
      console.error("Could not delete the blog cover asset:", destroyError);
    }
  }

  revalidateBlog(post?.slug);
  return { ok: true };
}
