/**
 * Imports the legacy Blogger posts into Supabase and moves every image to
 * Cloudinary.
 *
 *   pnpm migrate:blog             # skip posts already imported
 *   pnpm migrate:blog -- --force  # refresh existing imports
 *   pnpm migrate:blog -- --limit=3
 *
 * Requires .env.local with Supabase service-role and Cloudinary credentials.
 */

import { createClient } from "@supabase/supabase-js";
import { v2 as cloudinary } from "cloudinary";
import sanitizeHtml from "sanitize-html";

const FEED_URL =
  process.env.LEGACY_BLOG_FEED_URL ??
  "https://ahfoundationblog.blogspot.com/feeds/posts/default?alt=json&max-results=500";

const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL;
const serviceRoleKey = process.env.SUPABASE_SERVICE_ROLE_KEY;
const cloudName = process.env.NEXT_PUBLIC_CLOUDINARY_CLOUD_NAME;
const cloudinaryKey = process.env.CLOUDINARY_API_KEY;
const cloudinarySecret = process.env.CLOUDINARY_API_SECRET;
const uploadFolder =
  (process.env.CLOUDINARY_UPLOAD_FOLDER ?? "ammahelpingfoundation").replace(
    /^\/+|\/+$/g,
    "",
  );

const args = process.argv.slice(2);
const force = args.includes("--force");
const limitArg = args.find((arg) => arg.startsWith("--limit="));
const limit = limitArg ? Number(limitArg.split("=")[1]) : Infinity;

if (!supabaseUrl || !serviceRoleKey) {
  console.error(
    "Missing NEXT_PUBLIC_SUPABASE_URL or SUPABASE_SERVICE_ROLE_KEY in .env.local.",
  );
  process.exit(1);
}

if (!cloudName || !cloudinaryKey || !cloudinarySecret) {
  console.error(
    "Missing Cloudinary credentials. Set NEXT_PUBLIC_CLOUDINARY_CLOUD_NAME, CLOUDINARY_API_KEY and CLOUDINARY_API_SECRET.",
  );
  process.exit(1);
}

cloudinary.config({
  cloud_name: cloudName,
  api_key: cloudinaryKey,
  api_secret: cloudinarySecret,
  secure: true,
});

const supabase = createClient(supabaseUrl, serviceRoleKey, {
  auth: { autoRefreshToken: false, persistSession: false },
});

const ALLOWED_TAGS = [
  "h2",
  "h3",
  "h4",
  "p",
  "a",
  "ul",
  "ol",
  "li",
  "blockquote",
  "div",
  "strong",
  "b",
  "em",
  "i",
  "s",
  "code",
  "pre",
  "img",
  "br",
  "hr",
];

function slugify(value) {
  return value
    .toLowerCase()
    .normalize("NFKD")
    .replace(/[^\w\s-]/g, "")
    .trim()
    .replace(/[\s_]+/g, "-")
    .replace(/-+/g, "-")
    .slice(0, 80)
    .replace(/^-|-$/g, "");
}

/** Blogger serves every size of the same upload from one URL path. */
function normalizeImageUrl(url) {
  if (!url) return url;
  const absolute = url.startsWith("//") ? `https:${url}` : url;
  return absolute
    .replace(/\/s\d+(-c)?\//, "/s1600/")
    .replace(/\/w\d+-h\d+(-c)?\//, "/s1600/");
}

function decodeEntities(value) {
  return value
    .replace(/&nbsp;/gi, " ")
    .replace(/&amp;/gi, "&")
    .replace(/&#39;|&apos;/gi, "'")
    .replace(/&quot;/gi, '"')
    .replace(/&lt;/gi, "<")
    .replace(/&gt;/gi, ">")
    .replace(/&#(\d+);/g, (_, code) => String.fromCharCode(Number(code)));
}

function makeExcerpt(html) {
  const text = decodeEntities(
    sanitizeHtml(html, { allowedTags: [], allowedAttributes: {} }),
  )
    .replace(/\s+/g, " ")
    .trim();

  if (text.length <= 220) return text || null;
  return `${text.slice(0, 220).replace(/\s+\S*$/, "")}…`;
}

function sanitizeContent(html) {
  return sanitizeHtml(html, {
    allowedTags: ALLOWED_TAGS,
    allowedAttributes: {
      a: ["href", "target", "rel"],
      img: ["src", "alt", "width", "height"],
    },
    allowedSchemes: ["http", "https", "mailto"],
    allowedSchemesByTag: { img: ["https"] },
    transformTags: {
      a: (tagName, attribs) => ({
        tagName,
        attribs: {
          ...attribs,
          rel: "noopener noreferrer",
        },
      }),
    },
  });
}

function postSlugFromUrl(sourceUrl, title) {
  try {
    const path = new URL(sourceUrl).pathname;
    const last = decodeURIComponent(path.split("/").filter(Boolean).pop() ?? "");
    return slugify(last.replace(/\.html?$/i, "")) || slugify(title);
  } catch {
    return slugify(title);
  }
}

const imageCache = new Map();

async function uploadImage(url) {
  const normalized = normalizeImageUrl(url);
  if (imageCache.has(normalized)) return imageCache.get(normalized);

  const result = await cloudinary.uploader.upload(normalized, {
    folder: `${uploadFolder}/blog/migrated`,
    resource_type: "image",
    use_filename: true,
    unique_filename: true,
    overwrite: false,
  });

  const uploaded = {
    url: result.secure_url,
    publicId: result.public_id,
  };
  imageCache.set(normalized, uploaded);
  return uploaded;
}

function extractImageUrls(html) {
  const urls = new Set();

  for (const match of html.matchAll(/<img[^>]+src=["']([^"']+)["']/gi)) {
    urls.add(match[1]);
  }

  for (const match of html.matchAll(
    /href=["'](https?:\/\/(?:blogger\.googleusercontent\.com|[\w-]+\.googleusercontent\.com)\/[^"']+)["']/gi,
  )) {
    urls.add(match[1]);
  }

  return [...urls];
}

async function findAdminId() {
  const adminEmail = process.env.ADMIN_EMAIL?.toLowerCase().trim();
  if (!adminEmail) return null;

  const { data } = await supabase
    .from("profiles")
    .select("id")
    .eq("email", adminEmail)
    .maybeSingle();

  return data?.id ?? null;
}

async function run() {
  console.log(`Fetching ${FEED_URL}`);
  const response = await fetch(FEED_URL);
  if (!response.ok) {
    throw new Error(`Blogger feed returned ${response.status}`);
  }

  const feed = await response.json();
  const entries = (feed.feed?.entry ?? []).slice(0, limit);
  console.log(`Found ${entries.length} posts in the feed.`);

  const authorId = await findAdminId();
  if (!authorId) {
    console.warn(
      "ADMIN_EMAIL did not match a profile; imported posts will have no author.",
    );
  }

  const { data: existingRows, error: existingError } = await supabase
    .from("blog_posts")
    .select("slug, source_key")
    .not("source_key", "is", null);

  if (existingError) {
    throw new Error(`Could not read existing posts: ${existingError.message}`);
  }

  const existingKeys = new Set((existingRows ?? []).map((row) => row.source_key));
  const slugsByOtherSources = new Map(
    (existingRows ?? []).map((row) => [row.slug, row.source_key]),
  );

  let imported = 0;
  let skipped = 0;
  let failed = 0;

  for (const [index, entry] of entries.entries()) {
    const sourceKey = entry.id?.$t;
    const sourceUrl =
      (entry.link ?? []).find((link) => link.rel === "alternate")?.href ?? null;
    const title = decodeEntities((entry.title?.$t ?? "Untitled").trim());

    const label = `[${index + 1}/${entries.length}] ${title}`;

    if (!sourceKey) {
      console.warn(`${label}: missing Blogger id, skipping.`);
      skipped += 1;
      continue;
    }

    if (!force && existingKeys.has(sourceKey)) {
      console.log(`${label}: already imported, skipping.`);
      skipped += 1;
      continue;
    }

    try {
      const rawContent = entry.content?.$t ?? "";
      let content = rawContent;
      let coverUrl = null;
      let coverPublicId = null;
      let imageWarnings = 0;

      for (const originalUrl of extractImageUrls(rawContent)) {
        try {
          const uploaded = await uploadImage(originalUrl);
          content = content.split(originalUrl).join(uploaded.url);
          content = content
            .split(normalizeImageUrl(originalUrl))
            .join(uploaded.url);

          if (!coverUrl) {
            coverUrl = uploaded.url;
            coverPublicId = uploaded.publicId;
          }
        } catch (error) {
          imageWarnings += 1;
          console.warn(
            `${label}: could not move image ${originalUrl} (${error instanceof Error ? error.message : error})`,
          );
        }
      }

      const contentHtml = sanitizeContent(content);
      const baseSlug = postSlugFromUrl(sourceUrl ?? "", title);
      let slug = baseSlug || `post-${Date.now()}`;
      let attempt = 2;
      while (
        slugsByOtherSources.has(slug) &&
        slugsByOtherSources.get(slug) !== sourceKey
      ) {
        slug = `${baseSlug}-${attempt}`;
        attempt += 1;
      }

      const publishedAt = entry.published?.$t
        ? new Date(entry.published.$t).toISOString()
        : new Date().toISOString();

      const row = {
        source_key: sourceKey,
        source_url: sourceUrl,
        slug,
        title,
        excerpt: makeExcerpt(contentHtml),
        content_html: contentHtml,
        cover_image_url: coverUrl,
        cover_public_id: coverPublicId,
        status: "published",
        author_id: authorId,
        published_at: publishedAt,
      };

      const { error } = await supabase
        .from("blog_posts")
        .upsert(row, { onConflict: "source_key" });

      if (error) throw new Error(error.message);

      existingKeys.add(sourceKey);
      slugsByOtherSources.set(slug, sourceKey);
      imported += 1;
      console.log(
        `${label}: imported as /blog/${slug}${imageWarnings ? ` (${imageWarnings} image warning(s))` : ""}`,
      );
    } catch (error) {
      failed += 1;
      console.error(
        `${label}: failed — ${error instanceof Error ? error.message : error}`,
      );
    }
  }

  console.log(
    `\nDone. Imported ${imported}, skipped ${skipped}, failed ${failed}.`,
  );
  if (failed > 0) process.exitCode = 1;
}

run().catch((error) => {
  console.error(error);
  process.exit(1);
});
