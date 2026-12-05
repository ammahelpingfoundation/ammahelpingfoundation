"use client";

import { useRouter } from "next/navigation";
import { useState, useTransition } from "react";
import { Loader2, Trash2 } from "lucide-react";
import { toast } from "sonner";
import { deleteDonor, setDonorVerified } from "@/app/actions/admin";
import { useConfirmDialog } from "@/components/ui/confirm-dialog";

export function DonorActions({
  donorId,
  verified,
}: {
  donorId: string;
  verified: boolean;
}) {
  const router = useRouter();
  const [isPending, startTransition] = useTransition();
  const [deleting, setDeleting] = useState(false);
  const { confirm, dialog } = useConfirmDialog();

  function onToggleVerified(next: boolean) {
    startTransition(async () => {
      const result = await setDonorVerified(donorId, next);
      if (!result.ok) {
        toast.error(result.error);
        return;
      }
      toast.success(next ? "Donor marked as verified." : "Verification removed.");
      router.refresh();
    });
  }

  async function onDelete() {
    const confirmed = await confirm({
      title: "Delete donor registration?",
      description:
        "This removes the donor registration. The person can register again later.",
      confirmLabel: "Delete donor",
    });
    if (!confirmed) return;

    setDeleting(true);
    const result = await deleteDonor(donorId);
    setDeleting(false);

    if (!result.ok) {
      toast.error(result.error);
      return;
    }

    toast.success("Donor registration deleted.");
    router.refresh();
  }

  return (
    <div className="flex items-center justify-end gap-3">
      {dialog}
      <label className="inline-flex cursor-pointer items-center gap-2 text-xs font-semibold text-zinc-300">
        <input
          type="checkbox"
          checked={verified}
          disabled={isPending || deleting}
          onChange={(event) => onToggleVerified(event.target.checked)}
          className="h-4 w-4 rounded border-zinc-600 bg-zinc-800 text-brand-500 focus:ring-brand-500"
        />
        Verified
        {isPending ? <Loader2 className="h-3.5 w-3.5 animate-spin" /> : null}
      </label>
      <button
        type="button"
        onClick={onDelete}
        disabled={deleting || isPending}
        className="rounded-full border border-rose-500/40 p-2 text-rose-300 transition hover:bg-rose-500/10 disabled:opacity-50"
        aria-label="Delete donor"
      >
        {deleting ? (
          <Loader2 className="h-4 w-4 animate-spin" />
        ) : (
          <Trash2 className="h-4 w-4" />
        )}
      </button>
    </div>
  );
}
