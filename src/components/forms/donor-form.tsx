"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import { useRouter } from "next/navigation";
import { Controller, useForm } from "react-hook-form";
import PhoneInput from "react-phone-number-input";
import { Loader2, Save } from "lucide-react";
import { toast } from "sonner";
import { saveDonor } from "@/app/actions/donors";
import { BLOOD_GROUPS, type BloodDonor } from "@/lib/constants";
import { donorSchema, type DonorInput, type DonorValues } from "@/lib/validation";

const fieldClass =
  "w-full rounded-xl border border-zinc-300 bg-white px-4 py-2.5 text-sm outline-none transition focus:border-brand-500 focus:ring-4 focus:ring-brand-500/15";
const labelClass = "mb-1.5 block text-sm font-medium text-zinc-700";
const errorClass = "mt-1 text-xs text-rose-600";

export function DonorForm({ donor }: { donor: BloodDonor | null }) {
  const router = useRouter();
  const form = useForm<DonorInput, unknown, DonorValues>({
    resolver: zodResolver(donorSchema),
    defaultValues: {
      full_name: donor?.full_name ?? "",
      age: donor?.age ?? undefined,
      phone: donor?.phone ?? "",
      blood_group: donor?.blood_group ?? "O+",
      city: donor?.city ?? "",
      pincode: donor?.pincode ?? "",
      last_donation_date: donor?.last_donation_date ?? "",
      is_available: donor?.is_available ?? true,
      consent: Boolean(donor),
    },
  });

  const {
    register,
    control,
    handleSubmit,
    formState: { errors, isSubmitting },
  } = form;

  const onSubmit = handleSubmit(async (values) => {
    const result = await saveDonor(values);
    if (!result.ok) {
      toast.error(result.error);
      form.setError("root", { message: result.error });
      return;
    }

    toast.success(donor ? "Donor details updated." : "You are now a blood donor.");
    router.refresh();
  });

  return (
    <form onSubmit={onSubmit} className="space-y-5">
      {errors.root?.message ? (
        <p className="rounded-xl bg-rose-50 px-4 py-3 text-sm text-rose-700">
          {errors.root.message}
        </p>
      ) : null}

      <div className="grid gap-5 sm:grid-cols-2">
        <div>
          <label htmlFor="full_name" className={labelClass}>
            Full name
          </label>
          <input id="full_name" className={fieldClass} {...register("full_name")} />
          {errors.full_name ? (
            <p className={errorClass}>{errors.full_name.message}</p>
          ) : null}
        </div>

        <div>
          <label htmlFor="age" className={labelClass}>
            Age
          </label>
          <input
            id="age"
            type="number"
            min={19}
            max={120}
            inputMode="numeric"
            className={fieldClass}
            {...register("age", { valueAsNumber: true })}
          />
          <p className="mt-1 text-xs text-zinc-500">
            Donor registration is for people aged 19 or older.
          </p>
          {errors.age ? <p className={errorClass}>{errors.age.message}</p> : null}
        </div>

        <div>
          <label htmlFor="phone" className={labelClass}>
            Mobile number
          </label>
          <Controller
            control={control}
            name="phone"
            render={({ field }) => (
              <PhoneInput
                international
                defaultCountry="IN"
                value={field.value || undefined}
                onChange={(value) => field.onChange(value ?? "")}
                placeholder="Enter your mobile number"
              />
            )}
          />
          {errors.phone ? (
            <p className={errorClass}>{errors.phone.message}</p>
          ) : null}
        </div>

        <div>
          <label htmlFor="blood_group" className={labelClass}>
            Blood group
          </label>
          <select id="blood_group" className={fieldClass} {...register("blood_group")}>
            {BLOOD_GROUPS.map((group) => (
              <option key={group} value={group}>
                {group}
              </option>
            ))}
          </select>
          {errors.blood_group ? (
            <p className={errorClass}>{errors.blood_group.message}</p>
          ) : null}
        </div>

        <div>
          <label htmlFor="city" className={labelClass}>
            City
          </label>
          <input id="city" className={fieldClass} {...register("city")} />
          {errors.city ? <p className={errorClass}>{errors.city.message}</p> : null}
        </div>

        <div>
          <label htmlFor="pincode" className={labelClass}>
            Postal code <span className="text-zinc-400">(optional)</span>
          </label>
          <input id="pincode" className={fieldClass} {...register("pincode")} />
          {errors.pincode ? (
            <p className={errorClass}>{errors.pincode.message}</p>
          ) : null}
        </div>

        <div>
          <label htmlFor="last_donation_date" className={labelClass}>
            Last donation date <span className="text-zinc-400">(optional)</span>
          </label>
          <input
            id="last_donation_date"
            type="date"
            className={fieldClass}
            {...register("last_donation_date")}
          />
          {errors.last_donation_date ? (
            <p className={errorClass}>{errors.last_donation_date.message}</p>
          ) : null}
        </div>
      </div>

      <Controller
        control={control}
        name="is_available"
        render={({ field }) => (
          <label className="flex cursor-pointer items-start gap-3 rounded-xl border border-zinc-200 bg-white p-4">
            <input
              type="checkbox"
              checked={field.value}
              onChange={(event) => field.onChange(event.target.checked)}
              className="mt-0.5 h-4 w-4 rounded border-zinc-300 text-brand-700 focus:ring-brand-500"
            />
            <span>
              <span className="block text-sm font-medium text-zinc-800">
                I am currently available to donate
              </span>
              <span className="block text-xs text-zinc-500">
                You can change this at any time. Being available does not commit
                you to a donation.
              </span>
            </span>
          </label>
        )}
      />

      <Controller
        control={control}
        name="consent"
        render={({ field }) => (
          <label className="flex cursor-pointer items-start gap-3 rounded-xl border border-zinc-200 bg-white p-4">
            <input
              type="checkbox"
              checked={field.value}
              onChange={(event) => field.onChange(event.target.checked)}
              className="mt-0.5 h-4 w-4 rounded border-zinc-300 text-brand-700 focus:ring-brand-500"
            />
            <span>
              <span className="block text-sm font-medium text-zinc-800">
                I consent to AHF admins contacting me about blood donations
              </span>
              <span className="block text-xs text-zinc-500">
                Your details are never shown to other users. Only AHF admins can
                see the donor registry.
              </span>
            </span>
          </label>
        )}
      />
      {errors.consent ? (
        <p className={errorClass}>{errors.consent.message}</p>
      ) : null}

      <button
        type="submit"
        disabled={isSubmitting}
        className="inline-flex items-center gap-2 rounded-full bg-brand-700 px-6 py-3 text-sm font-semibold text-white transition hover:bg-brand-800 disabled:cursor-not-allowed disabled:opacity-60"
      >
        {isSubmitting ? (
          <Loader2 className="h-4 w-4 animate-spin" />
        ) : (
          <Save className="h-4 w-4" />
        )}
        {donor ? "Update donor details" : "Register as a donor"}
      </button>
    </form>
  );
}
