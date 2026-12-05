import { VolunteerActions } from "@/components/admin/volunteer-actions";
import { requireAdmin } from "@/lib/auth";
import type { Volunteer } from "@/lib/constants";
import { createClient } from "@/lib/supabase/server";
import { formatDate, formatDateTime } from "@/lib/utils";

export const dynamic = "force-dynamic";

export const metadata = { title: "Volunteers" };

export default async function AdminVolunteersPage() {
  await requireAdmin();
  const supabase = await createClient();
  const { data } = await supabase
    .from("volunteers")
    .select("*")
    .order("created_at", { ascending: false })
    .limit(500);

  const volunteers = (data ?? []) as Volunteer[];

  return (
    <div className="space-y-6">
      <div>
        <p className="text-sm font-semibold uppercase tracking-widest text-brand-400">
          Admin only
        </p>
        <h1 className="mt-1 text-3xl font-bold text-white">Volunteers</h1>
        <p className="mt-2 text-sm text-zinc-400">
          People who registered through the site. Contact details stay private to
          admins.
        </p>
      </div>

      <section className="rounded-3xl border border-white/10 bg-zinc-900 p-6">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <h2 className="text-lg font-bold text-white">
            Registrations ({volunteers.length})
          </h2>
        </div>

        {volunteers.length === 0 ? (
          <p className="mt-4 rounded-2xl bg-white/5 px-4 py-8 text-center text-sm text-zinc-400">
            No volunteer registrations yet.
          </p>
        ) : (
          <ul className="mt-4 divide-y divide-white/10">
            {volunteers.map((volunteer) => (
              <li key={volunteer.id} className="py-4">
                <div className="flex flex-wrap items-start justify-between gap-3">
                  <div>
                    <p className="font-semibold text-white">
                      {volunteer.full_name}
                      <span className="ml-2 rounded-full bg-white/5 px-2 py-0.5 text-xs font-medium text-zinc-400">
                        {volunteer.status}
                      </span>
                    </p>
                    <p className="mt-1 text-sm text-zinc-300">
                      {volunteer.city} · Age {volunteer.age ?? "—"} ·{" "}
                      <a
                        href={`tel:${volunteer.phone}`}
                        className="font-semibold text-brand-300 hover:text-brand-200"
                      >
                        {volunteer.phone}
                      </a>
                    </p>
                    <p className="mt-1 text-xs text-zinc-500">
                      Registered {formatDate(volunteer.created_at)} · consent{" "}
                      {formatDateTime(volunteer.consent_at)}
                    </p>
                  </div>
                  <VolunteerActions volunteerId={volunteer.id} />
                </div>

                {volunteer.area_of_interest ||
                volunteer.availability ||
                volunteer.message ? (
                  <dl className="mt-3 grid gap-3 rounded-2xl bg-white/5 p-4 text-sm sm:grid-cols-3">
                    <div>
                      <dt className="text-xs uppercase tracking-wide text-zinc-500">
                        Interests
                      </dt>
                      <dd className="text-zinc-300">
                        {volunteer.area_of_interest ?? "—"}
                      </dd>
                    </div>
                    <div>
                      <dt className="text-xs uppercase tracking-wide text-zinc-500">
                        Availability
                      </dt>
                      <dd className="text-zinc-300">
                        {volunteer.availability ?? "—"}
                      </dd>
                    </div>
                    <div>
                      <dt className="text-xs uppercase tracking-wide text-zinc-500">
                        Message
                      </dt>
                      <dd className="whitespace-pre-wrap text-zinc-300">
                        {volunteer.message ?? "—"}
                      </dd>
                    </div>
                  </dl>
                ) : null}
              </li>
            ))}
          </ul>
        )}
      </section>
    </div>
  );
}
