import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import {
  ArrowDownLeft,
  ArrowUpRight,
  ReceiptText,
  Scale,
  ShieldCheck,
} from "lucide-react";
import { FUND_CAUSE_COLORS, FUND_CAUSE_LABELS } from "@/lib/constants";
import { getLedgerSummary } from "@/lib/data/ledger";
import { cn, formatCurrency, formatDate } from "@/lib/utils";

export const revalidate = 60;

export const metadata: Metadata = {
  title: "Accountability",
  description:
    "Every donation received and every rupee spent by Amma Helping Foundation, recorded with dates, causes and receipts.",
};

export default async function AccountabilityPage() {
  const summary = await getLedgerSummary();
  const hasEntries = summary.entryCount > 0;

  const cards = [
    {
      label: "Money received",
      value: formatCurrency(summary.totalReceived),
      description: "Donations recorded in the public ledger",
      icon: ArrowDownLeft,
      accent: "text-emerald-700",
      iconClass: "bg-emerald-50 text-emerald-700",
    },
    {
      label: "Money spent",
      value: formatCurrency(summary.totalSpent),
      description: "Paid out for verified causes",
      icon: ArrowUpRight,
      accent: "text-rose-700",
      iconClass: "bg-rose-50 text-rose-700",
    },
    {
      label: "Current balance",
      value: formatCurrency(summary.balance),
      description: "Available for upcoming causes",
      icon: Scale,
      accent: "text-brand-800",
      iconClass: "bg-brand-100 text-brand-800",
    },
  ];

  return (
    <div className="mx-auto max-w-6xl px-4 py-16 sm:px-6">
      <div className="max-w-3xl">
        <p className="text-sm font-bold uppercase tracking-widest text-brand-700">
          Accountability
        </p>
        <h1 className="mt-2 text-3xl font-bold text-zinc-900 sm:text-4xl">
          Every rupee, accounted for
        </h1>
        <p className="mt-3 text-zinc-600">
          We publish money received and money spent, with the date and cause for
          every entry. Donors stay private by default; only a name they have
          agreed to share is shown. Where possible, a receipt or bill is linked
          as proof.
        </p>
        <p className="mt-3 inline-flex items-center gap-2 rounded-full bg-brand-50 px-4 py-1.5 text-xs font-semibold text-brand-800">
          <ShieldCheck className="h-4 w-4" />
          {summary.lastUpdated
            ? `Last updated ${formatDate(summary.lastUpdated)}`
            : "Updated by our admin team"}
        </p>
      </div>

      {!hasEntries ? (
        <div className="mt-12 rounded-3xl bg-white p-10 text-center shadow-sm ring-1 ring-black/5">
          <ShieldCheck className="mx-auto h-10 w-10 text-brand-700" />
          <h2 className="mt-3 text-lg font-bold text-zinc-900">
            The ledger is being prepared
          </h2>
          <p className="mx-auto mt-2 max-w-lg text-sm text-zinc-600">
            Our team publishes entries here once the donation or expense has
            been verified. In the meantime, you can read our stories or reach
            out to contribute.
          </p>
          <div className="mt-5 flex flex-wrap justify-center gap-3">
            <Link
              href="/blog"
              className="rounded-full bg-brand-700 px-5 py-2.5 text-sm font-semibold text-white hover:bg-brand-800"
            >
              Read our stories
            </Link>
            <Link
              href="/#contact"
              className="rounded-full border border-brand-700/20 px-5 py-2.5 text-sm font-semibold text-brand-800 hover:bg-brand-50"
            >
              Contact us
            </Link>
          </div>
        </div>
      ) : (
        <>
          <div className="mt-10 grid gap-4 sm:grid-cols-3">
            {cards.map((card) => (
              <div
                key={card.label}
                className="rounded-3xl bg-white p-6 shadow-sm ring-1 ring-black/5"
              >
                <div className="flex items-center justify-between">
                  <p className="text-xs font-bold uppercase tracking-widest text-zinc-500">
                    {card.label}
                  </p>
                  <span
                    className={cn(
                      "inline-flex h-9 w-9 items-center justify-center rounded-full",
                      card.iconClass,
                    )}
                  >
                    <card.icon className="h-4 w-4" />
                  </span>
                </div>
                <p className={cn("mt-3 text-2xl font-bold", card.accent)}>
                  {card.value}
                </p>
                <p className="mt-1 text-xs text-zinc-500">
                  {card.description}
                </p>
              </div>
            ))}
          </div>

          <section className="mt-12 rounded-3xl bg-white p-6 shadow-sm ring-1 ring-black/5 sm:p-8">
            <div className="flex flex-wrap items-end justify-between gap-3">
              <div>
                <h2 className="text-xl font-bold text-zinc-900">
                  Funds by cause
                </h2>
                <p className="mt-1 text-sm text-zinc-600">
                  How money came in and where it was spent across our causes.
                </p>
              </div>
              <p className="text-xs text-zinc-500">
                {summary.entryCount} recorded{" "}
                {summary.entryCount === 1 ? "entry" : "entries"}
              </p>
            </div>

            <div className="mt-6 space-y-5">
              {summary.causeBreakdown.map((row) => {
                const percentage =
                  summary.totalSpent > 0
                    ? Math.round((row.spent / summary.totalSpent) * 100)
                    : 0;

                return (
                  <div key={row.cause}>
                    <div className="flex flex-wrap items-baseline justify-between gap-2">
                      <p className="text-sm font-semibold text-zinc-900">
                        {FUND_CAUSE_LABELS[row.cause]}
                      </p>
                      <p className="text-xs text-zinc-600">
                        <span className="font-semibold text-emerald-700">
                          {formatCurrency(row.received)} in
                        </span>
                        {" · "}
                        <span className="font-semibold text-rose-700">
                          {formatCurrency(row.spent)} out
                        </span>
                      </p>
                    </div>
                    <div className="mt-2 h-2 overflow-hidden rounded-full bg-zinc-100">
                      <div
                        className={cn(
                          "h-full rounded-full",
                          FUND_CAUSE_COLORS[row.cause],
                        )}
                        style={{ width: `${percentage}%` }}
                      />
                    </div>
                  </div>
                );
              })}
            </div>

            <p className="mt-6 text-xs text-zinc-500">
              Bars show each cause&apos;s share of total spending. Causes without
              spending yet are listed with their received amount.
            </p>
          </section>

          <section className="mt-12">
            <div className="max-w-2xl">
              <h2 className="text-2xl font-bold text-zinc-900">
                The timeline
              </h2>
              <p className="mt-2 text-sm text-zinc-600">
                Newest first. The running balance shows the ledger position
                after each entry.
              </p>
            </div>

            <div className="mt-8 space-y-10">
              {summary.months.map((month) => (
                <section key={month.key}>
                  <div className="flex flex-wrap items-baseline justify-between gap-2 border-b border-black/5 pb-3">
                    <h3 className="text-lg font-bold text-zinc-900">
                      {month.label}
                    </h3>
                    <p className="text-xs text-zinc-500">
                      {month.received > 0 ? (
                        <span className="font-semibold text-emerald-700">
                          {formatCurrency(month.received)} in
                        </span>
                      ) : null}
                      {month.received > 0 && month.spent > 0 ? " · " : null}
                      {month.spent > 0 ? (
                        <span className="font-semibold text-rose-700">
                          {formatCurrency(month.spent)} out
                        </span>
                      ) : null}
                    </p>
                  </div>

                  <ol className="mt-4 space-y-4">
                    {month.entries.map((entry) => (
                      <li
                        key={entry.id}
                        className="rounded-2xl bg-white p-5 shadow-sm ring-1 ring-black/5"
                      >
                        <div className="flex flex-wrap items-start justify-between gap-4">
                          <div className="flex min-w-0 gap-4">
                            <span
                              className={cn(
                                "mt-0.5 inline-flex h-10 w-10 shrink-0 items-center justify-center rounded-full",
                                entry.kind === "received"
                                  ? "bg-emerald-50 text-emerald-700"
                                  : "bg-rose-50 text-rose-700",
                              )}
                            >
                              {entry.kind === "received" ? (
                                <ArrowDownLeft className="h-5 w-5" />
                              ) : (
                                <ArrowUpRight className="h-5 w-5" />
                              )}
                            </span>
                            <div className="min-w-0">
                              <p className="text-xs font-semibold uppercase tracking-wide text-zinc-500">
                                {formatDate(entry.entry_date)} ·{" "}
                                {FUND_CAUSE_LABELS[entry.cause]}
                              </p>
                              <h4 className="mt-1 font-bold text-zinc-900">
                                {entry.title}
                              </h4>
                              {entry.kind === "received" ? (
                                <p className="mt-0.5 text-xs text-zinc-500">
                                  From{" "}
                                  {entry.donor_label || "an anonymous donor"}
                                </p>
                              ) : null}
                              {entry.description ? (
                                <p className="mt-2 text-sm leading-6 text-zinc-600">
                                  {entry.description}
                                </p>
                              ) : null}
                              {entry.receipt_url ? (
                                <a
                                  href={entry.receipt_url}
                                  target="_blank"
                                  rel="noopener noreferrer"
                                  className="mt-3 inline-flex items-center gap-2 text-xs font-semibold text-brand-700 hover:text-brand-900"
                                >
                                  <span className="relative h-12 w-12 overflow-hidden rounded-lg ring-1 ring-black/10">
                                    <Image
                                      src={entry.receipt_url}
                                      alt="Receipt or bill"
                                      fill
                                      sizes="48px"
                                      className="object-cover"
                                    />
                                  </span>
                                  <span className="inline-flex items-center gap-1">
                                    <ReceiptText className="h-3.5 w-3.5" />
                                    View receipt
                                  </span>
                                </a>
                              ) : null}
                            </div>
                          </div>

                          <div className="text-right">
                            <p
                              className={cn(
                                "text-lg font-bold",
                                entry.kind === "received"
                                  ? "text-emerald-700"
                                  : "text-rose-700",
                              )}
                            >
                              {entry.kind === "received" ? "+" : "−"}
                              {formatCurrency(entry.amount)}
                            </p>
                            <p className="mt-0.5 text-xs text-zinc-500">
                              Balance {formatCurrency(entry.runningBalance)}
                            </p>
                          </div>
                        </div>
                      </li>
                    ))}
                  </ol>
                </section>
              ))}
            </div>
          </section>

          <section className="mt-12 rounded-3xl bg-brand-50 p-6 text-sm text-brand-900 ring-1 ring-brand-700/10 sm:p-8">
            <h2 className="text-lg font-bold">How to read this ledger</h2>
            <ul className="mt-3 space-y-2">
              <li>
                <strong>Money in</strong> is a donation we received. Donors are
                anonymous unless they have agreed to be named.
              </li>
              <li>
                <strong>Money out</strong> is an amount spent on a cause. A
                receipt or bill photo is linked when available.
              </li>
              <li>
                <strong>Balance</strong> is money received minus money spent. It
                is not a bank statement; it is the running total of entries
                published here.
              </li>
            </ul>
            <p className="mt-4 text-xs text-brand-800">
              Need to verify an entry or ask about a donation?{" "}
              <Link href="/#contact" className="font-semibold underline">
                Contact us
              </Link>
              .
            </p>
          </section>
        </>
      )}
    </div>
  );
}
