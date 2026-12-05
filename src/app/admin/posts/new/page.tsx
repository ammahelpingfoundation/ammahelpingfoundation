import Link from "next/link";
import { ArrowLeft } from "lucide-react";
import { BlogPostForm } from "@/components/admin/blog-post-form";
import { requireAdmin } from "@/lib/auth";

export const dynamic = "force-dynamic";

export const metadata = { title: "New post" };

export default async function NewPostPage() {
  await requireAdmin();

  return (
    <div className="space-y-6">
      <Link
        href="/admin/posts"
        className="inline-flex items-center gap-2 text-sm font-semibold text-brand-300 hover:text-brand-200"
      >
        <ArrowLeft className="h-4 w-4" /> All posts
      </Link>
      <div>
        <p className="text-sm font-semibold uppercase tracking-widest text-brand-400">
          Blog
        </p>
        <h1 className="mt-1 text-3xl font-bold text-white">New post</h1>
        <p className="mt-2 text-sm text-zinc-400">
          Draft privately, then publish when it is ready for the public blog.
        </p>
      </div>
      <BlogPostForm post={null} />
    </div>
  );
}
