import { cache } from "react";
import type { FundCause, FundTransaction } from "@/lib/constants";
import { createPublicClient } from "@/lib/supabase/public";

export type PublicFundEntry = Pick<
  FundTransaction,
  | "id"
  | "entry_date"
  | "kind"
  | "cause"
  | "amount"
  | "title"
  | "description"
  | "donor_label"
  | "receipt_url"
  | "updated_at"
>;

export type FundEntryWithBalance = PublicFundEntry & {
  runningBalance: number;
};

export type LedgerMonth = {
  key: string;
  label: string;
  received: number;
  spent: number;
  entries: FundEntryWithBalance[];
};

export type CauseTotals = {
  cause: FundCause;
  received: number;
  spent: number;
};

export type LedgerSummary = {
  totalReceived: number;
  totalSpent: number;
  balance: number;
  entryCount: number;
  lastUpdated: string | null;
  causeBreakdown: CauseTotals[];
  months: LedgerMonth[];
};

const PUBLIC_COLUMNS =
  "id, entry_date, kind, cause, amount, title, description, donor_label, receipt_url, updated_at";

export const getPublishedFundTransactions = cache(
  async (): Promise<PublicFundEntry[]> => {
    const supabase = createPublicClient();
    if (!supabase) return [];

    const { data, error } = await supabase
      .from("fund_transactions")
      .select(PUBLIC_COLUMNS)
      .eq("is_published", true)
      .order("entry_date", { ascending: true })
      .order("created_at", { ascending: true });

    if (error || !data) return [];

    return (data as unknown as PublicFundEntry[]).map((row) => ({
      ...row,
      amount: Number(row.amount),
    }));
  },
);

const monthFormatter = new Intl.DateTimeFormat("en-IN", {
  month: "long",
  year: "numeric",
});

export function buildLedgerSummary(
  entries: PublicFundEntry[],
): LedgerSummary {
  const sorted = [...entries].sort((a, b) => {
    if (a.entry_date !== b.entry_date) {
      return a.entry_date < b.entry_date ? -1 : 1;
    }
    return a.id.localeCompare(b.id);
  });

  let balance = 0;
  let totalReceived = 0;
  let totalSpent = 0;
  let lastUpdated: string | null = null;

  const causeTotals = new Map<FundCause, CauseTotals>();
  const months = new Map<string, LedgerMonth>();

  for (const entry of sorted) {
    if (entry.kind === "received") {
      balance += entry.amount;
      totalReceived += entry.amount;
    } else {
      balance -= entry.amount;
      totalSpent += entry.amount;
    }

    const cause =
      causeTotals.get(entry.cause) ??
      ({ cause: entry.cause, received: 0, spent: 0 } satisfies CauseTotals);
    cause[entry.kind] += entry.amount;
    causeTotals.set(entry.cause, cause);

    if (!lastUpdated || entry.updated_at > lastUpdated) {
      lastUpdated = entry.updated_at;
    }

    const monthKey = entry.entry_date.slice(0, 7);
    const month =
      months.get(monthKey) ??
      ({
        key: monthKey,
        label: monthFormatter.format(new Date(`${monthKey}-01T00:00:00`)),
        received: 0,
        spent: 0,
        entries: [],
      } satisfies LedgerMonth);

    month[entry.kind] += entry.amount;
    month.entries.push({ ...entry, runningBalance: balance });
    months.set(monthKey, month);
  }

  const causeBreakdown = [...causeTotals.values()].sort(
    (a, b) => b.spent + b.received - (a.spent + a.received),
  );

  const monthList = [...months.values()]
    .sort((a, b) => (a.key < b.key ? 1 : -1))
    .map((month) => ({
      ...month,
      entries: [...month.entries].reverse(),
    }));

  return {
    totalReceived,
    totalSpent,
    balance,
    entryCount: sorted.length,
    lastUpdated,
    causeBreakdown,
    months: monthList,
  };
}

export const getLedgerSummary = cache(async (): Promise<LedgerSummary> => {
  const entries = await getPublishedFundTransactions();
  return buildLedgerSummary(entries);
});
