import Link from "next/link";
import { ArrowRight, Droplets } from "lucide-react";
import { requireUser } from "@/lib/auth";
import type { BloodRequest } from "@/lib/constants";
import { createClient } from "@/lib/supabase/server";
import { StatusBadge, UrgencyBadge } from "@/components/status-badge";
import { formatDate } from "@/lib/utils";

export const dynamic = "force-dynamic";

export const metadata = { title: "My blood requests" };

export default async function RequestsPage() {
  const user = await requireUser();
  const supabase = await createClient();
  const { data } = await supabase
    .from("blood_requests")
    .select(
      "id, patient_name, blood_group, units_needed, hospital_name, city, status, urgency, created_at, needed_by",
    )
    .eq("requester_id", user.id)
    .order("created_at", { ascending: false });

  const requests = (data ?? []) as Pick<
    BloodRequest,
    | "id"
    | "patient_name"
    | "blood_group"
    | "units_needed"
    | "hospital_name"
    | "city"
    | "status"
    | "urgency"
    | "created_at"
    | "needed_by"
  >[];

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-end justify-between gap-3">
        <div>
          <p className="text-sm font-semibold uppercase tracking-widest text-brand-700">
            Tickets
          </p>
          <h1 className="mt-1 text-3xl font-bold text-zinc-900">My blood requests</h1>
          <p className="mt-2 text-sm text-zinc-600">
            Only you and AHF admins can see these requests.
          </p>
        </div>
        <Link
          href="/dashboard/requests/new"
          className="inline-flex items-center gap-2 rounded-full bg-brand-700 px-5 py-2.5 text-sm font-semibold text-white hover:bg-brand-800"
        >
          New request <ArrowRight className="h-4 w-4" />
        </Link>
      </div>

      {requests.length === 0 ? (
        <div className="rounded-3xl bg-white p-10 text-center shadow-sm ring-1 ring-black/5">
          <Droplets className="mx-auto h-10 w-10 text-brand-700" />
          <h2 className="mt-3 text-lg font-bold text-zinc-900">No requests yet</h2>
          <p className="mx-auto mt-2 max-w-md text-sm text-zinc-600">
            When you need blood, create a request and our admins will coordinate
            with the donor registry.
          </p>
          <Link
            href="/dashboard/requests/new"
            className="mt-5 inline-flex rounded-full bg-brand-700 px-5 py-2.5 text-sm font-semibold text-white hover:bg-brand-800"
          >
            Create a request
          </Link>
        </div>
      ) : (
        <div className="space-y-3">
          {requests.map((request) => (
            <Link
              key={request.id}
              href={`/dashboard/requests/${request.id}`}
              className="block rounded-3xl bg-white p-5 shadow-sm ring-1 ring-black/5 transition hover:ring-brand-300"
            >
              <div className="flex flex-wrap items-start justify-between gap-3">
                <div>
                  <p className="text-lg font-bold text-zinc-900">
                    {request.patient_name} · {request.blood_group}
                  </p>
                  <p className="mt-1 text-sm text-zinc-600">
                    {request.hospital_name}, {request.city} ·{" "}
                    {request.units_needed} unit
                    {request.units_needed === 1 ? "" : "s"}
                  </p>
                  <p className="mt-1 text-xs text-zinc-500">
                    Created {formatDate(request.created_at)}
                    {request.needed_by
                      ? ` · needed by ${formatDate(request.needed_by)}`
                      : ""}
                  </p>
                </div>
                <div className="flex flex-wrap items-center gap-2">
                  <UrgencyBadge urgency={request.urgency} />
                  <StatusBadge status={request.status} />
                </div>
              </div>
            </Link>
          ))}
        </div>
      )}
    </div>
  );
}
