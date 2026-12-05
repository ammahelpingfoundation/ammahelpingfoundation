import { DonorForm } from "@/components/forms/donor-form";
import { requireUser } from "@/lib/auth";
import type { BloodDonor } from "@/lib/constants";
import { createClient } from "@/lib/supabase/server";

export const dynamic = "force-dynamic";

export const metadata = { title: "Blood donor profile" };

export default async function DonorPage() {
  const user = await requireUser();
  const supabase = await createClient();
  const { data } = await supabase
    .from("blood_donors")
    .select("*")
    .eq("user_id", user.id)
    .maybeSingle();

  const donor = data as BloodDonor | null;

  return (
    <div className="max-w-3xl space-y-6">
      <div>
        <p className="text-sm font-semibold uppercase tracking-widest text-brand-700">
          Donor registry
        </p>
        <h1 className="mt-1 text-3xl font-bold text-zinc-900">
          {donor ? "Your donor profile" : "Become a blood donor"}
        </h1>
        <p className="mt-2 text-sm text-zinc-600">
          Only AHF admins can see the donor registry. Requesters never see donor
          names or phone numbers.
        </p>
      </div>

      <div className="rounded-3xl bg-white p-6 shadow-sm ring-1 ring-black/5 sm:p-8">
        <DonorForm donor={donor} />
      </div>
    </div>
  );
}
