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
import { volunteerSchema } from "@/lib/validation";

export async function saveVolunteer(input: unknown): Promise<ActionResult> {
  const user = await getCurrentUser();
  if (!user) return { ok: false, error: "Please sign in first." };

  const parsed = volunteerSchema.safeParse(input);
  if (!parsed.success) {
    return {
      ok: false,
      error: validationErrorMessage(parsed.error, "Please check your volunteer details."),
    };
  }

  const supabase = await createClient();
  const { error } = await supabase.from("volunteers").upsert(
    {
      user_id: user.id,
      full_name: parsed.data.full_name,
      age: parsed.data.age,
      phone: parsed.data.phone,
      city: parsed.data.city,
      area_of_interest: parsed.data.area_of_interest,
      availability: parsed.data.availability,
      message: parsed.data.message,
      consent_at: new Date().toISOString(),
      consent_version: CONSENT_VERSION,
    },
    { onConflict: "user_id" },
  );

  if (error) {
    return {
      ok: false,
      error: databaseErrorMessage(error, "We couldn’t save your volunteer details. Please try again."),
    };
  }

  revalidatePath("/dashboard");
  revalidatePath("/dashboard/volunteer");
  revalidatePath("/admin/volunteers");
  return { ok: true };
}
