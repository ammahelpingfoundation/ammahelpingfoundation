import Link from "next/link";
import { ExternalLink, Pencil, Plus } from "lucide-react";
import { DeletePostButton } from "@/components/admin/delete-post-button";
import { requireAdmin } from "@/lib/auth";
import type { BlogPost } from "@/lib/constants";
import { createClient } from "@/lib/supabase/server";
import { formatDate, cn } from "@/lib/utils";

export const dynamic = "force-dynamic";

export const metadata = { title: "Blog posts" };

export default async function AdminPostsPage() {
  await requireAdmin();
  const supabase = await createClient();
  const { data } = await supabase
    .from("blog_posts")
    .select(
      "id, slug, title, excerpt, status, published_at, created_at, updated_at",
    )
    .order("updated_at", { ascending: false });

  const posts = (data ?? []) as Pick<
    BlogPost,
    | "id"
    | "slug"
    | "title"
    | "excerpt"
    | "status"
    | "published_at"
    | "created_at"
    | "updated_at"
  >[];
  const published = posts.filter((post) => post.status === "published").length;

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-end justify-between gap-3">
        <div>
          <p className="text-sm font-semibold uppercase tracking-widest text-brand-400">
            Public content
          </p>
          <h1 className="mt-1 text-3xl font-bold text-white">Blog</h1>
          <p className="mt-2 text-sm text-zinc-400">
            {posts.length} post{posts.length === 1 ? "" : "s"} · {published}{" "}
            published. Drafts are only visible to admins.
          </p>
        </div>
        <Link
          href="/admin/posts/new"
          className="inline-flex items-center gap-2 rounded-full bg-brand-500 px-5 py-2.5 text-sm font-semibold text-brand-950 hover:bg-brand-400"
        >
          <Plus className="h-4 w-4" /> New post
        </Link>
      </div>

      <div className="overflow-hidden rounded-3xl border border-white/10 bg-zinc-900">
        {posts.length === 0 ? (
          <div className="px-6 py-12 text-center">
            <p className="text-sm text-zinc-400">
              No posts yet. Write the first update, or import the old Blogger
              stories with <code className="font-mono text-xs">pnpm migrate:blog</code>.
            </p>
            <Link
              href="/admin/posts/new"
              className="mt-4 inline-flex rounded-full bg-brand-500 px-5 py-2.5 text-sm font-semibold text-brand-950 hover:bg-brand-400"
            >
              Write a post
            </Link>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full min-w-[860px] text-left text-sm">
              <thead className="bg-white/5 text-xs uppercase tracking-wide text-zinc-400">
                <tr>
                  <th className="px-4 py-3 font-semibold">Title</th>
                  <th className="px-4 py-3 font-semibold">Status</th>
                  <th className="px-4 py-3 font-semibold">Published</th>
                  <th className="px-4 py-3 font-semibold">Updated</th>
                  <th className="px-4 py-3 text-right font-semibold">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-white/10">
                {posts.map((post) => (
                  <tr key={post.id} className="hover:bg-white/5">
                    <td className="px-4 py-3">
                      <Link
                        href={`/admin/posts/${post.id}`}
                        className="font-semibold text-white hover:text-brand-300"
                      >
                        {post.title}
                      </Link>
                      <p className="text-xs text-zinc-500">/blog/{post.slug}</p>
                    </td>
                    <td className="px-4 py-3">
                      <span
                        className={cn(
                          "rounded-full px-2 py-0.5 text-xs font-semibold",
                          post.status === "published"
                            ? "bg-emerald-500/15 text-emerald-300"
                            : "bg-white/5 text-zinc-400",
                        )}
                      >
                        {post.status === "published" ? "Published" : "Draft"}
                      </span>
                    </td>
                    <td className="px-4 py-3 text-zinc-300">
                      {formatDate(post.published_at)}
                    </td>
                    <td className="px-4 py-3 text-zinc-400">
                      {formatDate(post.updated_at)}
                    </td>
                    <td className="px-4 py-3">
                      <div className="flex items-center justify-end gap-2">
                        {post.status === "published" ? (
                          <Link
                            href={`/blog/${post.slug}`}
                            target="_blank"
                            className="inline-flex items-center gap-1 rounded-full border border-white/15 px-3 py-1.5 text-xs font-semibold text-zinc-200 hover:bg-white/5"
                          >
                            <ExternalLink className="h-3.5 w-3.5" /> View
                          </Link>
                        ) : null}
                        <Link
                          href={`/admin/posts/${post.id}`}
                          className="inline-flex items-center gap-1 rounded-full border border-white/15 px-3 py-1.5 text-xs font-semibold text-zinc-200 hover:bg-white/5"
                        >
                          <Pencil className="h-3.5 w-3.5" /> Edit
                        </Link>
                        <DeletePostButton postId={post.id} title={post.title} />
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
}
