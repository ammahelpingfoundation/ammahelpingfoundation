"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";
import { Loader2, Save } from "lucide-react";
import { toast } from "sonner";
import { updateRequestStatus } from "@/app/actions/requests";
import {
  REQUEST_STATUSES,
  STATUS_LABELS,
  type RequestStatus,
} from "@/lib/constants";

const fieldClass =
  "w-full rounded-xl border border-zinc-700 bg-zinc-800 px-4 py-2.5 text-sm text-zinc-100 outline-none transition focus:border-brand-500 focus:ring-4 focus:ring-brand-500/15";

export function RequestStatusForm({
  requestId,
  currentStatus,
  currentNote,
}: {
  requestId: string;
  currentStatus: RequestStatus;
  currentNote: string | null;
}) {
  const router = useRouter();
  const [status, setStatus] = useState<RequestStatus>(currentStatus);
  const [note, setNote] = useState(currentNote ?? "");
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);

  async function onSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setError(null);
    setSaving(true);

    const result = await updateRequestStatus(requestId, { status, note });
    setSaving(false);

    if (!result.ok) {
      setError(result.error);
      toast.error(result.error);
      return;
    }

    toast.success("Status updated. The requester can see the change.");
    router.refresh();
  }

  return (
    <form onSubmit={onSubmit} className="space-y-4">
      {error ? (
        <p className="rounded-xl bg-rose-500/10 px-4 py-3 text-sm text-rose-300">
          {error}
        </p>
      ) : null}

      <div className="grid gap-4 sm:grid-cols-2">
        <div>
          <label
            htmlFor="status"
            className="mb-1.5 block text-sm font-medium text-zinc-300"
          >
            New status
          </label>
          <select
            id="status"
            value={status}
            onChange={(event) => setStatus(event.target.value as RequestStatus)}
            className={fieldClass}
          >
            {REQUEST_STATUSES.map((value) => (
              <option key={value} value={value}>
                {STATUS_LABELS[value]}
              </option>
            ))}
          </select>
        </div>
      </div>

      <div>
        <label
          htmlFor="note"
          className="mb-1.5 block text-sm font-medium text-zinc-300"
        >
          Internal note{" "}
          <span className="text-zinc-500">
            (visible to the requester as the latest update)
          </span>
        </label>
        <textarea
          id="note"
          rows={3}
          value={note}
          onChange={(event) => setNote(event.target.value)}
          placeholder="e.g. Two O+ donors confirmed at the hospital."
          className={fieldClass}
        />
      </div>

      <button
        type="submit"
        disabled={saving}
        className="inline-flex items-center gap-2 rounded-full bg-brand-500 px-5 py-2.5 text-sm font-semibold text-brand-950 transition hover:bg-brand-400 disabled:cursor-not-allowed disabled:opacity-60"
      >
        {saving ? (
          <Loader2 className="h-4 w-4 animate-spin" />
        ) : (
          <Save className="h-4 w-4" />
        )}
        Update status
      </button>
    </form>
  );
}
