import Link from "next/link";
import {
  ArrowDownLeft,
  ArrowRight,
  ArrowUpRight,
  Droplets,
  UserPlus,
  Users,
} from "lucide-react";
import { StatusBadge, UrgencyBadge } from "@/components/status-badge";
import { requireAdmin } from "@/lib/auth";
import type { BloodRequest } from "@/lib/constants";
import { isResendConfigured } from "@/lib/env";
import { createClient } from "@/lib/supabase/server";
import { formatCurrency, formatDate } from "@/lib/utils";

export const dynamic = "force-dynamic";

export const metadata = { title: "Admin overview" };

export default async function AdminOverviewPage() {
  await requireAdmin();
  const supabase = await createClient();

  const [
    { count: openRequests },
    { count: donorCount },
    { count: volunteerCount },
    { data: ledgerEntries, error: ledgerError },
    { data: recentData },
  ] = await Promise.all([
    supabase
      .from("blood_requests")
      .select("*", { count: "exact", head: true })
      .in("status", ["pending", "in_review", "matched"]),
    supabase.from("blood_donors").select("*", { count: "exact", head: true }),
    supabase.from("volunteers").select("*", { count: "exact", head: true }),
    supabase.from("fund_transactions").select("kind, amount"),
    supabase
      .from("blood_requests")
      .select(
        "id, patient_name, blood_group, city, status, urgency, created_at",
      )
      .order("created_at", { ascending: false })
      .limit(6),
  ]);

  const moneyIn = (ledgerEntries ?? [])
    .filter((entry) => entry.kind === "received")
    .reduce((total, entry) => total + Number(entry.amount), 0);
  const moneyOut = (ledgerEntries ?? [])
    .filter((entry) => entry.kind === "spent")
    .reduce((total, entry) => total + Number(entry.amount), 0);

  const recent = (recentData ?? []) as Pick<
    BloodRequest,
    "id" | "patient_name" | "blood_group" | "city" | "status" | "urgency" | "created_at"
  >[];

  const cards = [
    {
      label: "Open blood requests",
      value: openRequests ?? 0,
      href: "/admin/requests",
      icon: Droplets,
    },
    {
      label: "Registered donors",
      value: donorCount ?? 0,
      href: "/admin/donors",
      icon: Users,
    },
    {
      label: "Volunteers",
      value: volunteerCount ?? 0,
      href: "/admin/volunteers",
      icon: UserPlus,
    },
  ];

  return (
    <div className="space-y-8">
      <div>
        <p className="text-sm font-semibold uppercase tracking-widest text-brand-400">
          Admin
        </p>
        <h1 className="mt-1 text-3xl font-bold text-white">Operations overview</h1>
        <p className="mt-2 text-sm text-zinc-400">
          Tickets, donor registry and volunteer management in one place.
        </p>
      </div>

      {!isResendConfigured() ? (
        <p className="rounded-2xl border border-amber-500/30 bg-amber-500/10 px-4 py-3 text-sm text-amber-200">
          Email notifications are off. Add{" "}
          <code className="font-mono text-xs">RESEND_API_KEY</code> and{" "}
          <code className="font-mono text-xs">RESEND_FROM_EMAIL</code> to enable
          requester confirmations and admin alerts.
        </p>
      ) : null}

      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        {cards.map((card) => (
          <Link
            key={card.label}
            href={card.href}
            className="rounded-3xl border border-white/10 bg-zinc-900 p-6 transition hover:border-brand-500/40 hover:bg-zinc-800"
          >
            <card.icon className="h-6 w-6 text-brand-400" />
            <p className="mt-4 text-3xl font-bold text-white">{card.value}</p>
            <p className="mt-1 text-sm text-zinc-400">{card.label}</p>
          </Link>
        ))}
        <Link
          href="/admin/accountability"
          className="rounded-3xl border border-white/10 bg-zinc-900 p-5 transition hover:border-brand-500/40 hover:bg-zinc-800"
        >
          <p className="text-xs font-semibold uppercase tracking-widest text-zinc-400">
            Fund ledger
          </p>
          <div className="mt-4 grid grid-cols-2 gap-3">
            <div className="min-w-0">
              <div className="flex items-center gap-1.5 text-emerald-300">
                <ArrowDownLeft className="h-4 w-4 shrink-0" />
                <span className="text-xs font-semibold">Money in</span>
              </div>
              <p className="mt-1 truncate text-base font-bold text-emerald-300 sm:text-lg">
                {ledgerError ? "—" : formatCurrency(moneyIn)}
              </p>
            </div>
            <div className="min-w-0">
              <div className="flex items-center gap-1.5 text-rose-300">
                <ArrowUpRight className="h-4 w-4 shrink-0" />
                <span className="text-xs font-semibold">Money out</span>
              </div>
              <p className="mt-1 truncate text-base font-bold text-rose-300 sm:text-lg">
                {ledgerError ? "—" : formatCurrency(moneyOut)}
              </p>
            </div>
          </div>
        </Link>
      </div>

      <section className="rounded-3xl border border-white/10 bg-zinc-900 p-6">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <h2 className="text-lg font-bold text-white">Recent requests</h2>
          <Link
            href="/admin/requests"
            className="inline-flex items-center gap-1 text-sm font-semibold text-brand-300"
          >
            Manage all <ArrowRight className="h-4 w-4" />
          </Link>
        </div>

        {recent.length === 0 ? (
          <p className="mt-4 rounded-2xl bg-white/5 px-4 py-6 text-center text-sm text-zinc-400">
            No blood requests yet.
          </p>
        ) : (
          <ul className="mt-4 divide-y divide-white/10">
            {recent.map((request) => (
              <li key={request.id}>
                <Link
                  href={`/admin/requests/${request.id}`}
                  className="flex flex-wrap items-center justify-between gap-3 py-4 transition hover:opacity-80"
                >
                  <div>
                    <p className="font-semibold text-white">
                      {request.patient_name} · {request.blood_group}
                    </p>
                    <p className="text-xs text-zinc-400">
                      {request.city} · {formatDate(request.created_at)}
                    </p>
                  </div>
                  <div className="flex items-center gap-2">
                    <UrgencyBadge urgency={request.urgency} />
                    <StatusBadge status={request.status} />
                  </div>
                </Link>
              </li>
            ))}
          </ul>
        )}
      </section>
    </div>
  );
}
