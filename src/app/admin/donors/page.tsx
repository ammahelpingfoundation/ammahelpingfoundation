import Link from "next/link";
import { DonorActions } from "@/components/admin/donor-actions";
import { requireAdmin } from "@/lib/auth";
import { BLOOD_GROUPS, type BloodDonor, type BloodGroup } from "@/lib/constants";
import { createClient } from "@/lib/supabase/server";
import { formatDate, formatDateTime, cn } from "@/lib/utils";

export const dynamic = "force-dynamic";

export const metadata = { title: "Donor registry" };

export default async function AdminDonorsPage({
  searchParams,
}: {
  searchParams: Promise<{ group?: string; q?: string }>;
}) {
  await requireAdmin();
  const params = await searchParams;
  const group = BLOOD_GROUPS.includes(params.group as BloodGroup)
    ? (params.group as BloodGroup)
    : null;
  const search = (params.q ?? "").replace(/[^a-zA-Z0-9 ]/g, "").trim();

  const supabase = await createClient();
  let query = supabase.from("blood_donors").select("*");

  if (group) query = query.eq("blood_group", group);
  if (search) {
    query = query.or(
      `full_name.ilike.%${search}%,city.ilike.%${search}%,phone.ilike.%${search}%`,
    );
  }

  const { data } = await query
    .order("admin_verified", { ascending: true })
    .order("created_at", { ascending: false })
    .limit(500);

  const donors = (data ?? []) as BloodDonor[];
  const available = donors.filter((donor) => donor.is_available).length;
  const verified = donors.filter((donor) => donor.admin_verified).length;

  return (
    <div className="space-y-6">
      <div>
        <p className="text-sm font-semibold uppercase tracking-widest text-brand-400">
          Admin only
        </p>
        <h1 className="mt-1 text-3xl font-bold text-white">Donor registry</h1>
        <p className="mt-2 text-sm text-zinc-400">
          Private contact details for registered blood donors. Never expose this
          data to members or the public site.
        </p>
      </div>

      <div className="grid gap-3 sm:grid-cols-3">
        {[
          { label: "Donors shown", value: donors.length },
          { label: "Available now", value: available },
          { label: "Verified", value: verified },
        ].map((item) => (
          <div
            key={item.label}
            className="rounded-2xl border border-white/10 bg-zinc-900 px-5 py-4"
          >
            <p className="text-2xl font-bold text-white">{item.value}</p>
            <p className="text-xs uppercase tracking-wide text-zinc-500">
              {item.label}
            </p>
          </div>
        ))}
      </div>

      <form
        action="/admin/donors"
        className="flex flex-wrap items-end gap-3 rounded-2xl border border-white/10 bg-zinc-900 p-4"
      >
        <div className="min-w-40 flex-1">
          <label
            htmlFor="q"
            className="mb-1 block text-xs font-semibold uppercase tracking-wide text-zinc-500"
          >
            Search name, city or phone
          </label>
          <input
            id="q"
            name="q"
            defaultValue={search}
            className="w-full rounded-xl border border-zinc-700 bg-zinc-800 px-3 py-2 text-sm text-zinc-100 outline-none focus:border-brand-500"
          />
        </div>
        <div>
          <label
            htmlFor="group"
            className="mb-1 block text-xs font-semibold uppercase tracking-wide text-zinc-500"
          >
            Blood group
          </label>
          <select
            id="group"
            name="group"
            defaultValue={group ?? ""}
            className="rounded-xl border border-zinc-700 bg-zinc-800 px-3 py-2 text-sm text-zinc-100 outline-none focus:border-brand-500"
          >
            <option value="">All groups</option>
            {BLOOD_GROUPS.map((value) => (
              <option key={value} value={value}>
                {value}
              </option>
            ))}
          </select>
        </div>
        <button
          type="submit"
          className="rounded-full bg-brand-500 px-5 py-2 text-sm font-semibold text-brand-950 hover:bg-brand-400"
        >
          Filter
        </button>
        {group || search ? (
          <Link
            href="/admin/donors"
            className="text-sm font-semibold text-zinc-400 hover:text-white"
          >
            Reset
          </Link>
        ) : null}
      </form>

      <div className="overflow-hidden rounded-3xl border border-white/10 bg-zinc-900">
        {donors.length === 0 ? (
          <p className="px-6 py-10 text-center text-sm text-zinc-400">
            No donors match this filter.
          </p>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full min-w-[980px] text-left text-sm">
              <thead className="bg-white/5 text-xs uppercase tracking-wide text-zinc-400">
                <tr>
                  <th className="px-4 py-3 font-semibold">Donor</th>
                  <th className="px-4 py-3 font-semibold">Age</th>
                  <th className="px-4 py-3 font-semibold">Blood</th>
                  <th className="px-4 py-3 font-semibold">Phone</th>
                  <th className="px-4 py-3 font-semibold">City</th>
                  <th className="px-4 py-3 font-semibold">Available</th>
                  <th className="px-4 py-3 font-semibold">Last donation</th>
                  <th className="px-4 py-3 font-semibold">Consent</th>
                  <th className="px-4 py-3 text-right font-semibold">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-white/10">
                {donors.map((donor) => (
                  <tr key={donor.id} className="hover:bg-white/5">
                    <td className="px-4 py-3">
                      <p className="font-semibold text-white">
                        {donor.full_name}
                      </p>
                      <p className="text-xs text-zinc-500">
                        Joined {formatDate(donor.created_at)}
                      </p>
                    </td>
                    <td className="px-4 py-3 font-bold text-brand-300">
                      {donor.age ?? "—"}
                    </td>
                    <td className="px-4 py-3 font-bold text-brand-300">
                      {donor.blood_group}
                    </td>
                    <td className="px-4 py-3">
                      <a
                        href={`tel:${donor.phone}`}
                        className="text-zinc-200 hover:text-brand-300"
                      >
                        {donor.phone}
                      </a>
                    </td>
                    <td className="px-4 py-3 text-zinc-300">
                      {donor.city}
                      {donor.pincode ? (
                        <span className="text-xs text-zinc-500">
                          {" "}
                          · {donor.pincode}
                        </span>
                      ) : null}
                    </td>
                    <td className="px-4 py-3">
                      <span
                        className={cn(
                          "rounded-full px-2 py-0.5 text-xs font-semibold",
                          donor.is_available
                            ? "bg-emerald-500/15 text-emerald-300"
                            : "bg-white/5 text-zinc-400",
                        )}
                      >
                        {donor.is_available ? "Yes" : "No"}
                      </span>
                    </td>
                    <td className="px-4 py-3 text-zinc-300">
                      {formatDate(donor.last_donation_date)}
                    </td>
                    <td className="px-4 py-3 text-xs text-zinc-400">
                      {formatDateTime(donor.consent_at)}
                      <p className="text-zinc-500">
                        Version {donor.consent_version}
                      </p>
                    </td>
                    <td className="px-4 py-3">
                      <DonorActions
                        donorId={donor.id}
                        verified={donor.admin_verified}
                      />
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
