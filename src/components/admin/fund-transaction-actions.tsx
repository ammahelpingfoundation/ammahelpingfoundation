"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";
import { Eye, EyeOff, Loader2, Trash2 } from "lucide-react";
import { toast } from "sonner";
import {
  deleteFundTransaction,
  setFundTransactionPublished,
} from "@/app/actions/ledger";
import { useConfirmDialog } from "@/components/ui/confirm-dialog";

export function PublishFundTransactionButton({
  entryId,
  published,
}: {
  entryId: string;
  published: boolean;
}) {
  const router = useRouter();
  const [saving, setSaving] = useState(false);

  async function onToggle() {
    setSaving(true);
    const result = await setFundTransactionPublished(entryId, !published);
    setSaving(false);

    if (!result.ok) {
      toast.error(result.error);
      return;
    }

    toast.success(published ? "Entry hidden from the public ledger." : "Entry published.");
    router.refresh();
  }

  return (
    <button
      type="button"
      onClick={onToggle}
      disabled={saving}
      className="inline-flex items-center gap-1.5 rounded-full border border-white/15 px-3 py-1.5 text-xs font-semibold text-zinc-200 transition hover:bg-white/5 disabled:opacity-50"
    >
      {saving ? (
        <Loader2 className="h-3.5 w-3.5 animate-spin" />
      ) : published ? (
        <EyeOff className="h-3.5 w-3.5" />
      ) : (
        <Eye className="h-3.5 w-3.5" />
      )}
      {published ? "Unpublish" : "Publish"}
    </button>
  );
}

export function DeleteFundTransactionButton({
  entryId,
  title,
}: {
  entryId: string;
  title: string;
}) {
  const router = useRouter();
  const [deleting, setDeleting] = useState(false);
  const { confirm, dialog } = useConfirmDialog();

  async function onDelete() {
    const confirmed = await confirm({
      title: "Delete this ledger entry?",
      description: `“${title}” and its receipt image will be permanently deleted.`,
      confirmLabel: "Delete entry",
    });
    if (!confirmed) return;

    setDeleting(true);
    const result = await deleteFundTransaction(entryId);
    setDeleting(false);

    if (!result.ok) {
      toast.error(result.error);
      return;
    }

    toast.success("Ledger entry deleted.");
    router.push("/admin/accountability");
    router.refresh();
  }

  return (
    <>
      {dialog}
      <button
        type="button"
        onClick={onDelete}
        disabled={deleting}
        className="inline-flex items-center gap-1.5 rounded-full border border-rose-500/40 px-3 py-1.5 text-xs font-semibold text-rose-300 transition hover:bg-rose-500/10 disabled:opacity-50"
      >
        {deleting ? (
          <Loader2 className="h-3.5 w-3.5 animate-spin" />
        ) : (
          <Trash2 className="h-3.5 w-3.5" />
        )}
        Delete
      </button>
    </>
  );
}
