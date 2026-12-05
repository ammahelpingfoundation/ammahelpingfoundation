import { cache } from "react";
import type { BlogPost } from "@/lib/constants";
import { createPublicClient } from "@/lib/supabase/public";

export type BlogPostSummary = Pick<
  BlogPost,
  | "id"
  | "slug"
  | "title"
  | "excerpt"
  | "cover_image_url"
  | "published_at"
  | "created_at"
>;

const SUMMARY_COLUMNS =
  "id, slug, title, excerpt, cover_image_url, published_at, created_at";

export const getPublishedPosts = cache(async (): Promise<BlogPostSummary[]> => {
  const supabase = createPublicClient();
  if (!supabase) return [];

  const { data, error } = await supabase
    .from("blog_posts")
    .select(SUMMARY_COLUMNS)
    .eq("status", "published")
    .order("published_at", { ascending: false });

  if (error || !data) return [];
  return data as BlogPostSummary[];
});

export const getPublishedPost = cache(
  async (slug: string): Promise<BlogPost | null> => {
    const supabase = createPublicClient();
    if (!supabase) return null;

    const { data, error } = await supabase
      .from("blog_posts")
      .select("*")
      .eq("status", "published")
      .eq("slug", slug)
      .maybeSingle();

    if (error || !data) return null;
    return data as BlogPost;
  },
);
