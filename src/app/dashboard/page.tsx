import Link from "next/link";
import { ArrowRight, Droplets, HeartHandshake, UserPlus } from "lucide-react";
import { getCurrentProfile, requireUser } from "@/lib/auth";
import type { BloodDonor, BloodRequest } from "@/lib/constants";
import { createClient } from "@/lib/supabase/server";
import { StatusBadge, UrgencyBadge } from "@/components/status-badge";
import { formatDate } from "@/lib/utils";

export const dynamic = "force-dynamic";

export default async function DashboardPage() {
  const user = await requireUser();
  const profile = await getCurrentProfile();
  const supabase = await createClient();

  const [{ data: donor }, { data: requests }] = await Promise.all([
    supabase
      .from("blood_donors")
      .select("*")
      .eq("user_id", user.id)
      .maybeSingle(),
    supabase
      .from("blood_requests")
      .select(
        "id, patient_name, blood_group, status, urgency, created_at, needed_by",
      )
      .eq("requester_id", user.id)
      .order("created_at", { ascending: false })
      .limit(5),
  ]);

  const donorRow = donor as BloodDonor | null;
  const recent = (requests ?? []) as Pick<
    BloodRequest,
    "id" | "patient_name" | "blood_group" | "status" | "urgency" | "created_at" | "needed_by"
  >[];
  const openCount = recent.filter(
    (request) => !["fulfilled", "rejected", "cancelled"].includes(request.status),
  ).length;

  return (
    <div className="space-y-8">
      <div>
        <p className="text-sm font-semibold uppercase tracking-widest text-brand-700">
          Welcome back
        </p>
        <h1 className="mt-1 text-3xl font-bold text-zinc-900">
          {profile?.full_name || profile?.email || "AHF member"}
        </h1>
        <p className="mt-2 text-sm text-zinc-600">
          Manage your donor profile, volunteer registration and blood requests.
        </p>
      </div>

      <div className="grid gap-4 md:grid-cols-3">
        <div className="rounded-3xl bg-white p-6 shadow-sm ring-1 ring-black/5">
          <Droplets className="h-6 w-6 text-brand-700" />
          <p className="mt-3 text-sm font-semibold text-zinc-500">Donor status</p>
          <p className="mt-1 text-lg font-bold text-zinc-900">
            {donorRow ? `${donorRow.blood_group} · ${donorRow.city}` : "Not registered"}
          </p>
          <p className="mt-1 text-xs text-zinc-500">
            {donorRow
              ? donorRow.is_available
                ? "Available to donate"
                : "Currently unavailable"
              : "Join the private donor registry"}
          </p>
          <Link
            href="/dashboard/donor"
            className="mt-4 inline-flex items-center gap-1 text-sm font-semibold text-brand-800"
          >
            {donorRow ? "Update profile" : "Register as a donor"}{" "}
            <ArrowRight className="h-4 w-4" />
          </Link>
        </div>

        <div className="rounded-3xl bg-white p-6 shadow-sm ring-1 ring-black/5">
          <HeartHandshake className="h-6 w-6 text-brand-700" />
          <p className="mt-3 text-sm font-semibold text-zinc-500">Blood requests</p>
          <p className="mt-1 text-lg font-bold text-zinc-900">{openCount} open</p>
          <p className="mt-1 text-xs text-zinc-500">
            {recent.length} total request{recent.length === 1 ? "" : "s"} submitted
          </p>
          <Link
            href="/dashboard/requests"
            className="mt-4 inline-flex items-center gap-1 text-sm font-semibold text-brand-800"
          >
            View requests <ArrowRight className="h-4 w-4" />
          </Link>
        </div>

        <div className="rounded-3xl bg-white p-6 shadow-sm ring-1 ring-black/5">
          <UserPlus className="h-6 w-6 text-brand-700" />
          <p className="mt-3 text-sm font-semibold text-zinc-500">Need help?</p>
          <p className="mt-1 text-lg font-bold text-zinc-900">Raise a ticket</p>
          <p className="mt-1 text-xs text-zinc-500">
            Our admins review every request and update the status.
          </p>
          <Link
            href="/dashboard/requests/new"
            className="mt-4 inline-flex items-center gap-1 text-sm font-semibold text-brand-800"
          >
            Request blood <ArrowRight className="h-4 w-4" />
          </Link>
        </div>
      </div>

      <section className="rounded-3xl bg-white p-6 shadow-sm ring-1 ring-black/5">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <h2 className="text-lg font-bold text-zinc-900">Recent requests</h2>
          <Link
            href="/dashboard/requests"
            className="text-sm font-semibold text-brand-800"
          >
            View all
          </Link>
        </div>

        {recent.length === 0 ? (
          <p className="mt-4 rounded-2xl bg-zinc-50 px-4 py-6 text-center text-sm text-zinc-500">
            You have not created any blood requests yet.
          </p>
        ) : (
          <ul className="mt-4 divide-y divide-zinc-100">
            {recent.map((request) => (
              <li key={request.id}>
                <Link
                  href={`/dashboard/requests/${request.id}`}
                  className="flex flex-wrap items-center justify-between gap-3 py-4 transition hover:opacity-80"
                >
                  <div>
                    <p className="font-semibold text-zinc-900">
                      {request.patient_name} · {request.blood_group}
                    </p>
                    <p className="text-xs text-zinc-500">
                      Created {formatDate(request.created_at)}
                      {request.needed_by
                        ? ` · needed by ${formatDate(request.needed_by)}`
                        : ""}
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
