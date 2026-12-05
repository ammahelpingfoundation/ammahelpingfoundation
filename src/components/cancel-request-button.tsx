"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";
import { Loader2, XCircle } from "lucide-react";
import { toast } from "sonner";
import { cancelBloodRequest } from "@/app/actions/requests";

export function CancelRequestButton({ requestId }: { requestId: string }) {
  const router = useRouter();
  const [loading, setLoading] = useState(false);

  async function onCancel() {
    if (!window.confirm("Cancel this blood request? This cannot be undone.")) {
      return;
    }

    setLoading(true);
    const result = await cancelBloodRequest(requestId);
    setLoading(false);

    if (!result.ok) {
      toast.error(result.error);
      return;
    }

    toast.success("Request cancelled.");
    router.refresh();
  }

  return (
    <button
      type="button"
      onClick={onCancel}
      disabled={loading}
      className="inline-flex items-center gap-2 rounded-full border border-rose-200 px-4 py-2 text-sm font-semibold text-rose-700 transition hover:bg-rose-50 disabled:opacity-60"
    >
      {loading ? (
        <Loader2 className="h-4 w-4 animate-spin" />
      ) : (
        <XCircle className="h-4 w-4" />
      )}
      Cancel request
    </button>
  );
}
