"use client";

import { useEffect, useMemo, useState } from "react";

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

type InvestmentAccount = {
  account_id: string;
  name: string;
  display_name?: string;
  subtype?: string;
  mask?: string;
  include?: boolean;
  balances?: {
    current?: number | null;
    available?: number | null;
  };
  jarvis_type?: string;
  jarvis_views?: string[];
};

type Holding = {
  ticker: string;
  name: string;
  shares: number;
  price: number;
  cost_basis: number;
  account: string;
  theme: string;
  market_value: number;
  cost_value: number;
  unrealized_gain: number;
  unrealized_gain_pct: number;
  weight_pct: number;
};

type InvestmentSummary = {
  total_value: number;
  total_cost: number;
  total_gain: number;
  total_gain_pct: number;
  cash_value: number;
  holdings_count: number;
  allocation_by_theme: { name: string; value: number }[];
  allocation_by_account: { name: string; value: number }[];
  holdings: Holding[];
};

function money(value: number | null | undefined) {
  if (value == null || Number.isNaN(value)) return "--";
  return `$${value.toLocaleString()}`;
}

export default function InvestmentsPage() {
  const apiBase = useMemo(
    () => process.env.NEXT_PUBLIC_API_URL || "http://127.0.0.1:8000",
    []
  );

  const [accounts, setAccounts] = useState<InvestmentAccount[]>([]);
  const [summary, setSummary] = useState<InvestmentSummary | null>(null);
  const [intelligence, setIntelligence] = useState("");
  const [status, setStatus] = useState("Loading investments...");
  const [loading, setLoading] = useState(false);

  async function loadAll() {
    try {
      setLoading(true);
      setStatus("Loading investment accounts...");

      const [accountsRes, summaryRes, commandRes] = await Promise.all([
        fetch(`${apiBase}/plaid/accounts/investments`),
        fetch(`${apiBase}/investments/summary`),
        fetch(`${apiBase}/command`, {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
          },
          body: JSON.stringify({ command: "investment summary" }),
        }),
      ]);

      const accountsData = await accountsRes.json();
      const summaryData = await summaryRes.json();
      const commandData = await commandRes.json();

      if (!accountsRes.ok) {
        throw new Error(accountsData.detail || "Failed to load investment accounts");
      }
      if (!summaryRes.ok) {
        throw new Error(summaryData.detail || "Failed to load investment summary");
      }
      if (!commandRes.ok) {
        throw new Error(commandData.detail || "Failed to load investment intelligence");
      }

      setAccounts(accountsData.accounts || []);
      setSummary(summaryData || null);
      setIntelligence(normalizeIntelligence(commandData.answer || ""));
      setStatus("Investment dashboard loaded.");
    } catch (err: any) {
      console.error("Investments load error:", err);
      setStatus(`Investments failed: ${err.message}`);
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    loadAll();
  }, []);

  return (
    <main className="min-h-screen bg-neutral-950 text-white">
      <div className="mx-auto max-w-7xl px-6 py-8 space-y-6">
        <section className="rounded-3xl border border-white/10 bg-gradient-to-br from-blue-500/10 via-white/5 to-white/0 p-8 shadow-2xl">
          <div className="flex flex-col gap-6 lg:flex-row lg:items-end lg:justify-between">
            <div className="max-w-3xl">
              <div className="inline-flex items-center rounded-full border border-blue-400/20 bg-blue-400/10 px-3 py-1 text-xs font-medium text-blue-300">
                Jarvis • Investments Command Center
              </div>
              <h1 className="mt-4 text-4xl font-semibold tracking-tight">
                Investment Dashboard
              </h1>
              <p className="mt-3 max-w-2xl text-base text-white/65">
                Investment accounts, holdings, allocation, and AI-generated portfolio commentary.
              </p>
              <p className="mt-4 text-sm text-blue-300">{status}</p>
            </div>

            <div className="flex flex-wrap gap-3">
              <button
                onClick={loadAll}
                disabled={loading}
                className="rounded-2xl bg-blue-400 px-5 py-3 font-semibold text-black transition hover:opacity-90 disabled:cursor-not-allowed disabled:opacity-50"
              >
                {loading ? "Refreshing..." : "Refresh Investments"}
              </button>
            </div>
          </div>
        </section>

        <section className="grid gap-4 md:grid-cols-2 xl:grid-cols-4">
          <div className="rounded-3xl border border-white/10 bg-white/5 p-6 shadow-xl">
            <div className="text-sm text-white/55">Investment Accounts</div>
            <div className="mt-3 text-3xl font-semibold">{accounts.length}</div>
            <div className="mt-2 text-sm text-white/45">Plaid-classified investment accounts</div>
          </div>

          <div className="rounded-3xl border border-white/10 bg-white/5 p-6 shadow-xl">
            <div className="text-sm text-white/55">Portfolio Value</div>
            <div className="mt-3 text-3xl font-semibold">{money(summary?.total_value)}</div>
            <div className="mt-2 text-sm text-white/45">Across modeled holdings</div>
          </div>

          <div className="rounded-3xl border border-white/10 bg-white/5 p-6 shadow-xl">
            <div className="text-sm text-white/55">Unrealized Gain</div>
            <div className="mt-3 text-3xl font-semibold">{money(summary?.total_gain)}</div>
            <div className="mt-2 text-sm text-white/45">
              {summary ? `${summary.total_gain_pct}% total return` : "Portfolio performance"}
            </div>
          </div>

          <div className="rounded-3xl border border-white/10 bg-white/5 p-6 shadow-xl">
            <div className="text-sm text-white/55">Cash</div>
            <div className="mt-3 text-3xl font-semibold">{money(summary?.cash_value)}</div>
            <div className="mt-2 text-sm text-white/45">Dry powder / flexibility</div>
          </div>
        </section>

        <section className="grid gap-6 xl:grid-cols-[1fr_1.2fr]">
          <div className="rounded-3xl border border-white/10 bg-white/5 p-6 shadow-xl">
            <div className="flex items-center justify-between">
              <h2 className="text-xl font-semibold">Investment Accounts</h2>
              <span className="rounded-full border border-white/10 bg-white/5 px-3 py-1 text-xs text-white/60">
                {accounts.length} loaded
              </span>
            </div>

            <div className="mt-5 space-y-3">
              {accounts.length === 0 ? (
                <p className="text-white/55">No investment accounts loaded yet.</p>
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
                        </div>
                        <div className="mt-1 text-sm text-white/50">
                          {acct.subtype || "Investment Account"}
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

          <div className="rounded-3xl border border-white/10 bg-white/5 p-6 shadow-xl">
            <div className="flex items-center justify-between">
              <h2 className="text-xl font-semibold">Jarvis Investment Intelligence</h2>
              <span className="rounded-full border border-blue-400/20 bg-blue-400/10 px-3 py-1 text-xs text-blue-300">
                AI Commentary
              </span>
            </div>

            <div className="mt-5 rounded-2xl border border-white/10 bg-black/20 p-5">
              {intelligence ? (
                <div className="whitespace-pre-wrap text-[15px] leading-7 text-white/85">
                  {intelligence}
                </div>
              ) : (
                <p className="text-white/55">No investment intelligence loaded yet.</p>
              )}
            </div>
          </div>
        </section>

        <section className="rounded-3xl border border-white/10 bg-white/5 p-6 shadow-xl">
          <div className="flex items-center justify-between">
            <h2 className="text-xl font-semibold">Holdings</h2>
            <span className="text-sm text-white/45">Modeled portfolio</span>
          </div>

          <div className="mt-5 space-y-3">
            {!summary?.holdings?.length ? (
              <p className="text-white/55">No holdings loaded yet.</p>
            ) : (
              summary.holdings.map((holding) => (
                <div
                  key={`${holding.ticker}-${holding.account}`}
                  className="rounded-2xl border border-white/10 bg-black/20 p-4"
                >
                  <div className="flex flex-col gap-3 lg:flex-row lg:items-start lg:justify-between">
                    <div>
                      <div className="font-medium text-white">
                        {holding.ticker} • {holding.name}
                      </div>
                      <div className="mt-1 text-sm text-white/50">
                        {holding.account} • {holding.theme}
                      </div>
                    </div>
                    <div className="grid grid-cols-2 gap-4 text-sm lg:text-right">
                      <div>
                        <div className="text-white/45">Market Value</div>
                        <div className="font-semibold text-white">{money(holding.market_value)}</div>
                      </div>
                      <div>
                        <div className="text-white/45">Weight</div>
                        <div className="font-semibold text-white">{holding.weight_pct}%</div>
                      </div>
                      <div>
                        <div className="text-white/45">Gain</div>
                        <div className="font-semibold text-white">{money(holding.unrealized_gain)}</div>
                      </div>
                      <div>
                        <div className="text-white/45">Gain %</div>
                        <div className="font-semibold text-white">{holding.unrealized_gain_pct}%</div>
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
