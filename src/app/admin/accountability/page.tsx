import Link from "next/link";
import {
  ArrowDownLeft,
  ArrowUpRight,
  Pencil,
  Plus,
  Scale,
} from "lucide-react";
import {
  DeleteFundTransactionButton,
  PublishFundTransactionButton,
} from "@/components/admin/fund-transaction-actions";
import { requireAdmin } from "@/lib/auth";
import { FUND_CAUSE_LABELS, type FundTransaction } from "@/lib/constants";
import { createClient } from "@/lib/supabase/server";
import { cn, formatCurrency, formatDate } from "@/lib/utils";

export const dynamic = "force-dynamic";

export const metadata = { title: "Accountability" };

export default async function AdminAccountabilityPage() {
  await requireAdmin();
  const supabase = await createClient();
  const { data, error } = await supabase
    .from("fund_transactions")
    .select("*")
    .order("entry_date", { ascending: false })
    .order("created_at", { ascending: false });

  const entries = (data ?? []) as FundTransaction[];
  const totalReceived = entries
    .filter((entry) => entry.kind === "received")
    .reduce((sum, entry) => sum + Number(entry.amount), 0);
  const totalSpent = entries
    .filter((entry) => entry.kind === "spent")
    .reduce((sum, entry) => sum + Number(entry.amount), 0);
  const balance = totalReceived - totalSpent;
  const published = entries.filter((entry) => entry.is_published).length;

  const summary = [
    {
      label: "Money in",
      value: formatCurrency(totalReceived),
      icon: ArrowDownLeft,
      className: "text-emerald-300",
    },
    {
      label: "Money out",
      value: formatCurrency(totalSpent),
      icon: ArrowUpRight,
      className: "text-rose-300",
    },
    {
      label: "Balance",
      value: formatCurrency(balance),
      icon: Scale,
      className: "text-brand-300",
    },
  ];

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-end justify-between gap-3">
        <div>
          <p className="text-sm font-semibold uppercase tracking-widest text-brand-400">
            Public trust
          </p>
          <h1 className="mt-1 text-3xl font-bold text-white">Accountability</h1>
          <p className="mt-2 max-w-2xl text-sm text-zinc-400">
            Record every donation received and every rupee spent. Only published
            entries appear on the public timeline at{" "}
            <Link
              href="/accountability"
              target="_blank"
              className="text-brand-300 hover:text-brand-200"
            >
              /accountability
            </Link>
            .
          </p>
        </div>
        <Link
          href="/admin/accountability/new"
          className="inline-flex items-center gap-2 rounded-full bg-brand-500 px-5 py-2.5 text-sm font-semibold text-brand-950 hover:bg-brand-400"
        >
          <Plus className="h-4 w-4" /> Add entry
        </Link>
      </div>

      {error ? (
        <p className="rounded-2xl border border-amber-500/30 bg-amber-500/10 px-4 py-3 text-sm text-amber-200">
          Could not load ledger entries. Apply{" "}
          <code className="font-mono text-xs">
            supabase/migrations/0003_fund_ledger.sql
          </code>{" "}
          to your Supabase project, then refresh this page.
        </p>
      ) : null}

      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        {summary.map((card) => (
          <div
            key={card.label}
            className="rounded-3xl border border-white/10 bg-zinc-900 p-5"
          >
            <div className="flex items-center justify-between">
              <p className="text-xs font-semibold uppercase tracking-widest text-zinc-400">
                {card.label}
              </p>
              <card.icon className={cn("h-5 w-5", card.className)} />
            </div>
            <p className={cn("mt-3 text-2xl font-bold", card.className)}>
              {card.value}
            </p>
          </div>
        ))}
        <div className="rounded-3xl border border-white/10 bg-zinc-900 p-5">
          <p className="text-xs font-semibold uppercase tracking-widest text-zinc-400">
            Entries
          </p>
          <p className="mt-3 text-2xl font-bold text-white">
            {entries.length}
          </p>
          <p className="mt-1 text-xs text-zinc-500">
            {published} published · {entries.length - published} draft
          </p>
        </div>
      </div>

      <div className="overflow-hidden rounded-3xl border border-white/10 bg-zinc-900">
        {entries.length === 0 ? (
          <div className="px-6 py-12 text-center">
            <p className="text-sm text-zinc-400">
              No ledger entries yet. Add the first donation or expense to start
              the public timeline.
            </p>
            <Link
              href="/admin/accountability/new"
              className="mt-4 inline-flex rounded-full bg-brand-500 px-5 py-2.5 text-sm font-semibold text-brand-950 hover:bg-brand-400"
            >
              Add the first entry
            </Link>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full min-w-[980px] text-left text-sm">
              <thead className="bg-white/5 text-xs uppercase tracking-wide text-zinc-400">
                <tr>
                  <th className="px-4 py-3 font-semibold">Date</th>
                  <th className="px-4 py-3 font-semibold">Entry</th>
                  <th className="px-4 py-3 font-semibold">Type</th>
                  <th className="px-4 py-3 font-semibold">Cause</th>
                  <th className="px-4 py-3 font-semibold">Amount</th>
                  <th className="px-4 py-3 font-semibold">Status</th>
                  <th className="px-4 py-3 text-right font-semibold">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-white/10">
                {entries.map((entry) => (
                  <tr key={entry.id} className="hover:bg-white/5">
                    <td className="whitespace-nowrap px-4 py-3 text-zinc-300">
                      {formatDate(entry.entry_date)}
                    </td>
                    <td className="px-4 py-3">
                      <Link
                        href={`/admin/accountability/${entry.id}`}
                        className="font-semibold text-white hover:text-brand-300"
                      >
                        {entry.title}
                      </Link>
                      <p className="text-xs text-zinc-500">
                        {entry.kind === "received"
                          ? entry.donor_label || "Anonymous donor"
                          : "Expense"}
                      </p>
                    </td>
                    <td className="px-4 py-3">
                      <span
                        className={cn(
                          "inline-flex items-center gap-1 rounded-full px-2 py-0.5 text-xs font-semibold",
                          entry.kind === "received"
                            ? "bg-emerald-500/15 text-emerald-300"
                            : "bg-rose-500/15 text-rose-300",
                        )}
                      >
                        {entry.kind === "received" ? (
                          <ArrowDownLeft className="h-3 w-3" />
                        ) : (
                          <ArrowUpRight className="h-3 w-3" />
                        )}
                        {entry.kind === "received" ? "In" : "Out"}
                      </span>
                    </td>
                    <td className="px-4 py-3 text-zinc-300">
                      {FUND_CAUSE_LABELS[entry.cause]}
                    </td>
                    <td className="whitespace-nowrap px-4 py-3 font-semibold text-white">
                      {formatCurrency(Number(entry.amount))}
                    </td>
                    <td className="px-4 py-3">
                      <span
                        className={cn(
                          "rounded-full px-2 py-0.5 text-xs font-semibold",
                          entry.is_published
                            ? "bg-emerald-500/15 text-emerald-300"
                            : "bg-white/5 text-zinc-400",
                        )}
                      >
                        {entry.is_published ? "Published" : "Draft"}
                      </span>
                    </td>
                    <td className="px-4 py-3">
                      <div className="flex items-center justify-end gap-2">
                        <PublishFundTransactionButton
                          entryId={entry.id}
                          published={entry.is_published}
                        />
                        <Link
                          href={`/admin/accountability/${entry.id}`}
                          className="inline-flex items-center gap-1 rounded-full border border-white/15 px-3 py-1.5 text-xs font-semibold text-zinc-200 hover:bg-white/5"
                        >
                          <Pencil className="h-3.5 w-3.5" /> Edit
                        </Link>
                        <DeleteFundTransactionButton
                          entryId={entry.id}
                          title={entry.title}
                        />
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
}
