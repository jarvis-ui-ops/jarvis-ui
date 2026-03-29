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


import { useEffect, useMemo, useRef, useState } from "react";
import { usePlaidLink } from "react-plaid-link";
import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  Tooltip,
  CartesianGrid,
} from "recharts";

type Account = {
  account_id: string;
  name: string;
  display_name?: string;
  subtype?: string;
  include?: boolean;
  balances?: {
    current?: number | null;
    available?: number | null;
  };
};
type Summary = {
  accounts_count: number;
  transactions_count: number;
  total_balance: number;
  spend_30d: number;
  income_30d: number;
  transfer_30d?: number;
  net_30d: number;
  adjusted_spend_30d?: number;
  adjusted_net_30d?: number;
  fixed_expenses_30d?: number;
  variable_expenses_30d?: number;
  recurring_expenses_30d?: number;
  burn_rate_monthly?: number;
  burn_rate_daily?: number;
  runway_days?: number;
  runway_months?: number;
  top_categories: { category: string; amount: number }[];
  top_merchants?: { merchant: string; amount: number }[];
  top_recurring_merchants?: { merchant: string; amount: number }[];
  largest_transactions: {
    date: string;
    merchant: string;
    amount: number;
    category: string;
    bucket?: string;
    recurring?: boolean;
  }[];
};

function money(value: number | null | undefined) {
  if (value == null || Number.isNaN(value)) return "--";
  return `$${value.toLocaleString()}`;
}

function numberText(value: number | null | undefined, digits = 1) {
  if (value == null || Number.isNaN(value)) return "--";
  return value.toLocaleString(undefined, {
    minimumFractionDigits: digits,
    maximumFractionDigits: digits,
  });
}

function shortLabel(value: string, max = 18) {
  if (!value) return "";
  return value.length > max ? `${value.slice(0, max)}…` : value;
}

function MeasuredBarChart({
  title,
  subtitle,
  data,
  dataKey,
  barColor,
}: {
  title: string;
  subtitle: string;
  data: any[];
  dataKey: string;
  barColor: string;
}) {
  const wrapRef = useRef<HTMLDivElement | null>(null);
  const [chartWidth, setChartWidth] = useState(0);

  useEffect(() => {
    const el = wrapRef.current;
    if (!el) return;

    const update = () => {
      const nextWidth = Math.max(0, Math.floor(el.clientWidth - 8));
      setChartWidth(nextWidth);
    };

    update();

    const observer = new ResizeObserver(() => {
      update();
    });

    observer.observe(el);
    window.addEventListener("resize", update);

    return () => {
      observer.disconnect();
      window.removeEventListener("resize", update);
    };
  }, []);

  return (
    <div className="rounded-3xl border border-white/10 bg-white/5 p-6 shadow-xl min-w-0">
      <div className="flex items-center justify-between">
        <h2 className="text-xl font-semibold">{title}</h2>
        <span className="text-sm text-white/45">{subtitle}</span>
      </div>

      <div
        ref={wrapRef}
        className="mt-5 rounded-2xl border border-white/10 bg-black/20 p-4 min-w-0"
      >
        <div className="h-[320px] w-full min-w-0 flex items-center justify-center">
          {data.length === 0 ? (
            <div className="text-white/55">No chart data yet.</div>
          ) : chartWidth > 40 ? (
            <BarChart
              width={chartWidth}
              height={300}
              data={data}
              margin={{ top: 8, right: 8, left: 8, bottom: 8 }}
            >
              <CartesianGrid stroke="rgba(255,255,255,0.08)" vertical={false} />
              <XAxis
                dataKey="name"
                tick={{ fill: "rgba(255,255,255,0.72)", fontSize: 12 }}
                axisLine={false}
                tickLine={false}
              />
              <YAxis
                tick={{ fill: "rgba(255,255,255,0.72)", fontSize: 12 }}
                axisLine={false}
                tickLine={false}
              />
              <Tooltip
                contentStyle={{
                  backgroundColor: "#111827",
                  border: "1px solid rgba(255,255,255,0.12)",
                  borderRadius: "12px",
                  color: "#fff",
                }}
                cursor={{ fill: "rgba(255,255,255,0.04)" }}
              />
              <Bar dataKey={dataKey} fill={barColor} radius={[8, 8, 0, 0]} />
            </BarChart>
          ) : (
            <div className="text-white/55">Sizing chart...</div>
          )}
        </div>
      </div>
    </div>
  );
}

function MetricCard({
  label,
  value,
  sublabel,
}: {
  label: string;
  value: string;
  sublabel: string;
}) {
  return (
    <div className="rounded-3xl border border-white/10 bg-white/5 p-6 shadow-xl min-w-0">
      <div className="text-sm text-white/55">{label}</div>
      <div className="mt-3 text-3xl font-semibold">{value}</div>
      <div className="mt-2 text-sm text-white/45">{sublabel}</div>
    </div>
  );
}

export default function FinancePage() {
  const apiBase = useMemo(
    () => process.env.NEXT_PUBLIC_API_URL || "http://127.0.0.1:8000",
    []
  );

  const [linkToken, setLinkToken] = useState<string | null>(null);
  const [accounts, setAccounts] = useState<Account[]>([]);
  const [summary, setSummary] = useState<Summary | null>(null);
  const [intelligence, setIntelligence] = useState("");
  const [status, setStatus] = useState("Loading finance page...");
  const [loadingAccounts, setLoadingAccounts] = useState(false);
  const [loadingIntelligence, setLoadingIntelligence] = useState(false);

  async function fetchLinkToken() {
    try {
      setStatus("Requesting Plaid link token...");
      const res = await fetch(`${apiBase}/plaid/create_link_token`);
      const data = await res.json();

      if (!res.ok) {
        throw new Error(data.detail || "Failed to create link token");
      }

      if (!data.link_token) {
        throw new Error("No link token returned");
      }

      setLinkToken(data.link_token);
      setStatus("Plaid ready.");
    } catch (err: any) {
      console.error("fetchLinkToken error:", err);
      setStatus(`Plaid setup failed: ${err.message}`);
    }
  }

  async function loadAccounts() {
    try {
      setLoadingAccounts(true);
      setStatus("Loading accounts...");

      const res = await fetch(`${apiBase}/plaid/accounts/finance`);
      const data = await res.json();

      if (!res.ok) {
        throw new Error(data.detail || "Failed to load accounts");
      }

      setAccounts(data.accounts || []);
      setStatus("Accounts loaded.");
    } catch (err: any) {
      console.error("loadAccounts error:", err);
      setStatus(`Accounts failed: ${err.message}`);
    } finally {
      setLoadingAccounts(false);
    }
  }

  async function loadIntelligence() {
    try {
      setLoadingIntelligence(true);
      setStatus("Loading finance intelligence...");

      const res = await fetch(`${apiBase}/finance/intelligence`);
      const data = await res.json();

      if (!res.ok) {
        throw new Error(data.detail || "Failed to load intelligence");
      }

      setSummary(data.summary || null);
      setIntelligence(normalizeIntelligence(data.intelligence || data.analysis || ""));
      setStatus("Finance intelligence loaded.");
    } catch (err: any) {
      console.error("loadIntelligence error:", err);
      setStatus(`Intelligence failed: ${err.message}`);
    } finally {
      setLoadingIntelligence(false);
    }
  }

  useEffect(() => {
    fetchLinkToken();
    loadAccounts();
    loadIntelligence();
  }, [apiBase]);

  const plaidConfig = useMemo(() => {
    return {
      token: linkToken ?? "",
      onSuccess: async (public_token: string) => {
        try {
          setStatus("Plaid connected. Exchanging token...");

          const res = await fetch(`${apiBase}/plaid/exchange_public_token`, {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({ public_token }),
          });

          const data = await res.json();

          if (!res.ok) {
            throw new Error(data.detail || "Token exchange failed");
          }

          setStatus("Plaid linked successfully.");
          await loadAccounts();
          await loadIntelligence();
        } catch (err: any) {
          console.error("exchange_public_token error:", err);
          setStatus(`Exchange failed: ${err.message}`);
        }
      },
      onExit: (err: any) => {
        if (err) {
          console.error("Plaid onExit error:", err);
          setStatus(
            `Plaid exited with error: ${
              err.display_message || err.error_message || "Unknown error"
            }`
          );
        } else {
          setStatus("Plaid window closed.");
        }
      },
    };
  }, [linkToken, apiBase]);

  const { open, ready } = usePlaidLink(plaidConfig);

  const categoryChartData =
    summary?.top_categories?.map((item) => ({
      name: shortLabel(item.category.replaceAll("_", " "), 16),
      amount: item.amount,
    })) || [];

  const transactionChartData =
    summary?.largest_transactions?.map((txn) => ({
      name: shortLabel(txn.merchant, 16),
      amount: Math.abs(txn.amount),
    })) || [];

  return (
    <main className="min-h-screen bg-neutral-950 text-white">
      <div className="mx-auto max-w-7xl px-6 py-8 space-y-6">
        <section className="rounded-3xl border border-white/10 bg-gradient-to-br from-cyan-500/10 via-white/5 to-white/0 p-8 shadow-2xl">
          <div className="flex flex-col gap-6 lg:flex-row lg:items-end lg:justify-between">
            <div className="max-w-3xl">
              <div className="inline-flex items-center rounded-full border border-cyan-400/20 bg-cyan-400/10 px-3 py-1 text-xs font-medium text-cyan-300">
                Jarvis • Finance Command Center
              </div>
              <h1 className="mt-4 text-4xl font-semibold tracking-tight">
                Personal Finance Dashboard
              </h1>
              <p className="mt-3 max-w-2xl text-base text-white/65">
                Linked accounts, cash flow, category spend, charts, and AI-generated financial commentary in one view.
              </p>
              <p className="mt-4 text-sm text-cyan-300">{status}</p>
            </div>

            <div className="flex flex-wrap gap-3">
              <button
                onClick={() => open()}
                disabled={!ready || !linkToken}
                className="rounded-2xl bg-cyan-400 px-5 py-3 font-semibold text-black transition hover:opacity-90 disabled:cursor-not-allowed disabled:opacity-50"
              >
                Connect Plaid
              </button>

              <button
                onClick={loadAccounts}
                disabled={loadingAccounts}
                className="rounded-2xl border border-white/10 bg-white/5 px-5 py-3 font-medium text-white/90 transition hover:bg-white/10 disabled:opacity-50"
              >
                {loadingAccounts ? "Loading Accounts..." : "Refresh Accounts"}
              </button>

              <button
                onClick={loadIntelligence}
                disabled={loadingIntelligence}
                className="rounded-2xl border border-white/10 bg-white/5 px-5 py-3 font-medium text-white/90 transition hover:bg-white/10 disabled:opacity-50"
              >
                {loadingIntelligence ? "Loading Intelligence..." : "Refresh Intelligence"}
              </button>
            </div>
          </div>
        </section>

        <section className="grid gap-4 md:grid-cols-2 xl:grid-cols-4">
          <MetricCard
            label="Linked Accounts"
            value={String(summary?.accounts_count ?? accounts.length ?? 0)}
            sublabel="Across your connected institutions"
          />
          <MetricCard
            label="Total Balance"
            value={money(summary?.total_balance)}
            sublabel="Current combined visible balance"
          />
          <MetricCard
            label="Operating Spend"
            value={money(summary?.adjusted_spend_30d ?? summary?.spend_30d)}
            sublabel="30-day core outflow"
          />
          <MetricCard
            label="Adjusted Net Cash Flow"
            value={money(summary?.adjusted_net_30d ?? summary?.net_30d)}
            sublabel="Income minus operating spend"
          />
        </section>

        <section className="grid gap-4 md:grid-cols-2 xl:grid-cols-4">
          <MetricCard
            label="Recurring Expenses"
            value={money(summary?.recurring_expenses_30d)}
            sublabel="Likely recurring monthly burden"
          />
          <MetricCard
            label="Transfers"
            value={money(summary?.transfer_30d)}
            sublabel="Money movement excluded from operating spend"
          />
          <MetricCard
            label="Daily Burn Rate"
            value={money(summary?.burn_rate_daily)}
            sublabel="Average operating outflow per day"
          />
          <MetricCard
            label="Estimated Runway"
            value={
              summary?.runway_months != null
                ? `${numberText(summary.runway_months)} mo`
                : "--"
            }
            sublabel={
              summary?.runway_days != null
                ? `${numberText(summary.runway_days)} days based on visible balances`
                : "Based on visible balances and recent burn"
            }
          />
        </section>

        <section className="grid gap-6 lg:grid-cols-2">
          <MeasuredBarChart
            title="Spend by Category"
            subtitle="30-day view"
            data={categoryChartData}
            dataKey="amount"
            barColor="#22d3ee"
          />

          <MeasuredBarChart
            title="Largest Transactions"
            subtitle="High-impact activity"
            data={transactionChartData}
            dataKey="amount"
            barColor="#60a5fa"
          />
        </section>

        <section className="grid gap-6 xl:grid-cols-[1.05fr_1.35fr]">
          <div className="rounded-3xl border border-white/10 bg-white/5 p-6 shadow-xl min-w-0">
            <div className="flex items-center justify-between">
              <h2 className="text-xl font-semibold">Linked Accounts</h2>
              <span className="rounded-full border border-white/10 bg-white/5 px-3 py-1 text-xs text-white/60">
                {accounts.length} loaded
              </span>
            </div>

            <div className="mt-5 space-y-3">
              {accounts.length === 0 ? (
                <p className="text-white/55">No accounts loaded yet.</p>
              ) : (
                accounts.map((acct) => (
                  <div
                    key={acct.account_id}
                    className="rounded-2xl border border-white/10 bg-black/20 p-4"
                  >
                    <div className="flex items-start justify-between gap-4">
                      <div className="min-w-0">
<div className="font-medium text-white truncate">
  {acct.display_name || acct.name}
</div>                        <div className="mt-1 text-sm text-white/50">
                          {acct.subtype || "Account"}
                        </div>
                      </div>
                      <div className="text-right">
                        <div className="text-sm text-white/45">Current</div>
                        <div className="mt-1 text-lg font-semibold text-white">
                          {money(acct.balances?.current)}
                        </div>
                      </div>
                    </div>
                  </div>
                ))
              )}
            </div>
          </div>

          <div className="rounded-3xl border border-white/10 bg-white/5 p-6 shadow-xl min-w-0">
            <div className="flex items-center justify-between">
              <h2 className="text-xl font-semibold">Jarvis Intelligence</h2>
              <span className="rounded-full border border-cyan-400/20 bg-cyan-400/10 px-3 py-1 text-xs text-cyan-300">
                AI Commentary
              </span>
            </div>

            <div className="mt-5 rounded-2xl border border-white/10 bg-black/20 p-5">
              {intelligence ? (
                <div className="whitespace-pre-wrap text-[15px] leading-7 text-white/85">
                  {intelligence}
                </div>
              ) : (
                <p className="text-white/55">No intelligence loaded yet.</p>
              )}
            </div>
          </div>
        </section>

        <section className="grid gap-6 lg:grid-cols-2">
          <div className="rounded-3xl border border-white/10 bg-white/5 p-6 shadow-xl min-w-0">
            <div className="flex items-center justify-between">
              <h2 className="text-xl font-semibold">Fixed vs Variable Spend</h2>
              <span className="text-sm text-white/45">30-day mix</span>
            </div>

            <div className="mt-5 grid grid-cols-2 gap-4">
              <div className="rounded-2xl border border-white/10 bg-black/20 p-4">
                <div className="text-sm text-white/50">Fixed Expenses</div>
                <div className="mt-2 text-2xl font-semibold">
                  {money(summary?.fixed_expenses_30d)}
                </div>
              </div>
              <div className="rounded-2xl border border-white/10 bg-black/20 p-4">
                <div className="text-sm text-white/50">Variable Expenses</div>
                <div className="mt-2 text-2xl font-semibold">
                  {money(summary?.variable_expenses_30d)}
                </div>
              </div>
              <div className="rounded-2xl border border-white/10 bg-black/20 p-4">
                <div className="text-sm text-white/50">Recurring Spend</div>
                <div className="mt-2 text-2xl font-semibold">
                  {money(summary?.recurring_expenses_30d)}
                </div>
              </div>
              <div className="rounded-2xl border border-white/10 bg-black/20 p-4">
                <div className="text-sm text-white/50">Monthly Burn</div>
                <div className="mt-2 text-2xl font-semibold">
                  {money(summary?.burn_rate_monthly)}
                </div>
              </div>
            </div>
          </div>

          <div className="rounded-3xl border border-white/10 bg-white/5 p-6 shadow-xl min-w-0">
            <div className="flex items-center justify-between">
              <h2 className="text-xl font-semibold">Top Merchants</h2>
              <span className="text-sm text-white/45">Largest expense concentration</span>
            </div>

            <div className="mt-5 space-y-3">
              {!summary?.top_merchants?.length ? (
                <p className="text-white/55">No merchant data yet.</p>
              ) : (
                summary.top_merchants.map((item, idx) => (
                  <div
                    key={`${item.merchant}-${idx}`}
                    className="rounded-2xl border border-white/10 bg-black/20 p-4"
                  >
                    <div className="flex items-center justify-between gap-4">
                      <div className="min-w-0">
                        <div className="truncate font-medium text-white">{item.merchant}</div>
                      </div>
                      <div className="text-right text-lg font-semibold text-white">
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
          <div className="rounded-3xl border border-white/10 bg-white/5 p-6 shadow-xl min-w-0">
            <div className="flex items-center justify-between">
              <h2 className="text-xl font-semibold">Top Recurring Merchants</h2>
              <span className="text-sm text-white/45">Likely repeat monthly charges</span>
            </div>

            <div className="mt-5 space-y-3">
              {!summary?.top_recurring_merchants?.length ? (
                <p className="text-white/55">No recurring merchants detected yet.</p>
              ) : (
                summary.top_recurring_merchants.map((item, idx) => (
                  <div
                    key={`${item.merchant}-${idx}`}
                    className="rounded-2xl border border-white/10 bg-black/20 p-4"
                  >
                    <div className="flex items-center justify-between gap-4">
                      <div className="min-w-0">
                        <div className="truncate font-medium text-white">{item.merchant}</div>
                      </div>
                      <div className="text-right text-lg font-semibold text-white">
                        {money(item.amount)}
                      </div>
                    </div>
                  </div>
                ))
              )}
            </div>
          </div>

          <div className="rounded-3xl border border-white/10 bg-white/5 p-6 shadow-xl min-w-0">
            <div className="flex items-center justify-between">
              <h2 className="text-xl font-semibold">Financial Read</h2>
              <span className="text-sm text-white/45">Quick operational view</span>
            </div>

            <div className="mt-5 grid grid-cols-2 gap-4">
              <div className="rounded-2xl border border-white/10 bg-black/20 p-4">
                <div className="text-sm text-white/50">Income (30d)</div>
                <div className="mt-2 text-2xl font-semibold">
                  {money(summary?.income_30d)}
                </div>
              </div>
              <div className="rounded-2xl border border-white/10 bg-black/20 p-4">
                <div className="text-sm text-white/50">Operating Spend (30d)</div>
                <div className="mt-2 text-2xl font-semibold">
                  {money(summary?.adjusted_spend_30d ?? summary?.spend_30d)}
                </div>
              </div>
              <div className="rounded-2xl border border-white/10 bg-black/20 p-4">
                <div className="text-sm text-white/50">Net (30d)</div>
                <div className="mt-2 text-2xl font-semibold">
                  {money(summary?.adjusted_net_30d ?? summary?.net_30d)}
                </div>
              </div>
              <div className="rounded-2xl border border-white/10 bg-black/20 p-4">
                <div className="text-sm text-white/50">Transactions Analyzed</div>
                <div className="mt-2 text-2xl font-semibold">
                  {summary?.transactions_count ?? 0}
                </div>
              </div>
            </div>
          </div>
        </section>

        <section className="rounded-3xl border border-white/10 bg-white/5 p-6 shadow-xl min-w-0">
          <div className="flex items-center justify-between">
            <h2 className="text-xl font-semibold">Recent Large Transactions</h2>
            <span className="text-sm text-white/45">Detailed list</span>
          </div>

          <div className="mt-5 space-y-3">
            {!summary?.largest_transactions?.length ? (
              <p className="text-white/55">No transaction data yet.</p>
            ) : (
              summary.largest_transactions.map((txn, idx) => (
                <div
                  key={`${txn.date}-${txn.merchant}-${idx}`}
                  className="rounded-2xl border border-white/10 bg-black/20 p-4"
                >
                  <div className="flex flex-col gap-3 sm:flex-row sm:items-start sm:justify-between">
                    <div className="min-w-0">
                      <div className="truncate font-medium text-white">
                        {txn.merchant}
                      </div>
                      <div className="mt-1 text-sm text-white/50">
                        {txn.date} • {txn.category}
                        {txn.bucket ? ` • ${txn.bucket}` : ""}
                        {txn.recurring ? " • recurring" : ""}
                      </div>
                    </div>
                    <div className="text-left sm:text-right">
                      <div className="text-lg font-semibold text-white">
                        {money(txn.amount)}
                      </div>
                    </div>
                  </div>
                </div>
              ))
            )}
          </div>
        </section>
      </div>
    </main>
  );
}
 
