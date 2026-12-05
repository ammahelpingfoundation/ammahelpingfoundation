"use server";

import { revalidatePath } from "next/cache";
import {
  databaseErrorMessage,
  validationErrorMessage,
  type ActionResult,
} from "@/lib/action-result";
import { getCurrentUser } from "@/lib/auth";
import { CONSENT_VERSION } from "@/lib/constants";
import { createClient } from "@/lib/supabase/server";
import { donorSchema } from "@/lib/validation";

export async function saveDonor(input: unknown): Promise<ActionResult> {
  const user = await getCurrentUser();
  if (!user) return { ok: false, error: "Please sign in first." };

  const parsed = donorSchema.safeParse(input);
  if (!parsed.success) {
    return {
      ok: false,
      error: validationErrorMessage(parsed.error, "Please check your donor details."),
    };
  }

  const supabase = await createClient();
  const { error } = await supabase.from("blood_donors").upsert(
    {
      user_id: user.id,
      full_name: parsed.data.full_name,
      age: parsed.data.age,
      phone: parsed.data.phone,
      blood_group: parsed.data.blood_group,
      city: parsed.data.city,
      pincode: parsed.data.pincode,
      last_donation_date: parsed.data.last_donation_date,
      is_available: parsed.data.is_available,
      consent_at: new Date().toISOString(),
      consent_version: CONSENT_VERSION,
    },
    { onConflict: "user_id" },
  );

  if (error) {
    return {
      ok: false,
      error: databaseErrorMessage(error, "We couldn’t save your donor details. Please try again."),
    };
  }

  revalidatePath("/dashboard");
  revalidatePath("/dashboard/donor");
  revalidatePath("/admin/donors");
  return { ok: true };
}

export async function setDonorAvailability(
  isAvailable: boolean,
): Promise<ActionResult> {
  const user = await getCurrentUser();
  if (!user) return { ok: false, error: "Please sign in first." };

  const supabase = await createClient();
  const { error } = await supabase
    .from("blood_donors")
    .update({ is_available: isAvailable })
    .eq("user_id", user.id);

  if (error) {
    return {
      ok: false,
      error: databaseErrorMessage(error, "We couldn’t update your availability. Please try again."),
    };
  }

  revalidatePath("/dashboard/donor");
  revalidatePath("/admin/donors");
  return { ok: true };
}
