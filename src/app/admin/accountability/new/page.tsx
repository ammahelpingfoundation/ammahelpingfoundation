import Link from "next/link";
import { ArrowLeft } from "lucide-react";
import { FundTransactionForm } from "@/components/admin/fund-transaction-form";
import { requireAdmin } from "@/lib/auth";

export const dynamic = "force-dynamic";

export const metadata = { title: "New ledger entry" };

export default async function NewFundTransactionPage() {
  await requireAdmin();

  return (
    <div className="space-y-6">
      <Link
        href="/admin/accountability"
        className="inline-flex items-center gap-2 text-sm font-semibold text-brand-300 hover:text-brand-200"
      >
        <ArrowLeft className="h-4 w-4" /> Accountability
      </Link>
      <div>
        <p className="text-sm font-semibold uppercase tracking-widest text-brand-400">
          Public trust
        </p>
        <h1 className="mt-1 text-3xl font-bold text-white">Add ledger entry</h1>
        <p className="mt-2 max-w-2xl text-sm text-zinc-400">
          Record money in or money out. Save it as a draft first if you need to
          double-check the amount, then publish it when it is ready.
        </p>
      </div>
      <FundTransactionForm transaction={null} />
    </div>
  );
}
