import Image from "next/image";
import Link from "next/link";
import {
  ArrowRight,
  HeartHandshake,
  House,
  MapPin,
  ShieldCheck,
  Stethoscope,
} from "lucide-react";
import { GalleryGrid } from "@/components/gallery-grid";
import { SITE } from "@/lib/constants";
import { getPublishedGallery } from "@/lib/data/gallery";
import { getLedgerSummary } from "@/lib/data/ledger";
import { formatCurrency } from "@/lib/utils";

export const revalidate = 60;

const causes = [
  {
    title: "Special-needs care",
    description:
      "Supporting children with disabilities through treatment, therapy and everyday care.",
    icon: HeartHandshake,
  },
  {
    title: "Orphanage visits",
    description:
      "Spending time with children in orphanages and helping with their immediate needs.",
    icon: House,
  },
  {
    title: "Medical support",
    description:
      "Raising funds for children who need medical attention but cannot afford it.",
    icon: Stethoscope,
  },
];

const steps = [
  {
    title: "Create a request",
    description:
      "Sign in and share the patient, blood group, hospital and contact details. Only you and our admins can see it.",
    icon: HeartHandshake,
  },
  {
    title: "Admins coordinate",
    description:
      "Our team checks the request against the donor registry and reaches out privately. Donor details are never shown publicly.",
    icon: ShieldCheck,
  },
  {
    title: "Track the status",
    description:
      "Follow your ticket from pending to fulfilled in your dashboard, with every status change recorded.",
    icon: MapPin,
  },
];

export default async function HomePage() {
  const [gallery, ledger] = await Promise.all([
    getPublishedGallery(),
    getLedgerSummary(),
  ]);
  const preview = gallery.slice(0, 8);

  return (
    <>
      <section className="relative isolate flex min-h-[78vh] items-center overflow-hidden">
        <Image
          src="/images/bgImage.jpg"
          alt=""
          fill
          priority
          sizes="100vw"
          className="object-cover"
        />
        <div className="absolute inset-0 bg-gradient-to-r from-brand-950/85 via-brand-950/55 to-brand-900/20" />
        <div className="relative mx-auto w-full max-w-6xl px-4 py-24 sm:px-6">
          <p className="inline-flex items-center gap-2 rounded-full border border-white/20 bg-white/10 px-4 py-1.5 text-xs font-semibold uppercase tracking-widest text-brand-100 backdrop-blur">
            Volunteer-run nonprofit
          </p>
          <h1 className="mt-6 max-w-3xl text-4xl font-bold leading-tight text-white sm:text-5xl lg:text-6xl">
            {SITE.name}
          </h1>
          <p className="mt-4 max-w-xl text-lg text-brand-100 sm:text-xl">
            {SITE.tagline} We connect generous donors with children and families
            who need help the most.
          </p>
          <div className="mt-8 flex flex-wrap gap-3">
            <Link
              href="/dashboard/requests/new"
              className="inline-flex items-center gap-2 rounded-full bg-brand-500 px-6 py-3 text-sm font-semibold text-brand-950 shadow-lg transition hover:bg-brand-400"
            >
              Request blood <ArrowRight className="h-4 w-4" />
            </Link>
            <Link
              href="/dashboard/donor"
              className="inline-flex items-center gap-2 rounded-full border border-white/30 bg-white/10 px-6 py-3 text-sm font-semibold text-white backdrop-blur transition hover:bg-white/20"
            >
              Become a donor
            </Link>
            <Link
              href="/#about"
              className="inline-flex items-center gap-2 rounded-full px-6 py-3 text-sm font-semibold text-white/90 transition hover:text-white"
            >
              Learn about AHF
            </Link>
          </div>
        </div>
      </section>

      <section className="border-b border-black/5 bg-white">
        <div className="mx-auto grid max-w-6xl gap-6 px-4 py-10 sm:grid-cols-3 sm:px-6">
          {[
            ["Since 2019", "Serving communities across India"],
            ["100% volunteer-run", "Every contribution goes to the cause"],
            ["Private by design", "Donor and volunteer data stays admin-only"],
          ].map(([title, description]) => (
            <div key={title}>
              <p className="text-sm font-bold uppercase tracking-widest text-brand-700">
                {title}
              </p>
              <p className="mt-1 text-sm text-zinc-600">{description}</p>
            </div>
          ))}
        </div>
      </section>

      <section id="causes" className="mx-auto max-w-6xl px-4 py-20 sm:px-6">
        <div className="max-w-2xl">
          <p className="text-sm font-bold uppercase tracking-widest text-brand-700">
            Our causes
          </p>
          <h2 className="mt-2 text-3xl font-bold text-zinc-900 sm:text-4xl">
            Small acts, lasting change
          </h2>
          <p className="mt-3 text-zinc-600">
            AHF started as a group of young volunteers serving homeless and
            vulnerable people. Today we focus on children who need care,
            treatment and a little extra support.
          </p>
        </div>

        <div className="mt-10 grid gap-6 md:grid-cols-3">
          {causes.map((cause) => (
            <article
              key={cause.title}
              className="rounded-3xl bg-white p-6 shadow-sm ring-1 ring-black/5"
            >
              <span className="inline-flex h-12 w-12 items-center justify-center rounded-2xl bg-brand-100 text-brand-800">
                <cause.icon className="h-6 w-6" />
              </span>
              <h3 className="mt-5 text-lg font-bold text-zinc-900">
                {cause.title}
              </h3>
              <p className="mt-2 text-sm leading-6 text-zinc-600">
                {cause.description}
              </p>
            </article>
          ))}
        </div>
      </section>

      <section className="bg-brand-900 py-20 text-white">
        <div className="mx-auto max-w-6xl px-4 sm:px-6">
          <div className="max-w-2xl">
            <p className="text-sm font-bold uppercase tracking-widest text-brand-300">
              Blood requests
            </p>
            <h2 className="mt-2 text-3xl font-bold sm:text-4xl">
              Help reaches the right people, privately
            </h2>
            <p className="mt-3 text-brand-100">
              Requesters can raise a ticket in minutes. Our admins coordinate
              with the donor registry and update the status — without exposing
              anyone&apos;s personal details.
            </p>
          </div>

          <div className="mt-10 grid gap-6 md:grid-cols-3">
            {steps.map((step, index) => (
              <div
                key={step.title}
                className="rounded-3xl border border-white/10 bg-white/5 p-6"
              >
                <div className="flex items-center gap-3">
                  <span className="inline-flex h-10 w-10 items-center justify-center rounded-full bg-brand-500 text-brand-950">
                    <step.icon className="h-5 w-5" />
                  </span>
                  <span className="text-xs font-bold uppercase tracking-widest text-brand-300">
                    Step {index + 1}
                  </span>
                </div>
                <h3 className="mt-4 text-lg font-bold">{step.title}</h3>
                <p className="mt-2 text-sm leading-6 text-brand-100">
                  {step.description}
                </p>
              </div>
            ))}
          </div>

          <div className="mt-10 flex flex-wrap gap-3">
            <Link
              href="/dashboard/requests/new"
              className="rounded-full bg-white px-6 py-3 text-sm font-semibold text-brand-900 transition hover:bg-brand-100"
            >
              Create a blood request
            </Link>
            <Link
              href="/dashboard/donor"
              className="rounded-full border border-white/25 px-6 py-3 text-sm font-semibold text-white transition hover:bg-white/10"
            >
              Register as a donor
            </Link>
          </div>
        </div>
      </section>

      <section className="mx-auto max-w-6xl px-4 py-20 sm:px-6">
        <div className="flex flex-wrap items-end justify-between gap-4">
          <div>
            <p className="text-sm font-bold uppercase tracking-widest text-brand-700">
              Gallery
            </p>
            <h2 className="mt-2 text-3xl font-bold text-zinc-900 sm:text-4xl">
              Moments from the field
            </h2>
          </div>
          <Link
            href="/gallery"
            className="inline-flex items-center gap-2 text-sm font-semibold text-brand-800 hover:text-brand-950"
          >
            View all photos <ArrowRight className="h-4 w-4" />
          </Link>
        </div>
        <GalleryGrid images={preview} className="mt-8" />
      </section>

      <section className="mx-auto max-w-6xl px-4 pb-20 sm:px-6">
        <div className="rounded-3xl bg-brand-950 px-6 py-10 text-white sm:px-10">
          <div className="flex flex-wrap items-center justify-between gap-6">
            <div className="max-w-2xl">
              <p className="text-sm font-bold uppercase tracking-widest text-brand-300">
                Accountability
              </p>
              <h2 className="mt-2 text-2xl font-bold sm:text-3xl">
                Every rupee, accounted for
              </h2>
              <p className="mt-3 text-sm leading-6 text-brand-100">
                We record money received and money spent with the date, cause
                and receipts where available. See exactly how contributions are
                used.
              </p>
            </div>
            <Link
              href="/accountability"
              className="inline-flex items-center gap-2 rounded-full bg-white px-6 py-3 text-sm font-semibold text-brand-900 transition hover:bg-brand-100"
            >
              View the fund ledger <ArrowRight className="h-4 w-4" />
            </Link>
          </div>

          {ledger.entryCount > 0 ? (
            <div className="mt-8 grid gap-4 sm:grid-cols-3">
              {[
                ["Received", formatCurrency(ledger.totalReceived)],
                ["Spent", formatCurrency(ledger.totalSpent)],
                ["Balance", formatCurrency(ledger.balance)],
              ].map(([label, value]) => (
                <div
                  key={label}
                  className="rounded-2xl border border-white/10 bg-white/5 px-5 py-4"
                >
                  <p className="text-xs font-semibold uppercase tracking-widest text-brand-300">
                    {label}
                  </p>
                  <p className="mt-1 text-xl font-bold">{value}</p>
                </div>
              ))}
            </div>
          ) : null}
        </div>
      </section>

      <section id="about" className="bg-white py-20">
        <div className="mx-auto grid max-w-6xl items-center gap-10 px-4 sm:px-6 md:grid-cols-2">
          <div className="relative aspect-[4/3] overflow-hidden rounded-3xl">
            <Image
              src="/images/ahf.jpg"
              alt="Amma Helping Foundation volunteers"
              fill
              sizes="(max-width: 768px) 100vw, 50vw"
              className="object-cover"
            />
          </div>
          <div>
            <p className="text-sm font-bold uppercase tracking-widest text-brand-700">
              About AHF
            </p>
            <h2 className="mt-2 text-3xl font-bold text-zinc-900 sm:text-4xl">
              An idea from a bunch of youngsters
            </h2>
            <div className="mt-4 space-y-4 text-zinc-600">
              <p>
                AHF is an idea from a group of young people in India who wanted
                to serve a greater cause. They formed as a group and voluntarily
                started helping poor and homeless people around their city.
              </p>
              <p>
                They raise donations for the treatment of specially-abled
                children and children who need medical attention. Occasionally
                they visit orphanages to spend time with the children.
              </p>
            </div>
            <div className="mt-6 flex flex-wrap gap-3">
              <a
                href={SITE.volunteerFormUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="rounded-full bg-brand-700 px-5 py-3 text-sm font-semibold text-white transition hover:bg-brand-800"
              >
                Join as a volunteer
              </a>
              <Link
                href="/dashboard/volunteer"
                className="rounded-full border border-brand-700/20 px-5 py-3 text-sm font-semibold text-brand-800 transition hover:bg-brand-50"
              >
                Volunteer with AHF
              </Link>
            </div>
          </div>
        </div>
      </section>

      <section className="bg-cream py-20">
        <div className="mx-auto max-w-4xl px-4 text-center sm:px-6">
          <p className="text-sm font-bold uppercase tracking-widest text-brand-700">
            Donate
          </p>
          <h2 className="mt-2 text-3xl font-bold text-zinc-900 sm:text-4xl">
            Every contribution helps a child
          </h2>
          <p className="mx-auto mt-4 max-w-2xl text-zinc-600">
            Make a donation for the betterment of poor, special and orphan
            children. Meet us directly or reach out through our social pages to
            arrange a contribution.
          </p>
          <Link
            href="/#contact"
            className="mt-6 inline-flex rounded-full bg-brand-700 px-6 py-3 text-sm font-semibold text-white transition hover:bg-brand-800"
          >
            Contact us to donate
          </Link>
        </div>
      </section>
    </>
  );
}
