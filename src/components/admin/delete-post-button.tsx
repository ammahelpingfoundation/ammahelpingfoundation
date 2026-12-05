"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";
import { Loader2, Trash2 } from "lucide-react";
import { toast } from "sonner";
import { deleteBlogPost } from "@/app/actions/blog";
import { useConfirmDialog } from "@/components/ui/confirm-dialog";

export function DeletePostButton({
  postId,
  title,
}: {
  postId: string;
  title: string;
}) {
  const router = useRouter();
  const [deleting, setDeleting] = useState(false);
  const { confirm, dialog } = useConfirmDialog();

  async function onDelete() {
    const confirmed = await confirm({
      title: "Delete this post?",
      description: `“${title}” will be permanently deleted, along with its cover image.`,
      confirmLabel: "Delete post",
    });
    if (!confirmed) return;

    setDeleting(true);
    const result = await deleteBlogPost(postId);
    setDeleting(false);

    if (!result.ok) {
      toast.error(result.error);
      return;
    }

    toast.success("Post deleted.");
    router.push("/admin/posts");
    router.refresh();
  }

  return (
    <>
      {dialog}
      <button
        type="button"
        onClick={onDelete}
        disabled={deleting}
        className="inline-flex items-center gap-2 rounded-full border border-rose-500/40 px-4 py-2 text-xs font-semibold text-rose-300 transition hover:bg-rose-500/10 disabled:opacity-50"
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
