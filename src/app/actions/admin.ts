"use server";

import { revalidatePath } from "next/cache";
import {
  databaseErrorMessage,
  type ActionResult,
} from "@/lib/action-result";
import { requireAdmin } from "@/lib/auth";
import { createClient } from "@/lib/supabase/server";

export async function setUserRole(
  profileId: string,
  role: "user" | "admin",
): Promise<ActionResult> {
  const { user } = await requireAdmin();

  if (
    !/^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i.test(
      profileId,
    )
  ) {
    return { ok: false, error: "Invalid user account." };
  }

  if (role !== "user" && role !== "admin") {
    return { ok: false, error: "Invalid role." };
  }

  if (profileId === user.id && role !== "admin") {
    return {
      ok: false,
      error: "You cannot remove your own administrator access.",
    };
  }

  const supabase = await createClient();
  const { error } = await supabase.rpc("set_profile_role", {
    target_profile_id: profileId,
    new_role: role,
  });

  if (error) {
    if (error.message.includes("last administrator")) {
      return {
        ok: false,
        error: "The last administrator account cannot be demoted.",
      };
    }
    if (error.message.includes("not found")) {
      return { ok: false, error: "That user account could not be found." };
    }
    return {
      ok: false,
      error: "Could not update the account role. Please try again.",
    };
  }

  revalidatePath("/admin/users");
  revalidatePath("/dashboard");
  return { ok: true };
}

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

  if (error) {
    return {
      ok: false,
      error: databaseErrorMessage(error, "We couldn’t update donor verification. Please try again."),
    };
  }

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

  if (error) {
    return {
      ok: false,
      error: databaseErrorMessage(error, "We couldn’t delete the donor registration. Please try again."),
    };
  }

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

  if (error) {
    return {
      ok: false,
      error: databaseErrorMessage(error, "We couldn’t delete the volunteer registration. Please try again."),
    };
  }

  revalidatePath("/admin/volunteers");
  return { ok: true };
}
