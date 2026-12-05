import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowLeft, Calendar, MapPin, Phone, User } from "lucide-react";
import { CancelRequestButton } from "@/components/cancel-request-button";
import { StatusBadge, UrgencyBadge } from "@/components/status-badge";
import { requireUser } from "@/lib/auth";
import type { BloodRequest, BloodRequestEvent } from "@/lib/constants";
import { createClient } from "@/lib/supabase/server";
import { formatDate, formatDateTime } from "@/lib/utils";

export const dynamic = "force-dynamic";

export default async function RequestDetailPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  await requireUser();
  const supabase = await createClient();

  const { data: requestData } = await supabase
    .from("blood_requests")
    .select(
      "id, patient_name, patient_age, blood_group, units_needed, hospital_name, city, contact_phone, needed_by, urgency, notes, status, resolved_at, created_at",
    )
    .eq("id", id)
    .maybeSingle();

  if (!requestData) notFound();

  const request = requestData as BloodRequest;

  const { data: eventsData } = await supabase
    .from("blood_request_events")
    .select("id, from_status, to_status, created_at")
    .eq("request_id", id)
    .order("created_at", { ascending: true });

  const events = (eventsData ?? []) as Pick<
    BloodRequestEvent,
    "id" | "from_status" | "to_status" | "created_at"
  >[];

  return (
    <div className="mx-auto max-w-3xl space-y-6">
      <Link
        href="/dashboard/requests"
        className="inline-flex items-center gap-2 text-sm font-semibold text-brand-800"
      >
        <ArrowLeft className="h-4 w-4" /> All requests
      </Link>

      <div className="rounded-3xl bg-white p-6 shadow-sm ring-1 ring-black/5 sm:p-8">
        <div className="flex flex-wrap items-start justify-between gap-3">
          <div>
            <p className="text-xs font-semibold uppercase tracking-widest text-zinc-500">
              Blood request
            </p>
            <h1 className="mt-1 text-2xl font-bold text-zinc-900">
              {request.patient_name} · {request.blood_group}
            </h1>
          </div>
          <div className="flex flex-wrap gap-2">
            <UrgencyBadge urgency={request.urgency} />
            <StatusBadge status={request.status} />
          </div>
        </div>

        <dl className="mt-6 grid gap-4 sm:grid-cols-2">
          <div className="flex items-start gap-2">
            <User className="mt-0.5 h-4 w-4 text-brand-700" />
            <div>
              <dt className="text-xs font-semibold uppercase tracking-wide text-zinc-500">
                Patient
              </dt>
              <dd className="text-sm text-zinc-800">
                {request.patient_name}
                {request.patient_age ? `, ${request.patient_age} years` : ""}
              </dd>
            </div>
          </div>
          <div className="flex items-start gap-2">
            <MapPin className="mt-0.5 h-4 w-4 text-brand-700" />
            <div>
              <dt className="text-xs font-semibold uppercase tracking-wide text-zinc-500">
                Hospital
              </dt>
              <dd className="text-sm text-zinc-800">
                {request.hospital_name}, {request.city}
              </dd>
            </div>
          </div>
          <div className="flex items-start gap-2">
            <Phone className="mt-0.5 h-4 w-4 text-brand-700" />
            <div>
              <dt className="text-xs font-semibold uppercase tracking-wide text-zinc-500">
                Contact
              </dt>
              <dd className="text-sm text-zinc-800">{request.contact_phone}</dd>
            </div>
          </div>
          <div className="flex items-start gap-2">
            <Calendar className="mt-0.5 h-4 w-4 text-brand-700" />
            <div>
              <dt className="text-xs font-semibold uppercase tracking-wide text-zinc-500">
                Needed by
              </dt>
              <dd className="text-sm text-zinc-800">
                {formatDate(request.needed_by)}
              </dd>
            </div>
          </div>
        </dl>

        <div className="mt-6 rounded-2xl bg-zinc-50 p-4">
          <p className="text-xs font-semibold uppercase tracking-wide text-zinc-500">
            Units needed
          </p>
          <p className="text-sm text-zinc-800">{request.units_needed}</p>
          {request.notes ? (
            <>
              <p className="mt-3 text-xs font-semibold uppercase tracking-wide text-zinc-500">
                Your notes
              </p>
              <p className="whitespace-pre-wrap text-sm text-zinc-800">
                {request.notes}
              </p>
            </>
          ) : null}
        </div>

        <p className="mt-4 text-xs text-zinc-500">
          Created {formatDateTime(request.created_at)}
        </p>

        {request.status === "pending" ? (
          <div className="mt-6">
            <CancelRequestButton requestId={request.id} />
          </div>
        ) : null}
      </div>

      <section className="rounded-3xl bg-white p-6 shadow-sm ring-1 ring-black/5 sm:p-8">
        <h2 className="text-lg font-bold text-zinc-900">Status timeline</h2>
        <p className="mt-1 text-sm text-zinc-600">
          Every change is recorded by the admin team.
        </p>

        <ol className="mt-6 space-y-5">
          {events.map((event) => (
            <li key={event.id} className="flex gap-3">
              <span className="mt-1.5 h-2.5 w-2.5 shrink-0 rounded-full bg-brand-600" />
              <div>
                <p className="text-sm font-semibold text-zinc-900">
                  {event.from_status
                    ? `${event.from_status.replace("_", " ")} → ${event.to_status.replace("_", " ")}`
                    : `Created as ${event.to_status.replace("_", " ")}`}
                </p>
                <p className="text-xs text-zinc-500">
                  {formatDateTime(event.created_at)}
                </p>
              </div>
            </li>
          ))}
        </ol>
      </section>
    </div>
  );
}
