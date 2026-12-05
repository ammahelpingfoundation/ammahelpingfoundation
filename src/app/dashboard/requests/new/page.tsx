import { BloodRequestForm } from "@/components/forms/blood-request-form";
import { getCurrentProfile, requireUser } from "@/lib/auth";

export const dynamic = "force-dynamic";

export const metadata = { title: "Request blood" };

export default async function NewRequestPage() {
  await requireUser();
  const profile = await getCurrentProfile();

  return (
    <div className="max-w-3xl space-y-6">
      <div>
        <p className="text-sm font-semibold uppercase tracking-widest text-brand-700">
          Blood request
        </p>
        <h1 className="mt-1 text-3xl font-bold text-zinc-900">
          Create a request
        </h1>
        <p className="mt-2 text-sm text-zinc-600">
          Share the details below. Our admins will review the request, check the
          donor registry and update the status as it progresses.
        </p>
      </div>

      <div className="rounded-3xl bg-white p-6 shadow-sm ring-1 ring-black/5 sm:p-8">
        <BloodRequestForm defaultPhone={profile?.phone} />
      </div>
    </div>
  );
}
