"use server";

import { revalidatePath } from "next/cache";
import type { ActionResult } from "@/lib/action-result";
import { requireAdmin } from "@/lib/auth";
import { createClient } from "@/lib/supabase/server";

export async function setDonorVerified(
  donorId: string,
  verified: boolean,
): Promise<ActionResult> {
  await requireAdmin();
  const supabase = await createClient();
  const { error } = await supabase
    .from("blood_donors")
    .update({ admin_verified: verified })
    .eq("id", donorId);

  if (error) return { ok: false, error: error.message };

  revalidatePath("/admin/donors");
  return { ok: true };
}

export async function deleteDonor(donorId: string): Promise<ActionResult> {
  await requireAdmin();
  const supabase = await createClient();
  const { error } = await supabase
    .from("blood_donors")
    .delete()
    .eq("id", donorId);

  if (error) return { ok: false, error: error.message };

  revalidatePath("/admin/donors");
  return { ok: true };
}

export async function deleteVolunteer(
  volunteerId: string,
): Promise<ActionResult> {
  await requireAdmin();
  const supabase = await createClient();
  const { error } = await supabase
    .from("volunteers")
    .delete()
    .eq("id", volunteerId);

  if (error) return { ok: false, error: error.message };

  revalidatePath("/admin/volunteers");
  return { ok: true };
}
