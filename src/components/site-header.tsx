"use client";

import Image from "next/image";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { Menu, X } from "lucide-react";
import { signOut } from "@/app/actions/auth";
import { SITE } from "@/lib/constants";
import { cn } from "@/lib/utils";
import { useAuthStore } from "@/stores/auth-store";
import { useUiStore } from "@/stores/ui-store";

const links = [
  { href: "/#causes", label: "Causes" },
  { href: "/gallery", label: "Gallery" },
  { href: "/#about", label: "About" },
  { href: "/#contact", label: "Contact" },
];

export function SiteHeader() {
  const pathname = usePathname();
  const { user, loading } = useAuthStore();
  const { mobileNavOpen, setMobileNavOpen } = useUiStore();

  return (
    <header className="sticky top-0 z-40 border-b border-black/5 bg-cream/90 backdrop-blur">
      <div className="mx-auto flex h-18 max-w-6xl items-center justify-between gap-4 px-4 py-3 sm:px-6">
        <Link href="/" className="flex items-center gap-3">
          <Image
            src="/images/ahflogo.jpeg"
            alt={`${SITE.shortName} logo`}
            width={44}
            height={44}
            className="h-11 w-11 rounded-full object-cover ring-2 ring-brand-700/20"
          />
          <span className="leading-tight">
            <span className="block text-sm font-bold uppercase tracking-widest text-brand-800">
              {SITE.shortName}
            </span>
            <span className="hidden text-xs text-zinc-600 sm:block">
              {SITE.name}
            </span>
          </span>
        </Link>

        <nav className="hidden items-center gap-1 md:flex" aria-label="Main">
          {links.map((link) => (
            <Link
              key={link.href}
              href={link.href}
              className={cn(
                "rounded-full px-3 py-2 text-sm font-medium text-zinc-700 transition hover:bg-brand-50 hover:text-brand-800",
                pathname === link.href && "bg-brand-50 text-brand-800",
              )}
            >
              {link.label}
            </Link>
          ))}
          <a
            href={SITE.blogUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="rounded-full px-3 py-2 text-sm font-medium text-zinc-700 transition hover:bg-brand-50 hover:text-brand-800"
          >
            Blog
          </a>
        </nav>

        <div className="hidden items-center gap-2 md:flex">
          {loading ? null : user ? (
            <>
              <Link
                href="/dashboard"
                className="rounded-full px-3 py-2 text-sm font-semibold text-brand-800 transition hover:bg-brand-50"
              >
                Dashboard
              </Link>
              <form action={signOut}>
                <button
                  type="submit"
                  className="rounded-full border border-brand-700/20 px-4 py-2 text-sm font-semibold text-brand-800 transition hover:bg-brand-50"
                >
                  Sign out
                </button>
              </form>
            </>
          ) : (
            <>
              <Link
                href="/login"
                className="rounded-full px-3 py-2 text-sm font-semibold text-brand-800 transition hover:bg-brand-50"
              >
                Sign in
              </Link>
              <Link
                href="/login?intent=donor"
                className="rounded-full bg-brand-700 px-4 py-2 text-sm font-semibold text-white shadow-sm transition hover:bg-brand-800"
              >
                Join as donor
              </Link>
            </>
          )}
        </div>

        <button
          type="button"
          onClick={() => setMobileNavOpen(!mobileNavOpen)}
          className="rounded-lg p-2 text-zinc-700 transition hover:bg-brand-50 md:hidden"
          aria-label={mobileNavOpen ? "Close menu" : "Open menu"}
          aria-expanded={mobileNavOpen}
        >
          {mobileNavOpen ? <X className="h-6 w-6" /> : <Menu className="h-6 w-6" />}
        </button>
      </div>

      {mobileNavOpen ? (
        <div className="border-t border-black/5 bg-cream px-4 pb-4 md:hidden">
          <nav className="flex flex-col py-2" aria-label="Mobile">
            {links.map((link) => (
              <Link
                key={link.href}
                href={link.href}
                onClick={() => setMobileNavOpen(false)}
                className="rounded-lg px-3 py-3 text-sm font-medium text-zinc-700 hover:bg-brand-50"
              >
                {link.label}
              </Link>
            ))}
            <a
              href={SITE.blogUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="rounded-lg px-3 py-3 text-sm font-medium text-zinc-700 hover:bg-brand-50"
            >
              Blog
            </a>
            <div className="mt-2 flex flex-col gap-2 border-t border-black/5 pt-3">
              {user ? (
                <>
                  <Link
                    href="/dashboard"
                    onClick={() => setMobileNavOpen(false)}
                    className="rounded-full bg-brand-700 px-4 py-3 text-center text-sm font-semibold text-white"
                  >
                    Dashboard
                  </Link>
                  <form action={signOut}>
                    <button
                      type="submit"
                      className="w-full rounded-full border border-brand-700/20 px-4 py-3 text-sm font-semibold text-brand-800"
                    >
                      Sign out
                    </button>
                  </form>
                </>
              ) : (
                <Link
                  href="/login"
                  onClick={() => setMobileNavOpen(false)}
                  className="rounded-full bg-brand-700 px-4 py-3 text-center text-sm font-semibold text-white"
                >
                  Sign in / Register
                </Link>
              )}
            </div>
          </nav>
        </div>
      ) : null}
    </header>
  );
}
