-- Explicit Data API privileges for the app tables.
-- Row-level security policies continue to constrain authenticated access.

grant usage on schema public to anon, authenticated, service_role;

-- Public pages: RLS limits each query to published content/ledger entries.
grant select on public.gallery_images, public.blog_posts, public.fund_transactions
  to anon, authenticated;

-- Signed-in member and admin application access; RLS policies enforce ownership
-- and admin-only operations for each table.
grant select, update on public.profiles to authenticated;
grant select, insert, update, delete
  on public.volunteers, public.blood_donors, public.blood_requests,
     public.gallery_images, public.blog_posts, public.fund_transactions
  to authenticated;
grant select, insert on public.blood_request_events to authenticated;

-- Trusted server-side jobs use the service-role key and still require SQL grants.
grant all privileges on public.profiles, public.volunteers, public.blood_donors,
  public.blood_requests, public.blood_request_events, public.gallery_images,
  public.blog_posts, public.fund_transactions to service_role;
