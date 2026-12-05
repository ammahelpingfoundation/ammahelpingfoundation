# Amma Helping Foundation

Next.js app for the Amma Helping Foundation (AHF) website: public pages, member
accounts, blood-donor registry, blood-request tickets, admin operations and a
managed photo gallery.

## Stack

- Next.js 16 (App Router, Turbopack) + React 19 + TypeScript
- Tailwind CSS v4
- Supabase (Postgres, Auth, Row Level Security)
- Cloudinary (gallery, blog and receipt images)
- Zustand (client UI/auth state), TanStack Query, React Hook Form + Zod
- Hosted on Vercel + Supabase

## Local setup

```bash
pnpm install
cp .env.example .env.local
pnpm dev
```

PowerShell note: if `pnpm` is blocked by the execution policy, use `pnpm.cmd`.

The app starts without credentials, but sign-in, dashboards and uploads stay
disabled until the environment is filled in.

## Environment variables

See `.env.example`. Summary:

| Variable | Purpose |
| --- | --- |
| `NEXT_PUBLIC_SITE_URL` | Public origin, no trailing slash (`http://localhost:3000` locally, the real domain in production) |
| `NEXT_PUBLIC_SUPABASE_URL` | Supabase project URL |
| `NEXT_PUBLIC_SUPABASE_ANON_KEY` | Supabase anon/publishable key |
| `SUPABASE_SERVICE_ROLE_KEY` | Server-only key, used by the admin bootstrap script |
| `NEXT_PUBLIC_CLOUDINARY_CLOUD_NAME` | Cloudinary cloud name |
| `CLOUDINARY_API_KEY` / `CLOUDINARY_API_SECRET` | Server-only Cloudinary credentials for signing and deletion |
| `CLOUDINARY_UPLOAD_FOLDER` | Cloudinary folder prefix (default `ammahelpingfoundation`) |
| `RESEND_API_KEY` / `RESEND_FROM_EMAIL` | App notification emails via Resend. The From address must use the verified sending domain, e.g. `notifications@mail.ammahelpingfoundation.in`. |
| `ADMIN_EMAIL` | Private bootstrap email for the first admin. Never render or commit it. |
| `NEXT_PUBLIC_TURNSTILE_SITE_KEY` / `TURNSTILE_SECRET_KEY` | Optional bot protection before launch |

`SUPABASE_SERVICE_ROLE_KEY`, `CLOUDINARY_API_SECRET` and `ADMIN_EMAIL` must never
be exposed to the browser or committed.

## Supabase

1. Create a project at [supabase.com](https://supabase.com).
2. Copy the project URL and anon key into `.env.local`.
3. Apply the schema. Either:
   - use the project CLI: `pnpm exec supabase login`,
     `pnpm exec supabase link --project-ref <project-ref>`, preview with
     `pnpm exec supabase db push --dry-run --remote`, then apply with
     `pnpm exec supabase db push --remote`, or
   - paste the SQL files in `supabase/migrations/` into the SQL editor and run
     them in order.
4. In **Authentication → URL Configuration** set:
   - Site URL: `http://localhost:3000` locally,
     `https://ammahelpingfoundation.in` in production
   - Redirect URLs: `http://localhost:3000/auth/callback`,
     `http://localhost:3000/auth/confirm`,
     `https://ammahelpingfoundation.in/auth/callback`,
     `https://ammahelpingfoundation.in/auth/confirm`, plus the `www` versions
     if that hostname is enabled
5. In **Authentication → Providers** enable Google (see below).
6. In **Authentication → Emails**, set up custom SMTP with Resend so magic links
   are delivered reliably. Resend requires a verified sending domain.

The CLI asks for the database password when linking or connecting. Enter it only
at the local prompt; it is not an application environment variable. Always check
the linked project and dry-run output before applying migrations.

### Magic-link template (recommended)

To make email links work across devices, customise the **Magic Link** template
so Supabase sends the token hash to this app instead of consuming it on the
Supabase domain:

```html
<h2>Sign in to Amma Helping Foundation</h2>
<p>
  <a href="{{ .SiteURL }}/auth/confirm?token_hash={{ .TokenHash }}&type=email">
    Sign in
  </a>
</p>
<p>This link expires shortly and can only be used once.</p>
```

The app verifies the token server-side at `/auth/confirm`. If the default
template is left in place, sign-in still works in the same browser via the
`/auth/confirm` PKCE fallback.

### Email and magic links (Resend)

Auth email is sent by Supabase Auth, so configure Supabase's custom SMTP with
Resend rather than calling Resend from the app. The purchased domain is
`ammahelpingfoundation.in`; use a dedicated sending subdomain to protect the
root domain's reputation.

1. In Resend, add `mail.ammahelpingfoundation.in` as a domain and copy its DNS
   records (SPF/MX, DKIM and DMARC) into the domain's DNS provider. Wait until
   Resend shows the domain as verified.
2. In Supabase → **Authentication → Emails → SMTP Settings**, use:
   - Host: `smtp.resend.com`
   - Port: `465`
   - Username: `resend`
   - Password: the Resend API key
   - Sender email: `signin@mail.ammahelpingfoundation.in`
   - Sender name: `Amma Helping Foundation`
3. Keep the magic-link template above so links return to `/auth/confirm`.
4. Optionally, use Cloudflare Email Routing (free) to forward
   `hello@ammahelpingfoundation.in` to the admin's existing inbox, so replies
   reach a real person without buying a mailbox.

`RESEND_API_KEY` and `RESEND_FROM_EMAIL` are reserved for app notifications
such as blood-request updates. The admin login address in `ADMIN_EMAIL` does not
need to be on the domain; it can stay a private Gmail address.

### Domain and hosting

The purchased domain can be attached to the free Vercel project. Point
`ammahelpingfoundation.in` (and optionally `www`) at Vercel, then set
`NEXT_PUBLIC_SITE_URL=https://ammahelpingfoundation.in`. Keep the existing
`*.vercel.app` URL in Supabase's redirect allow-list during the switch. The
site can also stay on the Vercel domain while email uses
`mail.ammahelpingfoundation.in`; the two are independent.

### Google OAuth

1. In Google Cloud Console create an OAuth 2.0 Web client.
2. Authorised redirect URI:
   `https://<project-ref>.supabase.co/auth/v1/callback`
3. Paste the client ID and secret into Supabase → Authentication → Providers →
   Google.
4. Keep `http://localhost:3000/auth/callback` and the production callback in
   Supabase's redirect allow-list.

## First admin

Admin accounts are promoted privately, never through public SQL or the UI.

1. Sign in once with the intended admin email (magic link or Google).
2. Put that email in `.env.local` as `ADMIN_EMAIL`.
3. Run:

```bash
pnpm bootstrap:admin
```

The script uses the service-role key to set `profiles.role = 'admin'`. Afterwards
the account can open `/admin`. The email is not rendered anywhere on the site.

## Cloudinary

1. Create a Cloudinary account and copy the cloud name, API key and API secret
   into `.env.local`.
2. Gallery, blog and ledger-receipt uploads use a signed direct upload:
   - the admin browser asks `/api/cloudinary/sign` for a short-lived signature,
   - the image goes straight to Cloudinary,
   - metadata is saved in Supabase.
3. Deleting a gallery photo, blog post or ledger entry also removes its
   Cloudinary assets where possible.

## Email notifications

Blood-request emails are sent through Resend from the verified sending domain:

- a confirmation to the requester when a request is created,
- an alert to `ADMIN_EMAIL` for each new request,
- a status-change email to the requester when an admin updates the ticket,
- an alert to `ADMIN_EMAIL` when a requester cancels.

Set `RESEND_API_KEY` and `RESEND_FROM_EMAIL` to enable them. Admin alerts also
need `ADMIN_EMAIL`. Email failures are logged but never block request creation or
status updates. The admin overview shows a warning while Resend is not
configured.

Magic-link sign-in email is separate: it is sent by Supabase Auth through the
custom SMTP settings described above.

## Blog

Admins write and publish posts at `/admin/posts`. The editor is Tiptap with a
toolbar for headings, lists, links, quotes and inline photos; cover and inline
images are uploaded to Cloudinary. Posts are drafts until an admin publishes
them, and only published posts are readable by the public at `/blog`.

### Migrating the old Blogger posts

The legacy blog lives at `https://ahfoundationblog.blogspot.com/`. The import
script reads its public JSON feed, moves every post image to Cloudinary, and
writes the posts to Supabase.

1. Apply `supabase/migrations/0002_blog_import.sql`.
2. Make sure the Supabase service-role key and Cloudinary credentials are in
   `.env.local`. `ADMIN_EMAIL` is optional and only sets the imported author.
3. Preview and then run the import:

```bash
pnpm migrate:blog -- --limit=3   # test batch
pnpm migrate:blog                # import everything not already imported
pnpm migrate:blog -- --force     # refresh posts already imported
```

The script is idempotent through the `source_key` column, so re-running it does
not create duplicate posts. Original Blogger URLs (`/YYYY/MM/slug.html`) redirect
to `/blog/slug` through `next.config.ts`. Keep the old blogspot site online as an
archive until the migration has been verified.

## Fund accountability

The public ledger lives at `/accountability` and the admin workspace at
`/admin/accountability`. Admins record each donation received and each amount
spent with:

- a date, cause, amount and short title,
- an optional public donor label for money received (blank means
  “Anonymous donor”),
- optional notes and a receipt or bill photo uploaded to Cloudinary,
- a publish toggle.

Only published entries reach the public page. The public timeline shows total
received, total spent, the running balance, a cause breakdown, month-grouped
entries and receipt links. Never put a donor's phone number, email or address in
the public donor label.

Apply `supabase/migrations/0003_fund_ledger.sql` before using this section. RLS
allows public reads of published rows only; admins can read and manage every
row.

## Data access model

- Public: home, gallery, blog, accountability, login, published gallery images,
  published blog posts and published fund transactions.
- Signed-in members: their own donor/volunteer records and their own blood
  requests plus status timeline.
- Admins only: all requests, donor registry, volunteer registrations, gallery,
  blog and fund-ledger management, matched-donor suggestions and requester
  contact details.
- RLS in `supabase/migrations/0001_init.sql` enforces these rules; server actions
  re-check the current user and admin role.
- Users cannot change request status (except cancelling a pending ticket) or edit
  admin fields; triggers reject those updates.

Phone numbers are validated with `libphonenumber-js` through
`react-phone-number-input`.

## Scripts

```bash
pnpm dev            # local dev server
pnpm build          # production build
pnpm start          # run the production build
pnpm lint           # eslint
pnpm bootstrap:admin  # promote ADMIN_EMAIL to admin (needs .env.local)
pnpm migrate:blog     # import legacy Blogger posts (needs .env.local)
```

## Deploying

1. Push the repository to GitHub and import it into Vercel. Add
   `ammahelpingfoundation.in` (and `www` if desired) as a custom domain in
   Vercel; the free plan supports it.
2. Add every environment variable from `.env.example` to Vercel (production and
   preview). Set `NEXT_PUBLIC_SITE_URL=https://ammahelpingfoundation.in`.
3. Add the production `/auth/callback` and `/auth/confirm` URLs to Supabase and
   Google, and configure the Resend SMTP sender as described above.
4. Apply all migrations in `supabase/migrations/` to the production Supabase
   project, including the explicit Data API grants in `0004_api_table_grants.sql`.
5. Sign in with the admin email and run `pnpm bootstrap:admin` locally against
   the production project (with a temporary `.env.local`), or perform the same
   single-row update through the Supabase dashboard.
6. Run `pnpm migrate:blog` against the production project once the credentials
   are in place.

## Milestones

- **M1 (done):** public site, Google/magic-link auth, donor and volunteer
  registration, blood-request tickets, admin management, Cloudinary gallery.
- **M2 (done):** Tiptap blog editor, public blog, legacy Blogger import.
- **M3 (done):** public fund ledger / accountability timeline — money in and out
  per cause, anonymous-by-default donor labels, optional receipt images,
  running balance and cause breakdown.
- **M4 (done):** Resend notification emails for new blood requests, status
  changes, cancellations and admin alerts.
- **Next polish:** Turnstile/rate limiting, a final accessibility and performance
  pass, and reconciling the ledger against bank records.
