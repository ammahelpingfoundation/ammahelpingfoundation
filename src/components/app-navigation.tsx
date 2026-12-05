"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { Menu, X } from "lucide-react";

type NavigationItem = {
  href: string;
  label: string;
};

export function AppNavigation({
  items,
  tone,
}: {
  items: NavigationItem[];
  tone: "light" | "dark";
}) {
  const [open, setOpen] = useState(false);
  const dark = tone === "dark";
  const linkStyle = dark
    ? "text-zinc-300 hover:bg-white/10 hover:text-white"
    : "text-zinc-700 hover:bg-brand-50 hover:text-brand-800";

  useEffect(() => {
    if (!open) return;

    function closeOnEscape(event: KeyboardEvent) {
      if (event.key === "Escape") setOpen(false);
    }

    document.addEventListener("keydown", closeOnEscape);
    return () => document.removeEventListener("keydown", closeOnEscape);
  }, [open]);

  return (
    <>
      <nav
        aria-label="Main navigation"
        className="hidden gap-1 py-3 md:flex"
      >
        {items.map((item) => (
          <Link
            key={item.href}
            href={item.href}
            className={`whitespace-nowrap rounded-full px-3 py-2 text-sm font-medium transition ${linkStyle}`}
          >
            {item.label}
          </Link>
        ))}
      </nav>

      <div className="py-2 md:hidden">
        <button
          type="button"
          aria-expanded={open}
          aria-controls="mobile-app-navigation"
          onClick={() => setOpen(true)}
          className={`inline-flex items-center gap-2 rounded-xl border px-3 py-2 text-sm font-semibold ${
            dark
              ? "border-white/15 text-zinc-100 hover:bg-white/10"
              : "border-zinc-300 text-zinc-800 hover:bg-zinc-50"
          }`}
        >
          <Menu aria-hidden="true" className="h-4 w-4" />
          Menu
        </button>
      </div>

      {open ? (
        <div
          id="mobile-app-navigation"
          className="fixed inset-0 z-[100] md:hidden"
        >
          <button
            type="button"
            aria-label="Close navigation"
            onClick={() => setOpen(false)}
            className="absolute inset-0 h-full w-full bg-black/50"
          />
          <aside
            aria-label="Mobile navigation sidebar"
            className={`absolute inset-y-0 left-0 flex w-[min(18rem,85vw)] flex-col shadow-2xl ${
              dark ? "bg-zinc-950 text-zinc-100" : "bg-white text-zinc-900"
            }`}
          >
            <div
              className={`flex items-center justify-between border-b px-5 py-4 ${
                dark ? "border-white/10" : "border-zinc-200"
              }`}
            >
              <span className="text-sm font-bold uppercase tracking-wider">
                Navigation
              </span>
              <button
                type="button"
                aria-label="Close navigation"
                onClick={() => setOpen(false)}
                className={`rounded-lg p-2 ${
                  dark ? "hover:bg-white/10" : "hover:bg-zinc-100"
                }`}
              >
                <X aria-hidden="true" className="h-5 w-5" />
              </button>
            </div>
            <nav aria-label="Mobile main navigation" className="space-y-1 p-3">
              {items.map((item) => (
                <Link
                  key={item.href}
                  href={item.href}
                  onClick={() => setOpen(false)}
                  className={`block rounded-xl px-4 py-3 text-sm font-medium transition ${linkStyle}`}
                >
                  {item.label}
                </Link>
              ))}
            </nav>
          </aside>
        </div>
      ) : null}
    </>
  );
}
