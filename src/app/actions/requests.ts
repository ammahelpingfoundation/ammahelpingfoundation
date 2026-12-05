"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import type { ActionResult } from "@/lib/action-result";
import { getCurrentUser, requireAdmin } from "@/lib/auth";
import { createClient } from "@/lib/supabase/server";
import { bloodRequestSchema, requestStatusSchema } from "@/lib/validation";

export async function createBloodRequest(
  input: unknown,
): Promise<ActionResult> {
  const user = await getCurrentUser();
  if (!user) return { ok: false, error: "Please sign in first." };

  const parsed = bloodRequestSchema.safeParse(input);
  if (!parsed.success) {
    return {
      ok: false,
      error: parsed.error.issues[0]?.message ?? "Please check the form.",
    };
  }

  const supabase = await createClient();
  const { data, error } = await supabase
    .from("blood_requests")
    .insert({
      requester_id: user.id,
      ...parsed.data,
      status: "pending",
    })
    .select("id")
    .single();

  if (error || !data) {
    return { ok: false, error: error?.message ?? "Could not create the request." };
  }

  await supabase.from("blood_request_events").insert({
    request_id: data.id,
    actor_id: user.id,
    from_status: null,
    to_status: "pending",
    note: "Request created",
  });

  revalidatePath("/dashboard");
  revalidatePath("/dashboard/requests");
  revalidatePath("/admin/requests");

  return { ok: true, id: data.id };
}

export async function cancelBloodRequest(id: string): Promise<ActionResult> {
  const user = await getCurrentUser();
  if (!user) return { ok: false, error: "Please sign in first." };

  const supabase = await createClient();
  const { data: request, error: readError } = await supabase
    .from("blood_requests")
    .select("id, requester_id, status")
    .eq("id", id)
    .maybeSingle();

  if (readError || !request) {
    return { ok: false, error: "Request not found." };
  }

  if (request.requester_id !== user.id) {
    return { ok: false, error: "You can only cancel your own request." };
  }

  if (request.status !== "pending") {
    return { ok: false, error: "Only pending requests can be cancelled." };
  }

  const { error } = await supabase
    .from("blood_requests")
    .update({ status: "cancelled", resolved_at: new Date().toISOString() })
    .eq("id", id);

  if (error) return { ok: false, error: error.message };

  await supabase.from("blood_request_events").insert({
    request_id: id,
    actor_id: user.id,
    from_status: "pending",
    to_status: "cancelled",
    note: "Cancelled by requester",
  });

  revalidatePath("/dashboard/requests");
  revalidatePath(`/dashboard/requests/${id}`);
  revalidatePath("/admin/requests");
  return { ok: true };
}

export async function updateRequestStatus(
  id: string,
  input: unknown,
): Promise<ActionResult> {
  const { user } = await requireAdmin();

  const parsed = requestStatusSchema.safeParse(input);
  if (!parsed.success) {
    return {
      ok: false,
      error: parsed.error.issues[0]?.message ?? "Please check the form.",
    };
  }

  const supabase = await createClient();
  const { data: request, error: readError } = await supabase
    .from("blood_requests")
    .select("id, status")
    .eq("id", id)
    .maybeSingle();

  if (readError || !request) {
    return { ok: false, error: "Request not found." };
  }

  const resolved =
    parsed.data.status === "fulfilled" ||
    parsed.data.status === "rejected" ||
    parsed.data.status === "cancelled";

  const { error } = await supabase
    .from("blood_requests")
    .update({
      status: parsed.data.status,
      admin_notes: parsed.data.note,
      resolved_at: resolved ? new Date().toISOString() : null,
    })
    .eq("id", id);

  if (error) return { ok: false, error: error.message };

  await supabase.from("blood_request_events").insert({
    request_id: id,
    actor_id: user.id,
    from_status: request.status,
    to_status: parsed.data.status,
    note: parsed.data.note,
  });

  revalidatePath("/admin/requests");
  revalidatePath(`/admin/requests/${id}`);
  revalidatePath("/dashboard/requests");
  revalidatePath(`/dashboard/requests/${id}`);
  return { ok: true };
}

export async function deleteBloodRequest(id: string): Promise<ActionResult> {
  await requireAdmin();
  const supabase = await createClient();
  const { error } = await supabase.from("blood_requests").delete().eq("id", id);
  if (error) return { ok: false, error: error.message };

  revalidatePath("/admin/requests");
  redirect("/admin/requests");
}
