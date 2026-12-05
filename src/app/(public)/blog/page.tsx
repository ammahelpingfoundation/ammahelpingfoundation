import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { ArrowRight, BookOpen } from "lucide-react";
import { getPublishedPosts } from "@/lib/data/blog";
import { formatDate } from "@/lib/utils";

export const revalidate = 60;

export const metadata: Metadata = {
  title: "Stories",
  description:
    "Updates from Amma Helping Foundation: children we support, volunteer drives and moments from the field.",
};

export default async function BlogPage() {
  const posts = await getPublishedPosts();

  return (
    <div className="mx-auto max-w-6xl px-4 py-16 sm:px-6">
      <p className="text-sm font-bold uppercase tracking-widest text-brand-700">
        Stories
      </p>
      <h1 className="mt-2 text-3xl font-bold text-zinc-900 sm:text-4xl">
        News from the field
      </h1>
      <p className="mt-3 max-w-2xl text-zinc-600">
        Updates from our volunteers, the children we support and the drives that
        make it possible. Written and published by the AHF team.
      </p>

      {posts.length === 0 ? (
        <div className="mt-10 rounded-3xl bg-white p-10 text-center shadow-sm ring-1 ring-black/5">
          <BookOpen className="mx-auto h-10 w-10 text-brand-700" />
          <h2 className="mt-3 text-lg font-bold text-zinc-900">
            No stories published yet
          </h2>
          <p className="mx-auto mt-2 max-w-md text-sm text-zinc-600">
            Our team is preparing the first updates. In the meantime, you can
            explore the gallery or reach out to volunteer.
          </p>
          <div className="mt-5 flex flex-wrap justify-center gap-3">
            <Link
              href="/gallery"
              className="rounded-full bg-brand-700 px-5 py-2.5 text-sm font-semibold text-white hover:bg-brand-800"
            >
              View gallery
            </Link>
            <Link
              href="/dashboard/volunteer"
              className="rounded-full border border-brand-700/20 px-5 py-2.5 text-sm font-semibold text-brand-800 hover:bg-brand-50"
            >
              Volunteer with AHF
            </Link>
          </div>
        </div>
      ) : (
        <div className="mt-10 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
          {posts.map((post) => (
            <article
              key={post.id}
              className="group overflow-hidden rounded-3xl bg-white shadow-sm ring-1 ring-black/5"
            >
              <Link href={`/blog/${post.slug}`} className="block">
                <div className="relative aspect-[16/10] bg-brand-100">
                  {post.cover_image_url ? (
                    <Image
                      src={post.cover_image_url}
                      alt={post.title}
                      fill
                      sizes="(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 33vw"
                      className="object-cover transition duration-500 group-hover:scale-105"
                    />
                  ) : (
                    <div className="flex h-full items-center justify-center bg-gradient-to-br from-brand-100 to-brand-200">
                      <BookOpen className="h-10 w-10 text-brand-700/60" />
                    </div>
                  )}
                </div>
                <div className="p-6">
                  <p className="text-xs font-semibold uppercase tracking-widest text-brand-700">
                    {formatDate(post.published_at ?? post.created_at)}
                  </p>
                  <h2 className="mt-2 text-xl font-bold text-zinc-900 group-hover:text-brand-800">
                    {post.title}
                  </h2>
                  {post.excerpt ? (
                    <p className="mt-2 line-clamp-3 text-sm leading-6 text-zinc-600">
                      {post.excerpt}
                    </p>
                  ) : null}
                  <span className="mt-4 inline-flex items-center gap-1 text-sm font-semibold text-brand-800">
                    Read story <ArrowRight className="h-4 w-4" />
                  </span>
                </div>
              </Link>
            </article>
          ))}
        </div>
      )}
    </div>
  );
}
