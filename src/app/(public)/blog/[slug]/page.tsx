import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowLeft } from "lucide-react";
import { sanitizePostHtml } from "@/lib/blog";
import { getPublishedPost } from "@/lib/data/blog";
import { formatDate } from "@/lib/utils";

export const revalidate = 60;

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}): Promise<Metadata> {
  const { slug } = await params;
  const post = await getPublishedPost(slug);

  if (!post) return { title: "Story not found" };

  return {
    title: post.title,
    description: post.excerpt ?? undefined,
    openGraph: post.cover_image_url
      ? { images: [post.cover_image_url] }
      : undefined,
  };
}

export default async function BlogPostPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const post = await getPublishedPost(slug);

  if (!post) notFound();

  return (
    <article className="mx-auto max-w-3xl px-4 py-14 sm:px-6">
      <Link
        href="/blog"
        className="inline-flex items-center gap-2 text-sm font-semibold text-brand-800 hover:text-brand-950"
      >
        <ArrowLeft className="h-4 w-4" /> All stories
      </Link>

      <p className="mt-8 text-xs font-semibold uppercase tracking-widest text-brand-700">
        {formatDate(post.published_at ?? post.created_at)}
      </p>
      <h1 className="mt-2 text-3xl font-bold leading-tight text-zinc-900 sm:text-4xl">
        {post.title}
      </h1>
      {post.excerpt ? (
        <p className="mt-4 text-lg leading-8 text-zinc-600">{post.excerpt}</p>
      ) : null}

      {post.cover_image_url ? (
        <div className="relative mt-8 aspect-[16/9] overflow-hidden rounded-3xl bg-brand-100">
          <Image
            src={post.cover_image_url}
            alt={post.title}
            fill
            priority
            sizes="(max-width: 768px) 100vw, 768px"
            className="object-cover"
          />
        </div>
      ) : null}

      <div
        className="blog-content mt-10"
        dangerouslySetInnerHTML={{
          __html: sanitizePostHtml(post.content_html ?? ""),
        }}
      />

      <div className="mt-12 rounded-3xl bg-brand-50 p-6 text-center ring-1 ring-brand-700/10">
        <p className="text-lg font-bold text-brand-950">
          Want to help the next story happen?
        </p>
        <p className="mt-1 text-sm text-brand-900">
          Join our volunteers or register as a blood donor.
        </p>
        <div className="mt-4 flex flex-wrap justify-center gap-3">
          <Link
            href="/dashboard/volunteer"
            className="rounded-full bg-brand-700 px-5 py-2.5 text-sm font-semibold text-white hover:bg-brand-800"
          >
            Volunteer with AHF
          </Link>
          <Link
            href="/dashboard/donor"
            className="rounded-full border border-brand-700/20 px-5 py-2.5 text-sm font-semibold text-brand-800 hover:bg-white"
          >
            Become a blood donor
          </Link>
        </div>
      </div>
    </article>
  );
}
