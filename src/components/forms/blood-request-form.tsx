"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import { useRouter } from "next/navigation";
import { Controller, useForm } from "react-hook-form";
import PhoneInput from "react-phone-number-input";
import { Loader2, Send } from "lucide-react";
import { toast } from "sonner";
import { createBloodRequest } from "@/app/actions/requests";
import { BLOOD_GROUPS, URGENCY_LEVELS, URGENCY_LABELS } from "@/lib/constants";
import {
  bloodRequestSchema,
  type BloodRequestInput,
  type BloodRequestValues,
} from "@/lib/validation";

const fieldClass =
  "w-full rounded-xl border border-zinc-300 bg-white px-4 py-2.5 text-sm outline-none transition focus:border-brand-500 focus:ring-4 focus:ring-brand-500/15";
const labelClass = "mb-1.5 block text-sm font-medium text-zinc-700";
const errorClass = "mt-1 text-xs text-rose-600";

export function BloodRequestForm({
  defaultPhone,
}: {
  defaultPhone?: string | null;
}) {
  const router = useRouter();
  const form = useForm<BloodRequestInput, unknown, BloodRequestValues>({
    resolver: zodResolver(bloodRequestSchema),
    defaultValues: {
      patient_name: "",
      patient_age: 18,
      blood_group: "O+",
      units_needed: 1,
      hospital_name: "",
      city: "",
      contact_phone: defaultPhone ?? "",
      needed_by: "",
      urgency: "normal",
      notes: "",
    },
  });

  const {
    register,
    control,
    handleSubmit,
    formState: { errors, isSubmitting },
  } = form;

  const onSubmit = handleSubmit(async (values) => {
    const result = await createBloodRequest(values);
    if (!result.ok) {
      toast.error(result.error);
      form.setError("root", { message: result.error });
      return;
    }

    toast.success("Blood request submitted. Our admins will review it.");
    router.push(`/dashboard/requests/${result.id}`);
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
          <label htmlFor="patient_name" className={labelClass}>
            Patient name
          </label>
          <input
            id="patient_name"
            className={fieldClass}
            {...register("patient_name")}
          />
          {errors.patient_name ? (
            <p className={errorClass}>{errors.patient_name.message}</p>
          ) : null}
        </div>

        <div>
          <label htmlFor="patient_age" className={labelClass}>
            Patient age
          </label>
          <input
            id="patient_age"
            type="number"
            min={0}
            max={120}
            className={fieldClass}
            {...register("patient_age", { valueAsNumber: true })}
          />
          {errors.patient_age ? (
            <p className={errorClass}>{errors.patient_age.message}</p>
          ) : null}
        </div>

        <div>
          <label htmlFor="blood_group" className={labelClass}>
            Blood group needed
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
          <label htmlFor="units_needed" className={labelClass}>
            Units needed
          </label>
          <input
            id="units_needed"
            type="number"
            min={1}
            max={20}
            className={fieldClass}
            {...register("units_needed", { valueAsNumber: true })}
          />
          {errors.units_needed ? (
            <p className={errorClass}>{errors.units_needed.message}</p>
          ) : null}
        </div>

        <div>
          <label htmlFor="hospital_name" className={labelClass}>
            Hospital
          </label>
          <input
            id="hospital_name"
            className={fieldClass}
            {...register("hospital_name")}
          />
          {errors.hospital_name ? (
            <p className={errorClass}>{errors.hospital_name.message}</p>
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
          <label htmlFor="contact_phone" className={labelClass}>
            Contact number
          </label>
          <Controller
            control={control}
            name="contact_phone"
            render={({ field }) => (
              <PhoneInput
                international
                defaultCountry="IN"
                value={field.value || undefined}
                onChange={(value) => field.onChange(value ?? "")}
                placeholder="Number the hospital or family can be reached on"
              />
            )}
          />
          {errors.contact_phone ? (
            <p className={errorClass}>{errors.contact_phone.message}</p>
          ) : null}
        </div>

        <div>
          <label htmlFor="needed_by" className={labelClass}>
            Needed by <span className="text-zinc-400">(optional)</span>
          </label>
          <input
            id="needed_by"
            type="date"
            className={fieldClass}
            {...register("needed_by")}
          />
          {errors.needed_by ? (
            <p className={errorClass}>{errors.needed_by.message}</p>
          ) : null}
        </div>

        <div>
          <label htmlFor="urgency" className={labelClass}>
            Urgency
          </label>
          <select id="urgency" className={fieldClass} {...register("urgency")}>
            {URGENCY_LEVELS.map((level) => (
              <option key={level} value={level}>
                {URGENCY_LABELS[level]}
              </option>
            ))}
          </select>
          {errors.urgency ? (
            <p className={errorClass}>{errors.urgency.message}</p>
          ) : null}
        </div>
      </div>

      <div>
        <label htmlFor="notes" className={labelClass}>
          Additional details <span className="text-zinc-400">(optional)</span>
        </label>
        <textarea
          id="notes"
          rows={4}
          className={fieldClass}
          placeholder="Ward number, doctor's name, or anything the admin team should know."
          {...register("notes")}
        />
        {errors.notes ? <p className={errorClass}>{errors.notes.message}</p> : null}
      </div>

      <p className="rounded-xl bg-brand-50 px-4 py-3 text-xs leading-5 text-brand-900">
        Only you and AHF admins can see this request. Donor details are never
        shown to requesters. Submitting a request does not guarantee a donor.
      </p>

      <button
        type="submit"
        disabled={isSubmitting}
        className="inline-flex items-center gap-2 rounded-full bg-brand-700 px-6 py-3 text-sm font-semibold text-white transition hover:bg-brand-800 disabled:cursor-not-allowed disabled:opacity-60"
      >
        {isSubmitting ? (
          <Loader2 className="h-4 w-4 animate-spin" />
        ) : (
          <Send className="h-4 w-4" />
        )}
        Submit blood request
      </button>
    </form>
  );
}
