import Link from "next/link";
import { notFound } from "next/navigation";
import {
  ArrowLeft,
  Calendar,
  MapPin,
  Phone,
  ShieldCheck,
  User,
} from "lucide-react";
import { DeleteRequestButton } from "@/components/admin/delete-request-button";
import { RequestStatusForm } from "@/components/admin/request-status-form";
import { StatusBadge, UrgencyBadge } from "@/components/status-badge";
import { requireAdmin } from "@/lib/auth";
import {
  STATUS_LABELS,
  type BloodDonor,
  type BloodRequest,
  type BloodRequestEvent,
  type Profile,
} from "@/lib/constants";
import { createClient } from "@/lib/supabase/server";
import { formatDate, formatDateTime } from "@/lib/utils";

export const dynamic = "force-dynamic";

export default async function AdminRequestDetailPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  await requireAdmin();
  const supabase = await createClient();

  const { data: requestData } = await supabase
    .from("blood_requests")
    .select("*")
    .eq("id", id)
    .maybeSingle();

  if (!requestData) notFound();

  const request = requestData as BloodRequest;

  const [{ data: requesterData }, { data: eventsData }, { data: donorsData }] =
    await Promise.all([
      supabase
        .from("profiles")
        .select("id, email, full_name, phone, avatar_url, role")
        .eq("id", request.requester_id)
        .maybeSingle(),
      supabase
        .from("blood_request_events")
        .select("id, from_status, to_status, note, created_at")
        .eq("request_id", id)
        .order("created_at", { ascending: true }),
      supabase
        .from("blood_donors")
        .select("*")
        .eq("blood_group", request.blood_group)
        .eq("is_available", true)
        .order("admin_verified", { ascending: false })
        .order("city", { ascending: true })
        .limit(25),
    ]);

  const requester = requesterData as Profile | null;
  const events = (eventsData ?? []) as Pick<
    BloodRequestEvent,
    "id" | "from_status" | "to_status" | "note" | "created_at"
  >[];
  const donors = (donorsData ?? []) as BloodDonor[];

  return (
    <div className="space-y-6">
      <Link
        href="/admin/requests"
        className="inline-flex items-center gap-2 text-sm font-semibold text-brand-300 hover:text-brand-200"
      >
        <ArrowLeft className="h-4 w-4" /> All requests
      </Link>

      <div className="grid gap-6 lg:grid-cols-[1.6fr_1fr]">
        <div className="space-y-6">
          <section className="rounded-3xl border border-white/10 bg-zinc-900 p-6">
            <div className="flex flex-wrap items-start justify-between gap-3">
              <div>
                <p className="text-xs font-semibold uppercase tracking-widest text-zinc-500">
                  Blood request
                </p>
                <h1 className="mt-1 text-2xl font-bold text-white">
                  {request.patient_name} · {request.blood_group}
                </h1>
                <p className="mt-1 text-sm text-zinc-400">
                  Ticket {request.id.slice(0, 8).toUpperCase()} · created{" "}
                  {formatDateTime(request.created_at)}
                </p>
              </div>
              <div className="flex flex-wrap gap-2">
                <UrgencyBadge urgency={request.urgency} />
                <StatusBadge status={request.status} />
              </div>
            </div>

            <dl className="mt-6 grid gap-4 sm:grid-cols-2">
              <div className="flex items-start gap-2">
                <User className="mt-0.5 h-4 w-4 text-brand-400" />
                <div>
                  <dt className="text-xs font-semibold uppercase tracking-wide text-zinc-500">
                    Patient
                  </dt>
                  <dd className="text-sm text-zinc-200">
                    {request.patient_name}
                    {request.patient_age ? `, ${request.patient_age} years` : ""}
                  </dd>
                </div>
              </div>
              <div className="flex items-start gap-2">
                <MapPin className="mt-0.5 h-4 w-4 text-brand-400" />
                <div>
                  <dt className="text-xs font-semibold uppercase tracking-wide text-zinc-500">
                    Hospital
                  </dt>
                  <dd className="text-sm text-zinc-200">
                    {request.hospital_name}, {request.city}
                  </dd>
                </div>
              </div>
              <div className="flex items-start gap-2">
                <Phone className="mt-0.5 h-4 w-4 text-brand-400" />
                <div>
                  <dt className="text-xs font-semibold uppercase tracking-wide text-zinc-500">
                    Contact
                  </dt>
                  <dd className="text-sm text-zinc-200">
                    {request.contact_phone}
                  </dd>
                </div>
              </div>
              <div className="flex items-start gap-2">
                <Calendar className="mt-0.5 h-4 w-4 text-brand-400" />
                <div>
                  <dt className="text-xs font-semibold uppercase tracking-wide text-zinc-500">
                    Needed by
                  </dt>
                  <dd className="text-sm text-zinc-200">
                    {formatDate(request.needed_by)} · {request.units_needed} unit
                    {request.units_needed === 1 ? "" : "s"}
                  </dd>
                </div>
              </div>
            </dl>

            {request.notes ? (
              <div className="mt-6 rounded-2xl bg-white/5 p-4">
                <p className="text-xs font-semibold uppercase tracking-wide text-zinc-500">
                  Requester notes
                </p>
                <p className="mt-1 whitespace-pre-wrap text-sm text-zinc-200">
                  {request.notes}
                </p>
              </div>
            ) : null}
          </section>

          <section className="rounded-3xl border border-white/10 bg-zinc-900 p-6">
            <h2 className="text-lg font-bold text-white">Update ticket</h2>
            <p className="mt-1 text-sm text-zinc-400">
              Status changes are recorded in the timeline and shown to the
              requester.
            </p>
            <div className="mt-5">
              <RequestStatusForm
                requestId={request.id}
                currentStatus={request.status}
                currentNote={request.admin_notes}
              />
            </div>
          </section>

          <section className="rounded-3xl border border-white/10 bg-zinc-900 p-6">
            <h2 className="text-lg font-bold text-white">History</h2>
            <ol className="mt-5 space-y-5">
              {events.length === 0 ? (
                <li className="text-sm text-zinc-400">No events recorded.</li>
              ) : (
                events.map((event) => (
                  <li key={event.id} className="flex gap-3">
                    <span className="mt-1.5 h-2.5 w-2.5 shrink-0 rounded-full bg-brand-500" />
                    <div>
                      <p className="text-sm font-semibold text-zinc-100">
                        {event.from_status
                          ? `${STATUS_LABELS[event.from_status]} → ${
                              STATUS_LABELS[event.to_status]
                            }`
                          : `Created as ${STATUS_LABELS[event.to_status]}`}
                      </p>
                      {event.note ? (
                        <p className="mt-1 whitespace-pre-wrap text-sm text-zinc-400">
                          {event.note}
                        </p>
                      ) : null}
                      <p className="mt-1 text-xs text-zinc-500">
                        {formatDateTime(event.created_at)}
                      </p>
                    </div>
                  </li>
                ))
              )}
            </ol>
          </section>
        </div>

        <div className="space-y-6">
          <section className="rounded-3xl border border-white/10 bg-zinc-900 p-6">
            <h2 className="flex items-center gap-2 text-lg font-bold text-white">
              <ShieldCheck className="h-5 w-5 text-brand-400" /> Requester
            </h2>
            <dl className="mt-4 space-y-3 text-sm">
              <div>
                <dt className="text-xs uppercase tracking-wide text-zinc-500">
                  Name
                </dt>
                <dd className="text-zinc-200">
                  {requester?.full_name ?? "Not provided"}
                </dd>
              </div>
              <div>
                <dt className="text-xs uppercase tracking-wide text-zinc-500">
                  Email
                </dt>
                <dd className="break-all text-zinc-200">
                  {requester?.email ?? "Not provided"}
                </dd>
              </div>
              <div>
                <dt className="text-xs uppercase tracking-wide text-zinc-500">
                  Profile phone
                </dt>
                <dd className="text-zinc-200">
                  {requester?.phone ?? "Not provided"}
                </dd>
              </div>
            </dl>
          </section>

          <section className="rounded-3xl border border-white/10 bg-zinc-900 p-6">
            <h2 className="text-lg font-bold text-white">
              Matching donors ({request.blood_group})
            </h2>
            <p className="mt-1 text-xs text-zinc-500">
              Admin-only. Available donors with the same blood group. Contact
              them privately, then update the ticket.
            </p>

            {donors.length === 0 ? (
              <p className="mt-4 rounded-2xl bg-white/5 px-4 py-6 text-center text-sm text-zinc-400">
                No available donors match this blood group yet.
              </p>
            ) : (
              <ul className="mt-4 divide-y divide-white/10">
                {donors.map((donor) => (
                  <li key={donor.id} className="py-3">
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <p className="font-semibold text-zinc-100">
                        {donor.full_name}
                      </p>
                      <span className="text-xs text-zinc-400">
                        {donor.admin_verified ? (
                          <span className="rounded-full bg-emerald-500/15 px-2 py-0.5 font-semibold text-emerald-300">
                            Verified
                          </span>
                        ) : (
                          <span className="rounded-full bg-white/5 px-2 py-0.5">
                            Unverified
                          </span>
                        )}
                      </span>
                    </div>
                    <p className="mt-1 text-sm text-zinc-300">
                      {donor.city}
                      {donor.city.toLowerCase() === request.city.toLowerCase()
                        ? " · same city"
                        : ""}
                    </p>
                    <a
                      href={`tel:${donor.phone}`}
                      className="mt-1 inline-block text-sm font-semibold text-brand-300 hover:text-brand-200"
                    >
                      {donor.phone}
                    </a>
                  </li>
                ))}
              </ul>
            )}

            <Link
              href="/admin/donors"
              className="mt-4 inline-block text-sm font-semibold text-brand-300 hover:text-brand-200"
            >
              Open donor registry
            </Link>
          </section>

          <section className="rounded-3xl border border-rose-500/20 bg-rose-500/5 p-6">
            <h2 className="text-sm font-bold text-rose-200">Danger zone</h2>
            <p className="mt-1 text-xs text-rose-200/80">
              Deleting a request also removes its status history. This cannot be
              undone.
            </p>
            <div className="mt-4">
              <DeleteRequestButton requestId={request.id} />
            </div>
          </section>
        </div>
      </div>
    </div>
  );
}
