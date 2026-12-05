"use client";

import { useRouter } from "next/navigation";
import { useTransition } from "react";
import { Loader2, ShieldCheck, ShieldOff } from "lucide-react";
import { toast } from "sonner";
import { setUserRole } from "@/app/actions/admin";
import { useConfirmDialog } from "@/components/ui/confirm-dialog";

export function UserRoleAction({
  userId,
  userLabel,
  role,
  isCurrentUser,
}: {
  userId: string;
  userLabel: string;
  role: "user" | "admin";
  isCurrentUser: boolean;
}) {
  const router = useRouter();
  const [isPending, startTransition] = useTransition();
  const { confirm, dialog } = useConfirmDialog();
  const nextRole = role === "admin" ? "user" : "admin";

  async function updateRole() {
    const isGranting = nextRole === "admin";
    const confirmed = await confirm({
      title: isGranting ? "Grant administrator access?" : "Revoke administrator access?",
      description: isGranting
        ? `${userLabel} will be able to view private donor, volunteer, and blood-request information and manage site content.`
        : `${userLabel} will lose access to the admin area and private member information.`,
      confirmLabel: isGranting ? "Make administrator" : "Revoke access",
      tone: isGranting ? "primary" : "danger",
    });
    if (!confirmed) return;

    startTransition(async () => {
      const result = await setUserRole(userId, nextRole);
      if (!result.ok) {
        toast.error(result.error);
        return;
      }

      toast.success(
        nextRole === "admin"
          ? "Administrator access granted."
          : "Administrator access revoked.",
      );
      router.refresh();
    });
  }

  return (
    <>
      {dialog}
      <button
        type="button"
        onClick={updateRole}
        disabled={isPending || isCurrentUser}
        title={
          isCurrentUser
            ? "You cannot remove your own administrator access."
            : undefined
        }
        className={
          role === "admin"
            ? "inline-flex items-center gap-2 rounded-full border border-rose-400/30 px-3 py-2 text-xs font-semibold text-rose-200 transition hover:bg-rose-500/10 disabled:opacity-50"
            : "inline-flex items-center gap-2 rounded-full border border-brand-400/30 px-3 py-2 text-xs font-semibold text-brand-200 transition hover:bg-brand-500/10 disabled:opacity-50"
        }
      >
        {isPending ? (
          <Loader2 className="h-4 w-4 animate-spin" />
        ) : isCurrentUser ? (
          <ShieldCheck className="h-4 w-4" />
        ) : role === "admin" ? (
          <ShieldOff className="h-4 w-4" />
        ) : (
          <ShieldCheck className="h-4 w-4" />
        )}
        {isCurrentUser
          ? "You (admin)"
          : role === "admin"
            ? "Revoke admin"
            : "Make admin"}
      </button>
    </>
  );
}
