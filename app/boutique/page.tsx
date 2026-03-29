"use client";

function normalizeIntelligence(value: unknown): string {
  if (value == null) return "";

  if (typeof value === "string") {
    return value.replace(/\\n/g, "\n");
  }

  try {
    return JSON.stringify(value, null, 2).replace(/\\n/g, "\n");
  } catch {
    return String(value).replace(/\\n/g, "\n");
  }
}


import { useEffect, useMemo, useState } from "react";

type BoutiqueAccount = {
  account_id: string;
  name: string;
  display_name?: string;
  subtype?: string;
  include?: boolean;
  balances?: {
    current?: number | null;
    available?: number | null;
    limit?: number | null;
  };
  jarvis_type?: string;
  jarvis_views?: string[];
};
type ProductItem = {
  sku: string;
  name: string;
  sales: number;
  units_sold: number;
  inventory_on_hand: number;
  low_stock: boolean;
  gross_margin_pct: number;
};

type ChannelItem = {
  name: string;
  sales: number;
  orders: number;
  average_order_value: number;
};

type ExpenseCategory = {
  name: string;
  amount: number;
};

type CashFlowItem = {
  name: string;
  amount: number;
};

type BoutiqueSummary = {
  shopify_platform: string;
  shopify_period: string;
  accounting_platform: string;
  accounting_period: string;
  accounts_count: number;
  total_current: number;
  total_available: number;
  credit_limit_total: number;
  utilization_pct: number;
  account_types: { name: string; count: number }[];
  sales: number;
  orders: number;
  average_order_value: number;
  units_sold: number;
  inventory_units_on_hand: number;
  low_stock_skus: number;
  returns_amount: number;
  refund_rate_pct: number;
  sell_through_ratio: number;
  conversion_rate_pct: number;
  sessions: number;
  returning_customer_rate_pct: number;
  recognized_revenue: number;
  cogs: number;
  gross_profit: number;
  gross_margin_pct: number;
  operating_expenses: number;
  net_operating_income: number;
  payroll_expense: number;
  rent_expense: number;
  marketing_expense: number;
  software_expense: number;
  shipping_expense: number;
  owner_draws: number;
  accounts_receivable: number;
  accounts_payable: number;
  cash_conversion_cycle_days: number;
  top_products: ProductItem[];
  channels: ChannelItem[];
  expense_categories: ExpenseCategory[];
  cash_flow_items: CashFlowItem[];
};

function money(value: number | null | undefined) {
  if (value == null || Number.isNaN(value)) return "--";
  return `$${value.toLocaleString()}`;
}

export default function BoutiquePage() {
  const apiBase = useMemo(
    () => process.env.NEXT_PUBLIC_API_URL || "http://127.0.0.1:8000",
    []
  );

  const [accounts, setAccounts] = useState<BoutiqueAccount[]>([]);
  const [summary, setSummary] = useState<BoutiqueSummary | null>(null);
  const [intelligence, setIntelligence] = useState("");
  const [status, setStatus] = useState("Loading boutique executive dashboard...");
  const [loading, setLoading] = useState(false);

  async function loadBoutique() {
    try {
      setLoading(true);
      setStatus("Loading boutique executive intelligence...");

      const res = await fetch(`${apiBase}/boutique/executive/intelligence`);
      const data = await res.json();

      if (!res.ok) {
        throw new Error(data.detail || "Failed to load boutique executive intelligence");
      }

      setAccounts(data.accounts || []);
      setSummary(data.summary || null);
      setIntelligence(normalizeIntelligence(data.intelligence || ""));
      setStatus("Boutique executive dashboard loaded.");
    } catch (err: any) {
      console.error("Boutique load error:", err);
      setStatus(`Boutique failed: ${err.message}`);
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    loadBoutique();
  }, []);

  return (
    <main className="min-h-screen bg-neutral-950 text-white">
      <div className="mx-auto max-w-7xl px-6 py-8 space-y-6">
        <section className="rounded-3xl border border-white/10 bg-gradient-to-br from-pink-500/10 via-white/5 to-white/0 p-8 shadow-2xl">
          <div className="flex flex-col gap-6 lg:flex-row lg:items-end lg:justify-between">
            <div className="max-w-3xl">
              <div className="inline-flex items-center rounded-full border border-pink-400/20 bg-pink-400/10 px-3 py-1 text-xs font-medium text-pink-300">
                Jarvis • Boutique Executive Command Center
              </div>
              <h1 className="mt-4 text-4xl font-semibold tracking-tight">
                Boutique Executive Dashboard
              </h1>
              <p className="mt-3 max-w-2xl text-base text-white/65">
                Shopify-shaped commerce, QuickBooks-shaped accounting, boutique cash infrastructure, and Jarvis executive commentary.
              </p>
              <p className="mt-4 text-sm text-pink-300">{status}</p>
            </div>

            <div className="flex flex-wrap gap-3">
              <button
                onClick={loadBoutique}
                disabled={loading}
                className="rounded-2xl bg-pink-400 px-5 py-3 font-semibold text-black transition hover:opacity-90 disabled:cursor-not-allowed disabled:opacity-50"
              >
                {loading ? "Refreshing..." : "Refresh Boutique"}
              </button>
            </div>
          </div>
        </section>

        <section className="grid gap-4 md:grid-cols-2 xl:grid-cols-4">
          <div className="rounded-3xl border border-white/10 bg-white/5 p-6 shadow-xl">
            <div className="text-sm text-white/55">Sales</div>
            <div className="mt-3 text-3xl font-semibold">{money(summary?.sales)}</div>
            <div className="mt-2 text-sm text-white/45">{summary?.shopify_period || "Current period"}</div>
          </div>

          <div className="rounded-3xl border border-white/10 bg-white/5 p-6 shadow-xl">
            <div className="text-sm text-white/55">Recognized Revenue</div>
            <div className="mt-3 text-3xl font-semibold">{money(summary?.recognized_revenue)}</div>
            <div className="mt-2 text-sm text-white/45">{summary?.accounting_period || "Accounting period"}</div>
          </div>

          <div className="rounded-3xl border border-white/10 bg-white/5 p-6 shadow-xl">
            <div className="text-sm text-white/55">Gross Profit</div>
            <div className="mt-3 text-3xl font-semibold">{money(summary?.gross_profit)}</div>
            <div className="mt-2 text-sm text-white/45">
              {summary ? `${summary.gross_margin_pct}% margin` : "Margin quality"}
            </div>
          </div>

          <div className="rounded-3xl border border-white/10 bg-white/5 p-6 shadow-xl">
            <div className="text-sm text-white/55">Net Operating Income</div>
            <div className="mt-3 text-3xl font-semibold">{money(summary?.net_operating_income)}</div>
            <div className="mt-2 text-sm text-white/45">After operating expenses</div>
          </div>
        </section>

        <section className="grid gap-4 md:grid-cols-2 xl:grid-cols-4">
          <div className="rounded-3xl border border-white/10 bg-white/5 p-6 shadow-xl">
            <div className="text-sm text-white/55">Operating Expenses</div>
            <div className="mt-3 text-3xl font-semibold">{money(summary?.operating_expenses)}</div>
            <div className="mt-2 text-sm text-white/45">Total opex for period</div>
          </div>

          <div className="rounded-3xl border border-white/10 bg-white/5 p-6 shadow-xl">
            <div className="text-sm text-white/55">Available Capacity</div>
            <div className="mt-3 text-3xl font-semibold">{money(summary?.total_available)}</div>
            <div className="mt-2 text-sm text-white/45">Liquidity + credit flexibility</div>
          </div>

          <div className="rounded-3xl border border-white/10 bg-white/5 p-6 shadow-xl">
            <div className="text-sm text-white/55">Accounts Receivable</div>
            <div className="mt-3 text-3xl font-semibold">{money(summary?.accounts_receivable)}</div>
            <div className="mt-2 text-sm text-white/45">Outstanding inbound cash</div>
          </div>

          <div className="rounded-3xl border border-white/10 bg-white/5 p-6 shadow-xl">
            <div className="text-sm text-white/55">Accounts Payable</div>
            <div className="mt-3 text-3xl font-semibold">{money(summary?.accounts_payable)}</div>
            <div className="mt-2 text-sm text-white/45">Outstanding obligations</div>
          </div>
        </section>

        <section className="grid gap-6 xl:grid-cols-[1fr_1.2fr]">
          <div className="rounded-3xl border border-white/10 bg-white/5 p-6 shadow-xl">
            <div className="flex items-center justify-between">
              <h2 className="text-xl font-semibold">Jarvis Executive Intelligence</h2>
              <span className="rounded-full border border-pink-400/20 bg-pink-400/10 px-3 py-1 text-xs text-pink-300">
                AI Commentary
              </span>
            </div>

            <div className="mt-5 rounded-2xl border border-white/10 bg-black/20 p-5">
              {intelligence ? (
                <div className="whitespace-pre-wrap text-[15px] leading-7 text-white/85">
                  {intelligence}
                </div>
              ) : (
                <p className="text-white/55">No executive intelligence loaded yet.</p>
              )}
            </div>
          </div>

          <div className="rounded-3xl border border-white/10 bg-white/5 p-6 shadow-xl">
            <div className="flex items-center justify-between">
              <h2 className="text-xl font-semibold">Boutique Accounts</h2>
              <span className="rounded-full border border-white/10 bg-white/5 px-3 py-1 text-xs text-white/60">
                {accounts.length} loaded
              </span>
            </div>

            <div className="mt-5 space-y-3">
              {accounts.length === 0 ? (
                <p className="text-white/55">No boutique accounts loaded yet.</p>
              ) : (
                accounts.map((acct) => (
                  <div
                    key={acct.account_id}
                    className="rounded-2xl border border-white/10 bg-black/20 p-4"
                  >
                    <div className="flex items-start justify-between gap-4">
                      <div>
<div className="font-medium text-white">
  {acct.display_name || acct.name}
</div>                        <div className="mt-1 text-sm text-white/50">
                          {acct.subtype || "Business Account"}
                        </div>
                      </div>
                      <div className="grid grid-cols-3 gap-4 text-sm text-right">
                        <div>
                          <div className="text-white/45">Current</div>
                          <div className="font-semibold text-white">
                            {money(acct.balances?.current)}
                          </div>
                        </div>
                        <div>
                          <div className="text-white/45">Available</div>
                          <div className="font-semibold text-white">
                            {money(acct.balances?.available)}
                          </div>
                        </div>
                        <div>
                          <div className="text-white/45">Limit</div>
                          <div className="font-semibold text-white">
                            {money(acct.balances?.limit)}
                          </div>
                        </div>
                      </div>
                    </div>
                  </div>
                ))
              )}
            </div>
          </div>
        </section>

        <section className="grid gap-6 lg:grid-cols-2">
          <div className="rounded-3xl border border-white/10 bg-white/5 p-6 shadow-xl">
            <div className="flex items-center justify-between">
              <h2 className="text-xl font-semibold">Top Products</h2>
              <span className="text-sm text-white/45">Commerce leaders</span>
            </div>

            <div className="mt-5 space-y-3">
              {!summary?.top_products?.length ? (
                <p className="text-white/55">No product data yet.</p>
              ) : (
                summary.top_products.map((item) => (
                  <div
                    key={item.sku}
                    className="rounded-2xl border border-white/10 bg-black/20 p-4"
                  >
                    <div className="flex items-center justify-between gap-4">
                      <div className="min-w-0">
                        <div className="font-medium text-white">{item.name}</div>
                        <div className="mt-1 text-sm text-white/50">
                          {item.units_sold} units • {item.inventory_on_hand} on hand
                          {item.low_stock ? " • low stock" : ""}
                        </div>
                      </div>
                      <div className="text-right">
                        <div className="font-semibold text-white">{money(item.sales)}</div>
                        <div className="mt-1 text-sm text-white/50">{item.gross_margin_pct}% margin</div>
                      </div>
                    </div>
                  </div>
                ))
              )}
            </div>
          </div>

          <div className="rounded-3xl border border-white/10 bg-white/5 p-6 shadow-xl">
            <div className="flex items-center justify-between">
              <h2 className="text-xl font-semibold">Expense Categories</h2>
              <span className="text-sm text-white/45">QuickBooks-shaped accounting</span>
            </div>

            <div className="mt-5 space-y-3">
              {!summary?.expense_categories?.length ? (
                <p className="text-white/55">No expense data yet.</p>
              ) : (
                summary.expense_categories.map((item) => (
                  <div
                    key={item.name}
                    className="rounded-2xl border border-white/10 bg-black/20 p-4"
                  >
                    <div className="flex items-center justify-between gap-4">
                      <div className="font-medium text-white">{item.name}</div>
                      <div className="text-right font-semibold text-white">
                        {money(item.amount)}
                      </div>
                    </div>
                  </div>
                ))
              )}
            </div>
          </div>
        </section>

        <section className="grid gap-6 lg:grid-cols-2">
          <div className="rounded-3xl border border-white/10 bg-white/5 p-6 shadow-xl">
            <div className="flex items-center justify-between">
              <h2 className="text-xl font-semibold">Sales Channels</h2>
              <span className="text-sm text-white/45">Channel mix</span>
            </div>

            <div className="mt-5 space-y-3">
              {!summary?.channels?.length ? (
                <p className="text-white/55">No channel data yet.</p>
              ) : (
                summary.channels.map((item) => (
                  <div
                    key={item.name}
                    className="rounded-2xl border border-white/10 bg-black/20 p-4"
                  >
                    <div className="flex items-center justify-between gap-4">
                      <div>
                        <div className="font-medium text-white">{item.name}</div>
                        <div className="mt-1 text-sm text-white/50">
                          {item.orders} orders • AOV {money(item.average_order_value)}
                        </div>
                      </div>
                      <div className="text-right font-semibold text-white">
                        {money(item.sales)}
                      </div>
                    </div>
                  </div>
                ))
              )}
            </div>
          </div>

          <div className="rounded-3xl border border-white/10 bg-white/5 p-6 shadow-xl">
            <div className="flex items-center justify-between">
              <h2 className="text-xl font-semibold">Cash Flow Snapshot</h2>
              <span className="text-sm text-white/45">Working capital lens</span>
            </div>

            <div className="mt-5 space-y-3">
              {!summary?.cash_flow_items?.length ? (
                <p className="text-white/55">No cash flow data yet.</p>
              ) : (
                summary.cash_flow_items.map((item) => (
                  <div
                    key={item.name}
                    className="rounded-2xl border border-white/10 bg-black/20 p-4"
                  >
                    <div className="flex items-center justify-between gap-4">
                      <div className="font-medium text-white">{item.name}</div>
                      <div className="text-right font-semibold text-white">
                        {money(item.amount)}
                      </div>
                    </div>
                  </div>
                ))
              )}
            </div>
          </div>
        </section>

        <section className="rounded-3xl border border-white/10 bg-white/5 p-6 shadow-xl">
          <div className="flex items-center justify-between">
            <h2 className="text-xl font-semibold">Operating Snapshot</h2>
            <span className="text-sm text-white/45">
              {summary?.shopify_platform || "shopify"} + {summary?.accounting_platform || "quickbooks"}
            </span>
          </div>

          <div className="mt-5 grid gap-4 md:grid-cols-2 xl:grid-cols-4">
            <div className="rounded-2xl border border-white/10 bg-black/20 p-4">
              <div className="text-sm text-white/50">Marketing Expense</div>
              <div className="mt-2 text-2xl font-semibold">{money(summary?.marketing_expense)}</div>
            </div>
            <div className="rounded-2xl border border-white/10 bg-black/20 p-4">
              <div className="text-sm text-white/50">Payroll Expense</div>
              <div className="mt-2 text-2xl font-semibold">{money(summary?.payroll_expense)}</div>
            </div>
            <div className="rounded-2xl border border-white/10 bg-black/20 p-4">
              <div className="text-sm text-white/50">Cash Conversion Cycle</div>
              <div className="mt-2 text-2xl font-semibold">
                {summary ? `${summary.cash_conversion_cycle_days} days` : "--"}
              </div>
            </div>
            <div className="rounded-2xl border border-white/10 bg-black/20 p-4">
              <div className="text-sm text-white/50">Credit Utilization</div>
              <div className="mt-2 text-2xl font-semibold">
                {summary ? `${summary.utilization_pct}%` : "--"}
              </div>
            </div>
          </div>
        </section>
      </div>
    </main>
  );
}
