import Link from "next/link";
import { SITE } from "@/lib/constants";

function FacebookIcon({ className }: { className?: string }) {
  return (
    <svg
      viewBox="0 0 24 24"
      fill="currentColor"
      className={className}
      aria-hidden="true"
    >
      <path d="M13.5 22v-8h2.7l.4-3.1h-3.1V8.9c0-.9.25-1.5 1.55-1.5h1.65V4.6c-.3-.04-1.3-.13-2.45-.13-2.43 0-4.1 1.48-4.1 4.2v2.23H7.5V14h2.65v8h3.35Z" />
    </svg>
  );
}

function InstagramIcon({ className }: { className?: string }) {
  return (
    <svg
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.8"
      className={className}
      aria-hidden="true"
    >
      <rect x="3" y="3" width="18" height="18" rx="5" />
      <circle cx="12" cy="12" r="4" />
      <circle cx="17.2" cy="6.8" r="1" fill="currentColor" stroke="none" />
    </svg>
  );
}

export function SiteFooter() {
  return (
    <footer id="contact" className="bg-brand-950 text-brand-100">
      <div className="mx-auto grid max-w-6xl gap-10 px-4 py-14 sm:px-6 md:grid-cols-3">
        <div>
          <p className="text-lg font-bold text-white">{SITE.name}</p>
          <p className="mt-3 max-w-xs text-sm leading-6 text-brand-200">
            {SITE.description}
          </p>
          <p className="mt-4 text-xs text-brand-300">
            &copy; {new Date().getFullYear()} {SITE.shortName}. Handcrafted in
            India.
          </p>
        </div>

        <div>
          <p className="text-sm font-semibold uppercase tracking-widest text-brand-300">
            Explore
          </p>
          <ul className="mt-4 space-y-2 text-sm">
            <li>
              <Link href="/#causes" className="hover:text-white">
                Our causes
              </Link>
            </li>
            <li>
              <Link href="/gallery" className="hover:text-white">
                Gallery
              </Link>
            </li>
            <li>
              <Link href="/blog" className="hover:text-white">
                Stories
              </Link>
            </li>
            <li>
              <Link href="/accountability" className="hover:text-white">
                Fund accountability
              </Link>
            </li>
            <li>
              <Link href="/#about" className="hover:text-white">
                About AHF
              </Link>
            </li>
            <li>
              <Link href="/dashboard/requests/new" className="hover:text-white">
                Request blood
              </Link>
            </li>
            <li>
              <Link href="/dashboard/donor" className="hover:text-white">
                Become a blood donor
              </Link>
            </li>
          </ul>
        </div>

        <div>
          <p className="text-sm font-semibold uppercase tracking-widest text-brand-300">
            Connect
          </p>
          <p className="mt-4 text-sm text-brand-200">
            We&apos;re a volunteer-run foundation working online and on the
            ground. Follow our work or reach out through our social channels.
          </p>
          <div className="mt-4 flex gap-3">
            <a
              href={SITE.facebookUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="rounded-full bg-white/10 p-3 transition hover:bg-white/20"
              aria-label="Facebook"
            >
              <FacebookIcon className="h-5 w-5" />
            </a>
            <a
              href={SITE.instagramUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="rounded-full bg-white/10 p-3 transition hover:bg-white/20"
              aria-label="Instagram"
            >
              <InstagramIcon className="h-5 w-5" />
            </a>
          </div>
          <div className="mt-5 flex flex-wrap gap-3 text-xs">
            <a
              href={SITE.guidelinesPdf}
              target="_blank"
              rel="noopener noreferrer"
              className="rounded-full border border-white/15 px-3 py-1.5 hover:border-white/40"
            >
              Guidelines (English)
            </a>
            <a
              href={SITE.guidelinesTeluguPdf}
              target="_blank"
              rel="noopener noreferrer"
              className="rounded-full border border-white/15 px-3 py-1.5 hover:border-white/40"
            >
              Guidelines (Telugu)
            </a>
          </div>
        </div>
      </div>
      <div className="border-t border-white/10">
        <div className="mx-auto flex max-w-6xl flex-wrap gap-x-6 gap-y-2 px-4 py-5 text-xs text-brand-200 sm:px-6">
          <Link href="/privacy" className="hover:text-white">
            Privacy Policy
          </Link>
          <Link href="/terms" className="hover:text-white">
            Terms of Service
          </Link>
        </div>
      </div>
    </footer>
  );
}
