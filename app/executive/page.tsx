"use client";

import { useEffect, useMemo, useState } from "react";

type FinanceSummary = {
  total_balance: number;
  adjusted_spend_30d?: number;
  spend_30d?: number;
  adjusted_net_30d?: number;
  net_30d?: number;
  burn_rate_daily?: number;
  runway_months?: number;
  top_categories?: { category: string; amount: number }[];
};

type BoutiqueSummary = {
  total_current: number;
  total_available: number;
  utilization_pct: number;
  sales: number;
  gross_profit: number;
  net_operating_income: number;
  low_stock_skus: number;
  accounts_receivable: number;
  accounts_payable: number;
};

type InvestmentSummary = {
  total_value: number;
  total_gain: number;
  total_gain_pct: number;
  cash_value: number;
  holdings_count: number;
  allocation_by_theme: { name: string; value: number }[];
};

type AlertItem = {
  category: string;
  severity: "critical" | "warning" | "opportunity" | "good" | "info" | string;
  title: string;
  message: string;
};

type HouseholdSummary = {
  personal_cash_and_accounts: number;
  investment_assets: number;
  investment_cash: number;
  boutique_accounts_receivable: number;
  boutique_current_balance: number;
  boutique_accounts_payable: number;
  total_visible_assets: number;
  total_visible_liabilities: number;
  estimated_visible_net_worth: number;
  liquid_capital: number;
  finance_net_30d: number;
  boutique_noi: number;
  portfolio_gain: number;
  executive_visible_wealth: number;
};

function money(value: number | null | undefined) {
  if (value == null || Number.isNaN(value)) return "--";
  return `$${value.toLocaleString()}`;
}

function pct(value: number | null | undefined) {
  if (value == null || Number.isNaN(value)) return "--";
  return `${value.toLocaleString()}%`;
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
    <div className="rounded-3xl border border-white/10 bg-white/5 p-6 shadow-xl">
      <div className="text-sm text-white/55">{label}</div>
      <div className="mt-3 text-3xl font-semibold">{value}</div>
      <div className="mt-2 text-sm text-white/45">{sublabel}</div>
    </div>
  );
}

function alertStyle(severity: string) {
  if (severity === "critical") return "border-red-400/30 bg-red-400/10 text-red-200";
  if (severity === "warning") return "border-amber-400/30 bg-amber-400/10 text-amber-200";
  if (severity === "opportunity") return "border-violet-400/30 bg-violet-400/10 text-violet-200";
  if (severity === "good") return "border-emerald-400/30 bg-emerald-400/10 text-emerald-200";
  return "border-cyan-400/30 bg-cyan-400/10 text-cyan-200";
}

export default function ExecutiveDashboardPage() {
  const apiBase = useMemo(
    () => process.env.NEXT_PUBLIC_API_URL || "http://127.0.0.1:8000",
    []
  );

  const [financeSummary, setFinanceSummary] = useState<FinanceSummary | null>(null);
  const [financeIntelligence, setFinanceIntelligence] = useState("");

  const [boutiqueSummary, setBoutiqueSummary] = useState<BoutiqueSummary | null>(null);
  const [boutiqueIntelligence, setBoutiqueIntelligence] = useState("");

  const [investmentSummary, setInvestmentSummary] = useState<InvestmentSummary | null>(null);
  const [investmentIntelligence, setInvestmentIntelligence] = useState("");

  const [householdSummary, setHouseholdSummary] = useState<HouseholdSummary | null>(null);
  const [householdIntelligence, setHouseholdIntelligence] = useState("");

  const [alerts, setAlerts] = useState<AlertItem[]>([]);

  const [status, setStatus] = useState("Loading executive dashboard...");
  const [loading, setLoading] = useState(false);

  async function loadExecutiveDashboard() {
    try {
      setLoading(true);
      setStatus("Loading executive dashboard...");

      const res = await fetch(`${apiBase}/dashboard/load`);
      const data = await res.json();

      if (!res.ok) {
        throw new Error(data.detail || "Failed to load dashboard");
      }

      setFinanceSummary(data.executive?.finance?.summary || null);
      setFinanceIntelligence(data.executive?.finance?.intelligence || "");

      setBoutiqueSummary(data.executive?.boutique?.summary || null);
      setBoutiqueIntelligence(data.executive?.boutique?.intelligence || "");

      setInvestmentSummary(data.executive?.investments?.summary || null);
      setInvestmentIntelligence(
        data.executive?.investments?.intelligence?.intelligence ||
          data.executive?.investments?.intelligence ||
          ""
      );

      setHouseholdSummary(data.household?.summary || null);
      setHouseholdIntelligence(data.household?.intelligence || "");

      setAlerts(data.alerts?.alerts || []);

      setStatus(
        `Executive dashboard loaded. Smart text cached for ${data.cache_seconds ?? 0}s.`
      );
    } catch (err: any) {
      console.error("Executive dashboard load error:", err);
      setStatus(`Executive dashboard failed: ${err.message}`);
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    loadExecutiveDashboard();
  }, []);

  const estimatedVisibleWealth =
    (financeSummary?.total_balance || 0) + (investmentSummary?.total_value || 0);

  return (
    <main className="min-h-screen bg-neutral-950 text-white">
      <div className="mx-auto max-w-7xl px-6 py-8 space-y-6">
        <section className="rounded-3xl border border-white/10 bg-gradient-to-br from-violet-500/10 via-white/5 to-white/0 p-8 shadow-2xl">
          <div className="flex flex-col gap-6 lg:flex-row lg:items-end lg:justify-between">
            <div className="max-w-3xl">
              <div className="inline-flex items-center rounded-full border border-violet-400/20 bg-violet-400/10 px-3 py-1 text-xs font-medium text-violet-300">
                Jarvis • Executive Command Center
              </div>
              <h1 className="mt-4 text-4xl font-semibold tracking-tight">
                Executive Dashboard
              </h1>
              <p className="mt-3 max-w-2xl text-base text-white/65">
                One view for personal finance, household balance sheet, boutique operations,
                investment exposure, executive commentary, and proactive alerts.
              </p>
              <p className="mt-4 text-sm text-violet-300">{status}</p>
            </div>

            <div className="flex flex-wrap gap-3">
              <button
                onClick={loadExecutiveDashboard}
                disabled={loading}
                className="rounded-2xl bg-violet-400 px-5 py-3 font-semibold text-black transition hover:opacity-90 disabled:cursor-not-allowed disabled:opacity-50"
              >
                {loading ? "Refreshing..." : "Refresh Executive View"}
              </button>
            </div>
          </div>
        </section>

        <section className="rounded-3xl border border-white/10 bg-white/5 p-6 shadow-xl">
          <div className="flex items-center justify-between">
            <h2 className="text-xl font-semibold">Executive Alerts</h2>
            <span className="text-sm text-white/45">{alerts.length} active alerts</span>
          </div>

          <div className="mt-5 grid gap-4 md:grid-cols-2">
            {!alerts.length ? (
              <div className="rounded-2xl border border-white/10 bg-black/20 p-4 text-white/60">
                No alerts loaded yet.
              </div>
            ) : (
              alerts.map((alert, index) => (
                <div
                  key={`${alert.category}-${alert.title}-${index}`}
                  className={`rounded-2xl border p-4 ${alertStyle(alert.severity)}`}
                >
                  <div className="flex items-center justify-between gap-4">
                    <div className="text-lg font-semibold">{alert.title}</div>
                    <div className="rounded-full border border-white/10 px-3 py-1 text-xs uppercase tracking-wide text-white/80">
                      {alert.category}
                    </div>
                  </div>
                  <div className="mt-2 text-xs uppercase tracking-wide text-white/60">
                    {alert.severity}
                  </div>
                  <div className="mt-3 text-sm leading-7 text-white/85">
                    {alert.message}
                  </div>
                </div>
              ))
            )}
          </div>
        </section>

        <section className="grid gap-4 md:grid-cols-2 xl:grid-cols-4">
          <MetricCard
            label="Visible Wealth"
            value={money(estimatedVisibleWealth)}
            sublabel="Finance balance + investment value"
          />
          <MetricCard
            label="Finance Net Flow"
            value={money(financeSummary?.adjusted_net_30d ?? financeSummary?.net_30d)}
            sublabel="30-day adjusted cash flow"
          />
          <MetricCard
            label="Boutique NOI"
            value={money(boutiqueSummary?.net_operating_income)}
            sublabel="Boutique net operating income"
          />
          <MetricCard
            label="Portfolio Gain"
            value={money(investmentSummary?.total_gain)}
            sublabel={
              investmentSummary
                ? `${investmentSummary.total_gain_pct}% unrealized`
                : "Portfolio performance"
            }
          />
        </section>

        <section className="grid gap-4 md:grid-cols-2 xl:grid-cols-4">
          <MetricCard
            label="Household Net Worth"
            value={money(householdSummary?.estimated_visible_net_worth)}
            sublabel="Visible assets minus visible liabilities"
          />
          <MetricCard
            label="Liquid Capital"
            value={money(householdSummary?.liquid_capital)}
            sublabel="Cash + liquid investment + boutique availability"
          />
          <MetricCard
            label="Visible Assets"
            value={money(householdSummary?.total_visible_assets)}
            sublabel="Personal + investment + boutique receivables"
          />
          <MetricCard
            label="Visible Liabilities"
            value={money(householdSummary?.total_visible_liabilities)}
            sublabel="Boutique current balance + payables"
          />
        </section>

        <section className="grid gap-6 lg:grid-cols-2">
          <div className="rounded-3xl border border-white/10 bg-white/5 p-6 shadow-xl">
            <div className="flex items-center justify-between">
              <h2 className="text-xl font-semibold">Household Balance Sheet</h2>
              <span className="rounded-full border border-emerald-400/20 bg-emerald-400/10 px-3 py-1 text-xs text-emerald-300">
                Household
              </span>
            </div>

            <div className="mt-5 grid gap-4 md:grid-cols-2">
              <div className="rounded-2xl border border-white/10 bg-black/20 p-4">
                <div className="text-sm text-white/50">Personal Cash & Accounts</div>
                <div className="mt-2 text-2xl font-semibold">
                  {money(householdSummary?.personal_cash_and_accounts)}
                </div>
              </div>
              <div className="rounded-2xl border border-white/10 bg-black/20 p-4">
                <div className="text-sm text-white/50">Investment Assets</div>
                <div className="mt-2 text-2xl font-semibold">
                  {money(householdSummary?.investment_assets)}
                </div>
              </div>
              <div className="rounded-2xl border border-white/10 bg-black/20 p-4">
                <div className="text-sm text-white/50">Investment Cash</div>
                <div className="mt-2 text-2xl font-semibold">
                  {money(householdSummary?.investment_cash)}
                </div>
              </div>
              <div className="rounded-2xl border border-white/10 bg-black/20 p-4">
                <div className="text-sm text-white/50">Boutique Receivables</div>
                <div className="mt-2 text-2xl font-semibold">
                  {money(householdSummary?.boutique_accounts_receivable)}
                </div>
              </div>
              <div className="rounded-2xl border border-white/10 bg-black/20 p-4">
                <div className="text-sm text-white/50">Boutique Current Balance</div>
                <div className="mt-2 text-2xl font-semibold">
                  {money(householdSummary?.boutique_current_balance)}
                </div>
              </div>
              <div className="rounded-2xl border border-white/10 bg-black/20 p-4">
                <div className="text-sm text-white/50">Boutique Payables</div>
                <div className="mt-2 text-2xl font-semibold">
                  {money(householdSummary?.boutique_accounts_payable)}
                </div>
              </div>
            </div>
          </div>

          <div className="rounded-3xl border border-white/10 bg-white/5 p-6 shadow-xl">
            <div className="flex items-center justify-between">
              <h2 className="text-xl font-semibold">Household Intelligence</h2>
              <span className="rounded-full border border-violet-400/20 bg-violet-400/10 px-3 py-1 text-xs text-violet-300">
                CFO View
              </span>
            </div>

            <div className="mt-5 rounded-2xl border border-white/10 bg-black/20 p-5">
              <div className="text-sm font-medium text-white/70">Jarvis Read</div>
              <div className="mt-3 whitespace-pre-wrap text-sm leading-7 text-white/80">
                {householdIntelligence || "No household commentary loaded yet."}
              </div>
            </div>
          </div>
        </section>

        <section className="grid gap-4 md:grid-cols-2 xl:grid-cols-4">
          <MetricCard
            label="Finance Burn Rate"
            value={money(financeSummary?.burn_rate_daily)}
            sublabel="Daily operating outflow"
          />
          <MetricCard
            label="Boutique Liquidity"
            value={money(boutiqueSummary?.total_available)}
            sublabel="Available boutique capacity"
          />
          <MetricCard
            label="Investment Cash"
            value={money(investmentSummary?.cash_value)}
            sublabel="Dry powder"
          />
          <MetricCard
            label="Boutique Credit Use"
            value={pct(boutiqueSummary?.utilization_pct)}
            sublabel="Current credit utilization"
          />
        </section>

        <section className="grid gap-6 xl:grid-cols-3">
          <div className="rounded-3xl border border-white/10 bg-white/5 p-6 shadow-xl">
            <div className="flex items-center justify-between">
              <h2 className="text-xl font-semibold">Personal Finance</h2>
              <span className="rounded-full border border-cyan-400/20 bg-cyan-400/10 px-3 py-1 text-xs text-cyan-300">
                Finance
              </span>
            </div>

            <div className="mt-5 grid gap-4">
              <div className="rounded-2xl border border-white/10 bg-black/20 p-4">
                <div className="text-sm text-white/50">Total Balance</div>
                <div className="mt-2 text-2xl font-semibold">
                  {money(financeSummary?.total_balance)}
                </div>
              </div>
              <div className="rounded-2xl border border-white/10 bg-black/20 p-4">
                <div className="text-sm text-white/50">Operating Spend</div>
                <div className="mt-2 text-2xl font-semibold">
                  {money(financeSummary?.adjusted_spend_30d ?? financeSummary?.spend_30d)}
                </div>
              </div>
              <div className="rounded-2xl border border-white/10 bg-black/20 p-4">
                <div className="text-sm text-white/50">Runway</div>
                <div className="mt-2 text-2xl font-semibold">
                  {financeSummary?.runway_months != null
                    ? `${financeSummary.runway_months} mo`
                    : "--"}
                </div>
              </div>

              <div className="mt-2 rounded-2xl border border-white/10 bg-black/20 p-5">
                <div className="text-sm font-medium text-white/70">Jarvis Read</div>
                <div className="mt-3 whitespace-pre-wrap text-sm leading-7 text-white/80">
                  {financeIntelligence || "No finance commentary loaded yet."}
                </div>
              </div>
            </div>
          </div>

          <div className="rounded-3xl border border-white/10 bg-white/5 p-6 shadow-xl">
            <div className="flex items-center justify-between">
              <h2 className="text-xl font-semibold">Boutique Business</h2>
              <span className="rounded-full border border-pink-400/20 bg-pink-400/10 px-3 py-1 text-xs text-pink-300">
                Boutique
              </span>
            </div>

            <div className="mt-5 grid gap-4">
              <div className="rounded-2xl border border-white/10 bg-black/20 p-4">
                <div className="text-sm text-white/50">Sales</div>
                <div className="mt-2 text-2xl font-semibold">
                  {money(boutiqueSummary?.sales)}
                </div>
              </div>
              <div className="rounded-2xl border border-white/10 bg-black/20 p-4">
                <div className="text-sm text-white/50">Gross Profit</div>
                <div className="mt-2 text-2xl font-semibold">
                  {money(boutiqueSummary?.gross_profit)}
                </div>
              </div>
              <div className="rounded-2xl border border-white/10 bg-black/20 p-4">
                <div className="text-sm text-white/50">Low Stock SKUs</div>
                <div className="mt-2 text-2xl font-semibold">
                  {boutiqueSummary?.low_stock_skus ?? "--"}
                </div>
              </div>

              <div className="mt-2 rounded-2xl border border-white/10 bg-black/20 p-5">
                <div className="text-sm font-medium text-white/70">Jarvis Read</div>
                <div className="mt-3 whitespace-pre-wrap text-sm leading-7 text-white/80">
                  {boutiqueIntelligence || "No boutique commentary loaded yet."}
                </div>
              </div>
            </div>
          </div>

          <div className="rounded-3xl border border-white/10 bg-white/5 p-6 shadow-xl">
            <div className="flex items-center justify-between">
              <h2 className="text-xl font-semibold">Investments</h2>
              <span className="rounded-full border border-blue-400/20 bg-blue-400/10 px-3 py-1 text-xs text-blue-300">
                Portfolio
              </span>
            </div>

            <div className="mt-5 grid gap-4">
              <div className="rounded-2xl border border-white/10 bg-black/20 p-4">
                <div className="text-sm text-white/50">Portfolio Value</div>
                <div className="mt-2 text-2xl font-semibold">
                  {money(investmentSummary?.total_value)}
                </div>
              </div>
              <div className="rounded-2xl border border-white/10 bg-black/20 p-4">
                <div className="text-sm text-white/50">Cash</div>
                <div className="mt-2 text-2xl font-semibold">
                  {money(investmentSummary?.cash_value)}
                </div>
              </div>
              <div className="rounded-2xl border border-white/10 bg-black/20 p-4">
                <div className="text-sm text-white/50">Holdings</div>
                <div className="mt-2 text-2xl font-semibold">
                  {investmentSummary?.holdings_count ?? "--"}
                </div>
              </div>

              <div className="mt-2 rounded-2xl border border-white/10 bg-black/20 p-5">
                <div className="text-sm font-medium text-white/70">Jarvis Read</div>
                <div className="mt-3 whitespace-pre-wrap text-sm leading-7 text-white/80">
                  {investmentIntelligence || "No portfolio commentary loaded yet."}
                </div>
              </div>
            </div>
          </div>
        </section>

        <section className="grid gap-6 lg:grid-cols-2">
          <div className="rounded-3xl border border-white/10 bg-white/5 p-6 shadow-xl">
            <div className="flex items-center justify-between">
              <h2 className="text-xl font-semibold">Top Finance Categories</h2>
              <span className="text-sm text-white/45">30-day spend</span>
            </div>

            <div className="mt-5 space-y-3">
              {!financeSummary?.top_categories?.length ? (
                <p className="text-white/55">No finance category data yet.</p>
              ) : (
                financeSummary.top_categories.map((item) => (
                  <div
                    key={item.category}
                    className="rounded-2xl border border-white/10 bg-black/20 p-4"
                  >
                    <div className="flex items-center justify-between gap-4">
                      <div className="font-medium text-white">
                        {item.category.replaceAll("_", " ")}
                      </div>
                      <div className="font-semibold text-white">
                        {money(item.amount)}
                      </div>
                    </div>
                  </div>
                ))
              )}
            </div>
          </div>

          <div className="rounded-3xl border border-white/10 bg-white/5 p-6 shadow-xl">
            <div className="flex items-center justify-between">
              <h2 className="text-xl font-semibold">Investment Themes</h2>
              <span className="text-sm text-white/45">Allocation mix</span>
            </div>

            <div className="mt-5 space-y-3">
              {!investmentSummary?.allocation_by_theme?.length ? (
                <p className="text-white/55">No allocation data yet.</p>
              ) : (
                investmentSummary.allocation_by_theme.map((item) => (
                  <div
                    key={item.name}
                    className="rounded-2xl border border-white/10 bg-black/20 p-4"
                  >
                    <div className="flex items-center justify-between gap-4">
                      <div className="font-medium text-white">{item.name}</div>
                      <div className="font-semibold text-white">
                        {money(item.value)}
                      </div>
                    </div>
                  </div>
                ))
              )}
            </div>
          </div>
        </section>
      </div>
    </main>
  );
}