"use server";

import { revalidatePath } from "next/cache";
import {
  databaseErrorMessage,
  validationErrorMessage,
  type ActionResult,
} from "@/lib/action-result";
import { getCurrentUser, requireAdmin } from "@/lib/auth";
import {
  notifyBloodRequestCancelled,
  notifyBloodRequestStatus,
  notifyNewBloodRequest,
  type BloodRequestEmailData,
} from "@/lib/email";
import { createClient } from "@/lib/supabase/server";
import { bloodRequestSchema, requestStatusSchema } from "@/lib/validation";

type RequestNotificationRow = BloodRequestEmailData & {
  requester_id: string;
};

export async function createBloodRequest(
  input: unknown,
): Promise<ActionResult> {
  const user = await getCurrentUser();
  if (!user) return { ok: false, error: "Please sign in first." };

  const parsed = bloodRequestSchema.safeParse(input);
  if (!parsed.success) {
    return {
      ok: false,
      error: validationErrorMessage(parsed.error, "Please check the request details."),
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
    return {
      ok: false,
      error: error
        ? databaseErrorMessage(error, "We couldn’t submit the request. Please try again.")
        : "We couldn’t submit the request. Please try again.",
    };
  }

  await supabase.from("blood_request_events").insert({
    request_id: data.id,
    actor_id: user.id,
    from_status: null,
    to_status: "pending",
    note: "Request created",
  });

  await notifyNewBloodRequest(
    {
      id: data.id,
      patient_name: parsed.data.patient_name,
      blood_group: parsed.data.blood_group,
      units_needed: parsed.data.units_needed,
      hospital_name: parsed.data.hospital_name,
      city: parsed.data.city,
      contact_phone: parsed.data.contact_phone,
      needed_by: parsed.data.needed_by,
      urgency: parsed.data.urgency,
      status: "pending",
    },
    {
      email: user.email,
      name:
        typeof user.user_metadata?.full_name === "string"
          ? user.user_metadata.full_name
          : null,
    },
  );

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
    .select(
      "id, requester_id, status, patient_name, blood_group, units_needed, hospital_name, city, contact_phone, needed_by, urgency",
    )
    .eq("id", id)
    .maybeSingle<RequestNotificationRow>();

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

  if (error) {
    return {
      ok: false,
      error: databaseErrorMessage(error, "We couldn’t cancel the request. Please try again."),
    };
  }

  await supabase.from("blood_request_events").insert({
    request_id: id,
    actor_id: user.id,
    from_status: "pending",
    to_status: "cancelled",
    note: "Cancelled by requester",
  });

  await notifyBloodRequestCancelled(
    { ...request, status: "cancelled" },
    {
      email: user.email,
      name:
        typeof user.user_metadata?.full_name === "string"
          ? user.user_metadata.full_name
          : null,
    },
  );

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
      error: validationErrorMessage(parsed.error, "Please check the request update."),
    };
  }

  const supabase = await createClient();
  const { data: requestData, error: readError } = await supabase
    .from("blood_requests")
    .select(
      "id, requester_id, status, patient_name, blood_group, units_needed, hospital_name, city, contact_phone, needed_by, urgency",
    )
    .eq("id", id)
    .maybeSingle();

  if (readError || !requestData) {
    return { ok: false, error: "Request not found." };
  }

  const request = requestData as RequestNotificationRow;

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

  if (error) {
    return {
      ok: false,
      error: databaseErrorMessage(error, "We couldn’t update the request. Please try again."),
    };
  }

  await supabase.from("blood_request_events").insert({
    request_id: id,
    actor_id: user.id,
    from_status: request.status,
    to_status: parsed.data.status,
    note: parsed.data.note,
  });

  if (request.status !== parsed.data.status) {
    const { data: requester } = await supabase
      .from("profiles")
      .select("email, full_name")
      .eq("id", request.requester_id)
      .maybeSingle();

    await notifyBloodRequestStatus(
      { ...request, status: parsed.data.status },
      request.status,
      parsed.data.note,
      {
        email: requester?.email ?? null,
        name: requester?.full_name ?? null,
      },
    );
  }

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
  if (error) {
    return {
      ok: false,
      error: databaseErrorMessage(error, "We couldn’t delete the request. Please try again."),
    };
  }

  revalidatePath("/admin/requests");
  return { ok: true };
}
