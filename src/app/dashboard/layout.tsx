import { Suspense } from "react";
import Image from "next/image";
import Link from "next/link";
import { LogOut, ShieldCheck } from "lucide-react";
import { getCurrentProfile, requireUser } from "@/lib/auth";
import { SITE } from "@/lib/constants";
import DashboardLoading from "@/app/dashboard/loading";
import { SignOutButton } from "@/components/sign-out-button";

export const dynamic = "force-dynamic";

const nav = [
  { href: "/dashboard", label: "Overview" },
  { href: "/dashboard/donor", label: "Donor profile" },
  { href: "/dashboard/volunteer", label: "Volunteer" },
  { href: "/dashboard/requests", label: "My requests" },
  { href: "/dashboard/requests/new", label: "Request blood" },
];

export default function DashboardLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <Suspense
      fallback={
        <div className="min-h-screen bg-cream">
          <div className="mx-auto max-w-6xl px-4 py-8 sm:px-6">
            <DashboardLoading />
          </div>
        </div>
      }
    >
      <DashboardLayoutContent>{children}</DashboardLayoutContent>
    </Suspense>
  );
}

async function DashboardLayoutContent({
  children,
}: {
  children: React.ReactNode;
}) {
  await requireUser();
  const profile = await getCurrentProfile();

  return (
    <div className="min-h-screen bg-cream">
      <header className="border-b border-black/5 bg-white">
        <div className="mx-auto flex max-w-6xl flex-wrap items-center justify-between gap-4 px-4 py-4 sm:px-6">
          <Link href="/" className="flex items-center gap-3">
            <Image
              src="/images/ahflogo.jpeg"
              alt={`${SITE.shortName} logo`}
              width={40}
              height={40}
              className="h-10 w-10 rounded-full object-cover"
            />
            <span>
              <span className="block text-sm font-bold uppercase tracking-widest text-brand-800">
                {SITE.shortName}
              </span>
              <span className="block text-xs text-zinc-500">Member dashboard</span>
            </span>
          </Link>

          <div className="flex items-center gap-2">
            {profile?.role === "admin" ? (
              <Link
                href="/admin"
                className="inline-flex items-center gap-1.5 rounded-full bg-brand-800 px-4 py-2 text-xs font-semibold text-white hover:bg-brand-900"
              >
                <ShieldCheck className="h-4 w-4" /> Admin
              </Link>
            ) : null}
            <span className="hidden text-sm text-zinc-600 sm:inline">
              {profile?.full_name || profile?.email}
            </span>
            <SignOutButton className="inline-flex items-center gap-1.5 rounded-full border border-zinc-300 px-3 py-2 text-xs font-semibold text-zinc-700 hover:bg-zinc-50 disabled:opacity-60">
              <LogOut className="h-4 w-4" /> Sign out
            </SignOutButton>
          </div>
        </div>
        <nav className="mx-auto flex max-w-6xl gap-1 overflow-x-auto px-4 pb-3 sm:px-6">
          {nav.map((item) => (
            <Link
              key={item.href}
              href={item.href}
              className="whitespace-nowrap rounded-full px-3 py-2 text-sm font-medium text-zinc-600 transition hover:bg-brand-50 hover:text-brand-800"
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
