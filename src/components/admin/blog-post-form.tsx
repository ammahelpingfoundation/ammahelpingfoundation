"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { ExternalLink, Loader2, Save } from "lucide-react";
import { toast } from "sonner";
import { saveBlogPost } from "@/app/actions/blog";
import { BlogEditor } from "@/components/admin/blog-editor";
import {
  CoverImageField,
  type CoverImage,
} from "@/components/admin/cover-image-field";
import type { BlogPost } from "@/lib/constants";
import { slugify } from "@/lib/slug";

const inputClass =
  "w-full rounded-xl border border-zinc-700 bg-zinc-800 px-4 py-2.5 text-sm text-zinc-100 outline-none transition focus:border-brand-500 focus:ring-4 focus:ring-brand-500/15";
const labelClass = "mb-1.5 block text-sm font-medium text-zinc-300";

export function BlogPostForm({ post }: { post: BlogPost | null }) {
  const router = useRouter();
  const [title, setTitle] = useState(post?.title ?? "");
  const [slug, setSlug] = useState(post?.slug ?? "");
  const [slugTouched, setSlugTouched] = useState(Boolean(post));
  const [excerpt, setExcerpt] = useState(post?.excerpt ?? "");
  const [status, setStatus] = useState<"draft" | "published">(
    post?.status ?? "draft",
  );
  const [cover, setCover] = useState<CoverImage | null>(
    post?.cover_image_url
      ? { url: post.cover_image_url, publicId: post.cover_public_id ?? "" }
      : null,
  );
  const [content, setContent] = useState(post?.content_html ?? "");
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);

  function onTitleChange(value: string) {
    setTitle(value);
    if (!slugTouched) setSlug(slugify(value));
  }

  async function onSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setError(null);

    const plainText = content
      .replace(/<[^>]*>/g, " ")
      .replace(/&nbsp;/g, " ")
      .trim();
    const hasImage = content.includes("<img");

    if (!plainText && !hasImage) {
      setError("Write some content before saving.");
      return;
    }

    setSaving(true);
    const result = await saveBlogPost(post?.id ?? null, {
      title,
      slug: slug || null,
      excerpt,
      content_html: content,
      cover_image_url: cover?.url ?? null,
      cover_public_id: cover?.publicId ?? null,
      status,
    });
    setSaving(false);

    if (!result.ok) {
      setError(result.error);
      toast.error(result.error);
      return;
    }

    toast.success(
      status === "published" ? "Post published." : "Draft saved.",
    );
    router.push("/admin/posts");
    router.refresh();
  }

  return (
    <form onSubmit={onSubmit} className="space-y-6">
      {error ? (
        <p className="rounded-xl bg-rose-500/10 px-4 py-3 text-sm text-rose-300">
          {error}
        </p>
      ) : null}

      <div className="rounded-3xl border border-white/10 bg-zinc-900 p-6">
        <div className="grid gap-5 md:grid-cols-[1.5fr_1fr]">
          <div>
            <label htmlFor="post-title" className={labelClass}>
              Title
            </label>
            <input
              id="post-title"
              value={title}
              onChange={(event) => onTitleChange(event.target.value)}
              maxLength={200}
              required
              placeholder="40th event: a new wheelchair for the resource centre"
              className={inputClass}
            />
          </div>

          <div>
            <label htmlFor="post-status" className={labelClass}>
              Status
            </label>
            <select
              id="post-status"
              value={status}
              onChange={(event) =>
                setStatus(event.target.value as "draft" | "published")
              }
              className={inputClass}
            >
              <option value="draft">Draft (not visible)</option>
              <option value="published">Published (live)</option>
            </select>
          </div>

          <div>
            <label htmlFor="post-slug" className={labelClass}>
              URL slug
            </label>
            <input
              id="post-slug"
              value={slug}
              onChange={(event) => {
                setSlugTouched(true);
                setSlug(slugify(event.target.value));
              }}
              maxLength={80}
              placeholder="40th-event"
              className={inputClass}
            />
            <p className="mt-1 text-xs text-zinc-500">
              /blog/{slug || "…"}
              {post?.status === "published" ? (
                <>
                  {" · "}
                  <Link
                    href={`/blog/${post.slug}`}
                    target="_blank"
                    className="inline-flex items-center gap-1 text-brand-300 hover:text-brand-200"
                  >
                    View live <ExternalLink className="h-3 w-3" />
                  </Link>
                </>
              ) : null}
            </p>
          </div>

          <div>
            <label htmlFor="post-excerpt" className={labelClass}>
              Short summary <span className="text-zinc-500">(optional)</span>
            </label>
            <textarea
              id="post-excerpt"
              value={excerpt}
              onChange={(event) => setExcerpt(event.target.value)}
              maxLength={500}
              rows={3}
              placeholder="One or two sentences shown on the blog list."
              className={inputClass}
            />
          </div>
        </div>

        <div className="mt-5">
          <CoverImageField value={cover} onChange={setCover} />
        </div>
      </div>

      <div className="rounded-3xl border border-white/10 bg-zinc-900 p-6">
        <label className={labelClass}>Story</label>
        <BlogEditor initialHtml={content} onChange={setContent} />
        <p className="mt-2 text-xs text-zinc-500">
          Use the toolbar to format text; images are uploaded to Cloudinary
          automatically.
        </p>
      </div>

      <div className="flex flex-wrap items-center gap-3">
        <button
          type="submit"
          disabled={saving}
          className="inline-flex items-center gap-2 rounded-full bg-brand-500 px-6 py-3 text-sm font-semibold text-brand-950 transition hover:bg-brand-400 disabled:cursor-not-allowed disabled:opacity-60"
        >
          {saving ? (
            <Loader2 className="h-4 w-4 animate-spin" />
          ) : (
            <Save className="h-4 w-4" />
          )}
          {status === "published" ? "Save and publish" : "Save draft"}
        </button>
        <Link
          href="/admin/posts"
          className="rounded-full border border-white/15 px-5 py-3 text-sm font-semibold text-zinc-300 hover:bg-white/5"
        >
          Cancel
        </Link>
      </div>
    </form>
  );
}
