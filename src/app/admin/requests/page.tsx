import Link from "next/link";
import { StatusBadge, UrgencyBadge } from "@/components/status-badge";
import { requireAdmin } from "@/lib/auth";
import {
  REQUEST_STATUSES,
  STATUS_LABELS,
  type BloodRequest,
  type RequestStatus,
} from "@/lib/constants";
import { createClient } from "@/lib/supabase/server";
import { formatDate } from "@/lib/utils";
import { cn } from "@/lib/utils";

export const dynamic = "force-dynamic";

export const metadata = { title: "Blood requests" };

export default async function AdminRequestsPage({
  searchParams,
}: {
  searchParams: Promise<{ status?: string }>;
}) {
  await requireAdmin();
  const params = await searchParams;
  const status = REQUEST_STATUSES.includes(params.status as RequestStatus)
    ? (params.status as RequestStatus)
    : null;

  const supabase = await createClient();
  let query = supabase
    .from("blood_requests")
    .select(
      "id, patient_name, blood_group, units_needed, city, hospital_name, status, urgency, created_at, needed_by",
    )
    .order("created_at", { ascending: false });

  if (status) query = query.eq("status", status);

  const { data } = await query;
  const requests = (data ?? []) as Pick<
    BloodRequest,
    | "id"
    | "patient_name"
    | "blood_group"
    | "units_needed"
    | "city"
    | "hospital_name"
    | "status"
    | "urgency"
    | "created_at"
    | "needed_by"
  >[];

  return (
    <div className="space-y-6">
      <div>
        <p className="text-sm font-semibold uppercase tracking-widest text-brand-400">
          Tickets
        </p>
        <h1 className="mt-1 text-3xl font-bold text-white">Blood requests</h1>
        <p className="mt-2 text-sm text-zinc-400">
          Review incoming requests, find matching donors and update the status.
        </p>
      </div>

      <div className="flex flex-wrap gap-2">
        <Link
          href="/admin/requests"
          className={cn(
            "rounded-full px-3 py-1.5 text-xs font-semibold",
            !status
              ? "bg-brand-500 text-brand-950"
              : "border border-white/15 text-zinc-300 hover:bg-white/5",
          )}
        >
          All
        </Link>
        {REQUEST_STATUSES.map((value) => (
          <Link
            key={value}
            href={`/admin/requests?status=${value}`}
            className={cn(
              "rounded-full px-3 py-1.5 text-xs font-semibold",
              status === value
                ? "bg-brand-500 text-brand-950"
                : "border border-white/15 text-zinc-300 hover:bg-white/5",
            )}
          >
            {STATUS_LABELS[value]}
          </Link>
        ))}
      </div>

      <div className="overflow-hidden rounded-3xl border border-white/10 bg-zinc-900">
        {requests.length === 0 ? (
          <p className="px-6 py-10 text-center text-sm text-zinc-400">
            No requests match this filter.
          </p>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full min-w-[760px] text-left text-sm">
              <thead className="bg-white/5 text-xs uppercase tracking-wide text-zinc-400">
                <tr>
                  <th className="px-4 py-3 font-semibold">Patient</th>
                  <th className="px-4 py-3 font-semibold">Blood</th>
                  <th className="px-4 py-3 font-semibold">Hospital / city</th>
                  <th className="px-4 py-3 font-semibold">Needed by</th>
                  <th className="px-4 py-3 font-semibold">Urgency</th>
                  <th className="px-4 py-3 font-semibold">Status</th>
                  <th className="px-4 py-3 font-semibold">Created</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-white/10">
                {requests.map((request) => (
                  <tr key={request.id} className="hover:bg-white/5">
                    <td className="px-4 py-3">
                      <Link
                        href={`/admin/requests/${request.id}`}
                        className="font-semibold text-white hover:text-brand-300"
                      >
                        {request.patient_name}
                      </Link>
                      <p className="text-xs text-zinc-500">
                        {request.units_needed} unit
                        {request.units_needed === 1 ? "" : "s"}
                      </p>
                    </td>
                    <td className="px-4 py-3 font-bold text-brand-300">
                      {request.blood_group}
                    </td>
                    <td className="px-4 py-3 text-zinc-300">
                      {request.hospital_name}
                      <p className="text-xs text-zinc-500">{request.city}</p>
                    </td>
                    <td className="px-4 py-3 text-zinc-300">
                      {formatDate(request.needed_by)}
                    </td>
                    <td className="px-4 py-3">
                      <UrgencyBadge urgency={request.urgency} />
                    </td>
                    <td className="px-4 py-3">
                      <StatusBadge status={request.status} />
                    </td>
                    <td className="px-4 py-3 text-zinc-400">
                      {formatDate(request.created_at)}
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
