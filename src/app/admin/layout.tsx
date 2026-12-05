import { Suspense } from "react";
import Link from "next/link";
import { LogOut, ShieldCheck } from "lucide-react";
import { requireAdmin } from "@/lib/auth";
import AdminLoading from "@/app/admin/loading";
import { SignOutButton } from "@/components/sign-out-button";

export const dynamic = "force-dynamic";

const nav = [
  { href: "/admin", label: "Overview" },
  { href: "/admin/requests", label: "Blood requests" },
  { href: "/admin/donors", label: "Donors" },
  { href: "/admin/volunteers", label: "Volunteers" },
  { href: "/admin/gallery", label: "Gallery" },
  { href: "/admin/posts", label: "Blog" },
  { href: "/admin/accountability", label: "Accountability" },
  { href: "/admin/users", label: "Users & roles" },
];

export default function AdminLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <Suspense
      fallback={
        <div className="min-h-screen bg-zinc-950 text-zinc-100">
          <div className="mx-auto max-w-6xl px-4 py-8 sm:px-6">
            <AdminLoading />
          </div>
        </div>
      }
    >
      <AdminLayoutContent>{children}</AdminLayoutContent>
    </Suspense>
  );
}

async function AdminLayoutContent({
  children,
}: {
  children: React.ReactNode;
}) {
  const { profile } = await requireAdmin();

  return (
    <div className="min-h-screen bg-zinc-950 text-zinc-100">
      <header className="border-b border-white/10 bg-zinc-900">
        <div className="mx-auto flex max-w-6xl flex-wrap items-center justify-between gap-4 px-4 py-4 sm:px-6">
          <Link href="/admin" className="flex items-center gap-2">
            <ShieldCheck className="h-6 w-6 text-brand-400" />
            <span>
              <span className="block text-sm font-bold uppercase tracking-widest text-brand-300">
                AHF Admin
              </span>
              <span className="block text-xs text-zinc-400">
                {profile?.email ?? "Administrator"}
              </span>
            </span>
          </Link>

          <div className="flex items-center gap-2">
            <Link
              href="/dashboard"
              className="rounded-full border border-white/15 px-4 py-2 text-xs font-semibold text-zinc-200 hover:bg-white/5"
            >
              Member view
            </Link>
            <Link
              href="/"
              className="rounded-full border border-white/15 px-4 py-2 text-xs font-semibold text-zinc-200 hover:bg-white/5"
            >
              Public site
            </Link>
            <SignOutButton className="inline-flex items-center gap-1.5 rounded-full bg-white/10 px-3 py-2 text-xs font-semibold text-zinc-200 hover:bg-white/15 disabled:opacity-60">
              <LogOut className="h-4 w-4" /> Sign out
            </SignOutButton>
          </div>
        </div>
        <nav className="mx-auto flex max-w-6xl gap-1 overflow-x-auto px-4 pb-3 sm:px-6">
          {nav.map((item) => (
            <Link
              key={item.href}
              href={item.href}
              className="whitespace-nowrap rounded-full px-3 py-2 text-sm font-medium text-zinc-400 transition hover:bg-white/5 hover:text-white"
            >
              {item.label}
            </Link>
          ))}
        </nav>
      </header>

      <div className="mx-auto max-w-6xl px-4 py-8 sm:px-6">{children}</div>
    </div>
  );
}
