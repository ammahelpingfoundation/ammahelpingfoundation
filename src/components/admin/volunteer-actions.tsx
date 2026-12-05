"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";
import { Loader2, Trash2 } from "lucide-react";
import { toast } from "sonner";
import { deleteVolunteer } from "@/app/actions/admin";
import { useConfirmDialog } from "@/components/ui/confirm-dialog";

export function VolunteerActions({ volunteerId }: { volunteerId: string }) {
  const router = useRouter();
  const [deleting, setDeleting] = useState(false);
  const { confirm, dialog } = useConfirmDialog();

  async function onDelete() {
    const confirmed = await confirm({
      title: "Delete volunteer registration?",
      description:
        "This removes the volunteer registration. The person can register again later.",
      confirmLabel: "Delete volunteer",
    });
    if (!confirmed) return;

    setDeleting(true);
    const result = await deleteVolunteer(volunteerId);
    setDeleting(false);

    if (!result.ok) {
      toast.error(result.error);
      return;
    }

    toast.success("Volunteer registration deleted.");
    router.refresh();
  }

  return (
    <>
      {dialog}
      <button
        type="button"
        onClick={onDelete}
        disabled={deleting}
        className="rounded-full border border-rose-500/40 p-2 text-rose-300 transition hover:bg-rose-500/10 disabled:opacity-50"
        aria-label="Delete volunteer"
      >
        {deleting ? (
          <Loader2 className="h-4 w-4 animate-spin" />
        ) : (
          <Trash2 className="h-4 w-4" />
        )}
      </button>
    </>
  );
}
