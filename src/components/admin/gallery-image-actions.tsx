"use client";

import { useRouter } from "next/navigation";
import { useState, useTransition } from "react";
import { Eye, EyeOff, Loader2, Trash2 } from "lucide-react";
import { toast } from "sonner";
import {
  deleteGalleryImage,
  setGalleryPublished,
} from "@/app/actions/gallery";
import { useConfirmDialog } from "@/components/ui/confirm-dialog";

export function GalleryImageActions({
  imageId,
  published,
}: {
  imageId: string;
  published: boolean;
}) {
  const router = useRouter();
  const [isPending, startTransition] = useTransition();
  const [deleting, setDeleting] = useState(false);
  const { confirm, dialog } = useConfirmDialog();

  function onTogglePublished() {
    startTransition(async () => {
      const result = await setGalleryPublished(imageId, !published);
      if (!result.ok) {
        toast.error(result.error);
        return;
      }
      toast.success(published ? "Photo hidden from the gallery." : "Photo published.");
      router.refresh();
    });
  }

  async function onDelete() {
    const confirmed = await confirm({
      title: "Delete this photo?",
      description:
        "It will be removed from the gallery and permanently deleted from image storage.",
      confirmLabel: "Delete photo",
    });
    if (!confirmed) return;

    setDeleting(true);
    const result = await deleteGalleryImage(imageId);
    setDeleting(false);

    if (!result.ok) {
      toast.error(result.error);
      return;
    }

    toast.success("Photo deleted.");
    router.refresh();
  }

  return (
    <div className="flex items-center gap-2">
      {dialog}
      <button
        type="button"
        onClick={onTogglePublished}
        disabled={isPending || deleting}
        className="inline-flex items-center gap-1.5 rounded-full border border-white/15 px-3 py-1.5 text-xs font-semibold text-zinc-200 hover:bg-white/5 disabled:opacity-50"
      >
        {isPending ? (
          <Loader2 className="h-3.5 w-3.5 animate-spin" />
        ) : published ? (
          <EyeOff className="h-3.5 w-3.5" />
        ) : (
          <Eye className="h-3.5 w-3.5" />
        )}
        {published ? "Hide" : "Publish"}
      </button>
      <button
        type="button"
        onClick={onDelete}
        disabled={deleting || isPending}
        className="rounded-full border border-rose-500/40 p-2 text-rose-300 transition hover:bg-rose-500/10 disabled:opacity-50"
        aria-label="Delete photo"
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
