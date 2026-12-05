import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowLeft, ExternalLink } from "lucide-react";
import { DeleteFundTransactionButton } from "@/components/admin/fund-transaction-actions";
import { FundTransactionForm } from "@/components/admin/fund-transaction-form";
import { requireAdmin } from "@/lib/auth";
import type { FundTransaction } from "@/lib/constants";
import { createClient } from "@/lib/supabase/server";

export const dynamic = "force-dynamic";

export default async function EditFundTransactionPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  await requireAdmin();
  const supabase = await createClient();
  const { data } = await supabase
    .from("fund_transactions")
    .select("*")
    .eq("id", id)
    .maybeSingle();

  if (!data) notFound();
  const entry = data as FundTransaction;

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <Link
          href="/admin/accountability"
          className="inline-flex items-center gap-2 text-sm font-semibold text-brand-300 hover:text-brand-200"
        >
          <ArrowLeft className="h-4 w-4" /> Accountability
        </Link>
        <div className="flex items-center gap-2">
          {entry.is_published ? (
            <Link
              href="/accountability"
              target="_blank"
              className="inline-flex items-center gap-1 rounded-full border border-white/15 px-3 py-1.5 text-xs font-semibold text-zinc-200 hover:bg-white/5"
            >
              <ExternalLink className="h-3.5 w-3.5" /> View public ledger
            </Link>
          ) : null}
          <DeleteFundTransactionButton entryId={entry.id} title={entry.title} />
        </div>
      </div>
      <div>
        <p className="text-sm font-semibold uppercase tracking-widest text-brand-400">
          Public trust
        </p>
        <h1 className="mt-1 text-3xl font-bold text-white">Edit ledger entry</h1>
        <p className="mt-2 text-sm text-zinc-400">
          Last updated {new Date(entry.updated_at).toLocaleString("en-IN")}.
        </p>
      </div>
      <FundTransactionForm transaction={entry} />
    </div>
  );
}
