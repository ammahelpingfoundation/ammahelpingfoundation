import { VolunteerForm } from "@/components/forms/volunteer-form";
import { requireUser } from "@/lib/auth";
import type { Volunteer } from "@/lib/constants";
import { createClient } from "@/lib/supabase/server";

export const dynamic = "force-dynamic";

export const metadata = { title: "Volunteer registration" };

export default async function VolunteerPage() {
  const user = await requireUser();
  const supabase = await createClient();
  const { data } = await supabase
    .from("volunteers")
    .select("*")
    .eq("user_id", user.id)
    .maybeSingle();

  const volunteer = data as Volunteer | null;

  return (
    <div className="max-w-3xl space-y-6">
      <div>
        <p className="text-sm font-semibold uppercase tracking-widest text-brand-700">
          Volunteering
        </p>
        <h1 className="mt-1 text-3xl font-bold text-zinc-900">
          {volunteer ? "Your volunteer profile" : "Join as a volunteer"}
        </h1>
        <p className="mt-2 text-sm text-zinc-600">
          Tell us how you would like to help. Only AHF admins can see volunteer
          details.
        </p>
      </div>

      <div className="rounded-3xl bg-white p-6 shadow-sm ring-1 ring-black/5 sm:p-8">
        <VolunteerForm volunteer={volunteer} />
      </div>
    </div>
  );
}
