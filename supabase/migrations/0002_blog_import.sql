-- Adds provenance columns so the legacy Blogger import can be re-run safely.
-- Apply after 0001_init.sql.

alter table public.blog_posts
  add column if not exists source_key text,
  add column if not exists source_url text;

-- NULLs do not conflict, so manually written posts are unaffected.
create unique index if not exists blog_posts_source_key_idx
  on public.blog_posts (source_key);
