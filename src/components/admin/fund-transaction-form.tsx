"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { Loader2, Save } from "lucide-react";
import { toast } from "sonner";
import { saveFundTransaction } from "@/app/actions/ledger";
import {
  ReceiptImageField,
  type ReceiptImage,
} from "@/components/admin/receipt-image-field";
import {
  FUND_CAUSES,
  FUND_CAUSE_LABELS,
  type FundCause,
  type FundKind,
  type FundTransaction,
} from "@/lib/constants";

const inputClass =
  "w-full rounded-xl border border-zinc-700 bg-zinc-800 px-4 py-2.5 text-sm text-zinc-100 outline-none transition focus:border-brand-500 focus:ring-4 focus:ring-brand-500/15";
const labelClass = "mb-1.5 block text-sm font-medium text-zinc-300";

function today() {
  const now = new Date();
  const offset = now.getTimezoneOffset();
  return new Date(now.getTime() - offset * 60_000).toISOString().slice(0, 10);
}

export function FundTransactionForm({
  transaction,
}: {
  transaction: FundTransaction | null;
}) {
  const router = useRouter();
  const [entryDate, setEntryDate] = useState(
    transaction?.entry_date ?? today(),
  );
  const [kind, setKind] = useState<FundKind>(transaction?.kind ?? "received");
  const [cause, setCause] = useState<FundCause>(
    transaction?.cause ?? "medical",
  );
  const [amount, setAmount] = useState(
    transaction ? String(transaction.amount) : "",
  );
  const [title, setTitle] = useState(transaction?.title ?? "");
  const [description, setDescription] = useState(
    transaction?.description ?? "",
  );
  const [donorLabel, setDonorLabel] = useState(
    transaction?.donor_label ?? "",
  );
  const [receipt, setReceipt] = useState<ReceiptImage | null>(
    transaction?.receipt_url
      ? {
          url: transaction.receipt_url,
          publicId: transaction.receipt_public_id ?? "",
        }
      : null,
  );
  const [isPublished, setIsPublished] = useState(
    transaction?.is_published ?? false,
  );
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);

  async function onSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setError(null);

    const numericAmount = Number(amount);
    if (!Number.isFinite(numericAmount) || numericAmount <= 0) {
      setError("Enter an amount greater than zero.");
      return;
    }

    setSaving(true);
    const result = await saveFundTransaction(transaction?.id ?? null, {
      entry_date: entryDate,
      kind,
      cause,
      amount: numericAmount,
      title,
      description,
      donor_label: kind === "received" ? donorLabel : null,
      receipt_url: receipt?.url ?? null,
      receipt_public_id: receipt?.publicId ?? null,
      is_published: isPublished,
    });
    setSaving(false);

    if (!result.ok) {
      setError(result.error);
      toast.error(result.error);
      return;
    }

    toast.success(
      isPublished
        ? transaction
          ? "Entry updated and published."
          : "Entry published to the public ledger."
        : transaction
          ? "Entry saved as a draft."
          : "Draft entry saved.",
    );
    router.push("/admin/accountability");
    router.refresh();
  }

  return (
    <form onSubmit={onSubmit} className="space-y-6">
      {error ? (
        <p className="rounded-xl bg-rose-500/10 px-4 py-3 text-sm text-rose-300">
          {error}
        </p>
      ) : null}

      <div className="rounded-3xl border border-white/10 bg-zinc-900 p-6">
        <div className="grid gap-5 md:grid-cols-2">
          <div>
            <label htmlFor="ledger-kind" className={labelClass}>
              Money movement
            </label>
            <select
              id="ledger-kind"
              value={kind}
              onChange={(event) => setKind(event.target.value as FundKind)}
              className={inputClass}
            >
              <option value="received">Received — money in</option>
              <option value="spent">Spent — money out</option>
            </select>
          </div>

          <div>
            <label htmlFor="ledger-date" className={labelClass}>
              Date
            </label>
            <input
              id="ledger-date"
              type="date"
              value={entryDate}
              onChange={(event) => setEntryDate(event.target.value)}
              required
              className={inputClass}
            />
          </div>

          <div>
            <label htmlFor="ledger-cause" className={labelClass}>
              Cause
            </label>
            <select
              id="ledger-cause"
              value={cause}
              onChange={(event) => setCause(event.target.value as FundCause)}
              className={inputClass}
            >
              {FUND_CAUSES.map((value) => (
                <option key={value} value={value}>
                  {FUND_CAUSE_LABELS[value]}
                </option>
              ))}
            </select>
          </div>

          <div>
            <label htmlFor="ledger-amount" className={labelClass}>
              Amount (INR)
            </label>
            <div className="relative">
              <span className="pointer-events-none absolute left-4 top-1/2 -translate-y-1/2 text-sm text-zinc-500">
                ₹
              </span>
              <input
                id="ledger-amount"
                type="number"
                min="0.01"
                step="0.01"
                inputMode="decimal"
                value={amount}
                onChange={(event) => setAmount(event.target.value)}
                required
                placeholder="5000"
                className={`${inputClass} pl-8`}
              />
            </div>
          </div>

          <div className="md:col-span-2">
            <label htmlFor="ledger-title" className={labelClass}>
              {kind === "received" ? "What was received" : "What was paid for"}
            </label>
            <input
              id="ledger-title"
              value={title}
              onChange={(event) => setTitle(event.target.value)}
              maxLength={200}
              required
              placeholder={
                kind === "received"
                  ? "Donation for Arjun's wheelchair"
                  : "Wheelchair purchase — Arjun"
              }
              className={inputClass}
            />
          </div>

          {kind === "received" ? (
            <div className="md:col-span-2">
              <label htmlFor="ledger-donor" className={labelClass}>
                Public donor label{" "}
                <span className="text-zinc-500">(optional)</span>
              </label>
              <input
                id="ledger-donor"
                value={donorLabel}
                onChange={(event) => setDonorLabel(event.target.value)}
                maxLength={120}
                placeholder="Leave blank to show “Anonymous donor”"
                className={inputClass}
              />
              <p className="mt-1 text-xs text-zinc-500">
                Only add a name if the donor has agreed. Never put a phone
                number, email or address here.
              </p>
            </div>
          ) : null}

          <div className="md:col-span-2">
            <label htmlFor="ledger-description" className={labelClass}>
              Notes <span className="text-zinc-500">(optional)</span>
            </label>
            <textarea
              id="ledger-description"
              value={description}
              onChange={(event) => setDescription(event.target.value)}
              maxLength={2000}
              rows={3}
              placeholder="Short context for anyone reading the public ledger."
              className={inputClass}
            />
          </div>

          <div className="md:col-span-2">
            <ReceiptImageField value={receipt} onChange={setReceipt} />
          </div>
        </div>
      </div>

      <div className="rounded-3xl border border-white/10 bg-zinc-900 p-6">
        <label className="flex items-start gap-3 text-sm text-zinc-300">
          <input
            type="checkbox"
            checked={isPublished}
            onChange={(event) => setIsPublished(event.target.checked)}
            className="mt-0.5 h-4 w-4 rounded border-zinc-600 bg-zinc-800 text-brand-500 focus:ring-brand-500/40"
          />
          <span>
            <span className="block font-semibold text-white">
              Publish on the public accountability page
            </span>
            <span className="mt-0.5 block text-xs text-zinc-400">
              Unpublished entries stay visible only to admins. Review the
              details before publishing.
            </span>
          </span>
        </label>
      </div>

      <div className="flex flex-wrap items-center gap-3">
        <button
          type="submit"
          disabled={saving}
          className="inline-flex items-center gap-2 rounded-full bg-brand-500 px-6 py-3 text-sm font-semibold text-brand-950 transition hover:bg-brand-400 disabled:cursor-not-allowed disabled:opacity-60"
        >
          {saving ? (
            <Loader2 className="h-4 w-4 animate-spin" />
          ) : (
            <Save className="h-4 w-4" />
          )}
          {isPublished ? "Save and publish" : "Save draft"}
        </button>
        <Link
          href="/admin/accountability"
          className="rounded-full border border-white/15 px-5 py-3 text-sm font-semibold text-zinc-300 hover:bg-white/5"
        >
          Cancel
        </Link>
      </div>
    </form>
  );
}
