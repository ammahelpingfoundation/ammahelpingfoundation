import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowLeft } from "lucide-react";
import { BlogPostForm } from "@/components/admin/blog-post-form";
import { DeletePostButton } from "@/components/admin/delete-post-button";
import { requireAdmin } from "@/lib/auth";
import type { BlogPost } from "@/lib/constants";
import { createClient } from "@/lib/supabase/server";

export const dynamic = "force-dynamic";

export default async function EditPostPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  await requireAdmin();
  const supabase = await createClient();
  const { data } = await supabase
    .from("blog_posts")
    .select("*")
    .eq("id", id)
    .maybeSingle();

  if (!data) notFound();
  const post = data as BlogPost;

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <Link
          href="/admin/posts"
          className="inline-flex items-center gap-2 text-sm font-semibold text-brand-300 hover:text-brand-200"
        >
          <ArrowLeft className="h-4 w-4" /> All posts
        </Link>
        <DeletePostButton postId={post.id} title={post.title} />
      </div>
      <div>
        <p className="text-sm font-semibold uppercase tracking-widest text-brand-400">
          Blog
        </p>
        <h1 className="mt-1 text-3xl font-bold text-white">Edit post</h1>
        <p className="mt-2 text-sm text-zinc-400">
          Last updated {new Date(post.updated_at).toLocaleString("en-IN")}.
        </p>
      </div>
      <BlogPostForm post={post} />
    </div>
  );
}
