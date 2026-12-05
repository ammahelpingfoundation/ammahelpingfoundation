"use server";

import { revalidatePath } from "next/cache";
import type { ActionResult } from "@/lib/action-result";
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
      error: parsed.error.issues[0]?.message ?? "Please check the form.",
    };
  }

  const supabase = await createClient();
  const { error } = await supabase.from("blood_donors").upsert(
    {
      user_id: user.id,
      full_name: parsed.data.full_name,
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

  if (error) return { ok: false, error: error.message };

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

  if (error) return { ok: false, error: error.message };

  revalidatePath("/dashboard/donor");
  revalidatePath("/admin/donors");
  return { ok: true };
}
