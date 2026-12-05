"use client";

import { useState } from "react";
import { Loader2, Trash2 } from "lucide-react";
import { toast } from "sonner";
import { deleteBloodRequest } from "@/app/actions/requests";

export function DeleteRequestButton({ requestId }: { requestId: string }) {
  const [deleting, setDeleting] = useState(false);

  async function onDelete() {
    if (
      !window.confirm(
        "Delete this blood request permanently? The status history will also be removed.",
      )
    ) {
      return;
    }

    setDeleting(true);
    const result = await deleteBloodRequest(requestId);
    setDeleting(false);

    if (!result.ok) {
      toast.error(result.error);
      return;
    }

    toast.success("Request deleted.");
  }

  return (
    <button
      type="button"
      onClick={onDelete}
      disabled={deleting}
      className="inline-flex items-center gap-2 rounded-full border border-rose-500/40 px-4 py-2 text-sm font-semibold text-rose-300 transition hover:bg-rose-500/10 disabled:opacity-60"
    >
      {deleting ? (
        <Loader2 className="h-4 w-4 animate-spin" />
      ) : (
        <Trash2 className="h-4 w-4" />
      )}
      Delete request
    </button>
  );
}
