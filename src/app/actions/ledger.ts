"use server";

import { revalidatePath } from "next/cache";
import {
  databaseErrorMessage,
  validationErrorMessage,
  type ActionResult,
} from "@/lib/action-result";
import { requireAdmin } from "@/lib/auth";
import { destroyCloudinaryAsset } from "@/lib/cloudinary";
import { createClient } from "@/lib/supabase/server";
import { fundTransactionSchema } from "@/lib/validation";

function revalidateLedger() {
  revalidatePath("/");
  revalidatePath("/accountability");
  revalidatePath("/admin/accountability");
}

async function destroyReceipt(publicId: string | null | undefined) {
  if (!publicId) return;

  try {
    await destroyCloudinaryAsset(publicId);
  } catch (error) {
    console.error("Could not delete the ledger receipt asset:", error);
  }
}

export async function saveFundTransaction(
  id: string | null,
  input: unknown,
): Promise<ActionResult> {
  const { user } = await requireAdmin();

  const parsed = fundTransactionSchema.safeParse(input);
  if (!parsed.success) {
    return {
      ok: false,
      error: validationErrorMessage(parsed.error, "Please check the ledger entry."),
    };
  }

  const supabase = await createClient();
  const values = parsed.data;

  const row = {
    entry_date: values.entry_date,
    kind: values.kind,
    cause: values.cause,
    amount: values.amount,
    title: values.title,
    description: values.description,
    donor_label: values.donor_label,
    receipt_url: values.receipt_url,
    receipt_public_id: values.receipt_public_id,
    is_published: values.is_published,
  };

  if (id) {
    const { data: existing } = await supabase
      .from("fund_transactions")
      .select("receipt_public_id")
      .eq("id", id)
      .maybeSingle();

    if (!existing) return { ok: false, error: "Ledger entry not found." };

    const { error } = await supabase
      .from("fund_transactions")
      .update(row)
      .eq("id", id);

    if (error) {
      return {
        ok: false,
        error: databaseErrorMessage(error, "We couldn’t update the ledger entry. Please try again."),
      };
    }

    if (
      existing.receipt_public_id &&
      existing.receipt_public_id !== values.receipt_public_id
    ) {
      await destroyReceipt(existing.receipt_public_id);
    }

    revalidateLedger();
    return { ok: true, id };
  }

  const { data, error } = await supabase
    .from("fund_transactions")
    .insert({ ...row, created_by: user.id })
    .select("id")
    .single();

  if (error || !data) {
    return {
      ok: false,
      error: error
        ? databaseErrorMessage(error, "We couldn’t save the ledger entry. Please try again.")
        : "We couldn’t save the ledger entry. Please try again.",
    };
  }

  revalidateLedger();
  return { ok: true, id: data.id };
}

export async function setFundTransactionPublished(
  id: string,
  isPublished: boolean,
): Promise<ActionResult> {
  await requireAdmin();
  const supabase = await createClient();

  const { error } = await supabase
    .from("fund_transactions")
    .update({ is_published: isPublished })
    .eq("id", id);

  if (error) {
    return {
      ok: false,
      error: databaseErrorMessage(error, "We couldn’t change the ledger visibility. Please try again."),
    };
  }

  revalidateLedger();
  return { ok: true, id };
}

export async function deleteFundTransaction(id: string): Promise<ActionResult> {
  await requireAdmin();
  const supabase = await createClient();

  const { data: entry } = await supabase
    .from("fund_transactions")
    .select("receipt_public_id")
    .eq("id", id)
    .maybeSingle();

  const { error } = await supabase
    .from("fund_transactions")
    .delete()
    .eq("id", id);

  if (error) {
    return {
      ok: false,
      error: databaseErrorMessage(error, "We couldn’t delete the ledger entry. Please try again."),
    };
  }

  if (entry?.receipt_public_id) {
    await destroyReceipt(entry.receipt_public_id);
  }

  revalidateLedger();
  return { ok: true };
}
