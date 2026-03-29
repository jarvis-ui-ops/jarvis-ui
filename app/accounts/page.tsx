"use client";

import { useEffect, useMemo, useState } from "react";

type ManagedAccount = {
  account_id: string;
  name: string;
  display_name?: string;
  official_name?: string | null;
  subtype?: string;
  type?: string;
  holder_category?: string;
  mask?: string;
  include?: boolean;
  jarvis_type?: string;
  jarvis_views?: string[];
  balances?: {
    current?: number | null;
    available?: number | null;
    limit?: number | null;
  };
  override?: {
    friendly_name?: string | null;
    owner?: string | null;
    include?: boolean | null;
    notes?: string | null;
  };
};

function money(value: number | null | undefined) {
  if (value == null || Number.isNaN(value)) return "--";
  return `$${value.toLocaleString()}`;
}

export default function AccountsPage() {
  const apiBase = useMemo(
    () => process.env.NEXT_PUBLIC_API_URL || "http://127.0.0.1:8000",
    []
  );

  const [accounts, setAccounts] = useState<ManagedAccount[]>([]);
  const [status, setStatus] = useState("Loading account override manager...");
  const [loading, setLoading] = useState(false);
  const [savingId, setSavingId] = useState<string | null>(null);

  const [formState, setFormState] = useState<
    Record<
      string,
      {
        friendly_name: string;
        owner: string;
        include: boolean;
        notes: string;
      }
    >
  >({});

  async function loadAccounts() {
    try {
      setLoading(true);
      setStatus("Loading accounts...");

      const res = await fetch(`${apiBase}/accounts/manage`);
      const data = await res.json();

      if (!res.ok) {
        throw new Error(data.detail || "Failed to load accounts");
      }

      const loaded = data.accounts || [];
      setAccounts(loaded);

      const nextState: Record<
        string,
        {
          friendly_name: string;
          owner: string;
          include: boolean;
          notes: string;
        }
      > = {};

      for (const acct of loaded) {
        nextState[acct.account_id] = {
          friendly_name: acct.override?.friendly_name || "",
          owner: acct.override?.owner || "",
          include:
            acct.override?.include === undefined || acct.override?.include === null
              ? true
              : !!acct.override?.include,
          notes: acct.override?.notes || "",
        };
      }

      setFormState(nextState);
      setStatus("Account override manager loaded.");
    } catch (err: any) {
      console.error("Accounts manager load error:", err);
      setStatus(`Accounts manager failed: ${err.message}`);
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    loadAccounts();
  }, [apiBase]);

  function updateField(
    accountId: string,
    field: "friendly_name" | "owner" | "include" | "notes",
    value: string | boolean
  ) {
    setFormState((prev) => ({
      ...prev,
      [accountId]: {
        friendly_name: prev[accountId]?.friendly_name || "",
        owner: prev[accountId]?.owner || "",
        include:
          prev[accountId]?.include === undefined ? true : prev[accountId].include,
        notes: prev[accountId]?.notes || "",
        [field]: value,
      },
    }));
  }

  async function saveOverride(accountId: string) {
    try {
      setSavingId(accountId);
      setStatus("Saving override...");

      const state = formState[accountId];

      const res = await fetch(`${apiBase}/accounts/override`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          account_id: accountId,
          friendly_name: state?.friendly_name || null,
          owner: state?.owner || null,
          include: state?.include ?? true,
          notes: state?.notes || null,
        }),
      });

      const data = await res.json();

      if (!res.ok) {
        throw new Error(data.detail || "Failed to save override");
      }

      await loadAccounts();
      setStatus("Override saved.");
    } catch (err: any) {
      console.error("Save override error:", err);
      setStatus(`Save failed: ${err.message}`);
    } finally {
      setSavingId(null);
    }
  }

  async function clearOverride(accountId: string) {
    try {
      setSavingId(accountId);
      setStatus("Clearing override...");

      const res = await fetch(`${apiBase}/accounts/override/${accountId}`, {
        method: "DELETE",
      });

      const data = await res.json();

      if (!res.ok) {
        throw new Error(data.detail || "Failed to clear override");
      }

      await loadAccounts();
      setStatus("Override cleared.");
    } catch (err: any) {
      console.error("Clear override error:", err);
      setStatus(`Clear failed: ${err.message}`);
    } finally {
      setSavingId(null);
    }
  }

  return (
    <main className="min-h-screen bg-neutral-950 text-white">
      <div className="mx-auto max-w-7xl px-6 py-8 space-y-6">
        <section className="rounded-3xl border border-white/10 bg-gradient-to-br from-emerald-500/10 via-white/5 to-white/0 p-8 shadow-2xl">
          <div className="flex flex-col gap-6 lg:flex-row lg:items-end lg:justify-between">
            <div className="max-w-3xl">
              <div className="inline-flex items-center rounded-full border border-emerald-400/20 bg-emerald-400/10 px-3 py-1 text-xs font-medium text-emerald-300">
                Jarvis • Account Override Manager
              </div>
              <h1 className="mt-4 text-4xl font-semibold tracking-tight">
                Account Overrides
              </h1>
              <p className="mt-3 max-w-2xl text-base text-white/65">
                Rename accounts, assign them to finance, boutique, or investments,
                and include or exclude them from Jarvis reporting.
              </p>
              <p className="mt-4 text-sm text-emerald-300">{status}</p>
            </div>

            <div className="flex flex-wrap gap-3">
              <button
                onClick={loadAccounts}
                disabled={loading}
                className="rounded-2xl bg-emerald-400 px-5 py-3 font-semibold text-black transition hover:opacity-90 disabled:cursor-not-allowed disabled:opacity-50"
              >
                {loading ? "Refreshing..." : "Refresh Accounts"}
              </button>
            </div>
          </div>
        </section>

        <section className="grid gap-4 md:grid-cols-2 xl:grid-cols-4">
          <div className="rounded-3xl border border-white/10 bg-white/5 p-6 shadow-xl">
            <div className="text-sm text-white/55">Total Accounts</div>
            <div className="mt-3 text-3xl font-semibold">{accounts.length}</div>
            <div className="mt-2 text-sm text-white/45">Loaded from Plaid</div>
          </div>

          <div className="rounded-3xl border border-white/10 bg-white/5 p-6 shadow-xl">
            <div className="text-sm text-white/55">Finance</div>
            <div className="mt-3 text-3xl font-semibold">
              {accounts.filter((a) => a.jarvis_views?.includes("finance") && a.include !== false).length}
            </div>
            <div className="mt-2 text-sm text-white/45">Included in finance</div>
          </div>

          <div className="rounded-3xl border border-white/10 bg-white/5 p-6 shadow-xl">
            <div className="text-sm text-white/55">Boutique</div>
            <div className="mt-3 text-3xl font-semibold">
              {accounts.filter((a) => a.jarvis_views?.includes("boutique") && a.include !== false).length}
            </div>
            <div className="mt-2 text-sm text-white/45">Included in boutique</div>
          </div>

          <div className="rounded-3xl border border-white/10 bg-white/5 p-6 shadow-xl">
            <div className="text-sm text-white/55">Investments</div>
            <div className="mt-3 text-3xl font-semibold">
              {accounts.filter((a) => a.jarvis_views?.includes("investments") && a.include !== false).length}
            </div>
            <div className="mt-2 text-sm text-white/45">Included in investments</div>
          </div>
        </section>

        <section className="space-y-4">
          {accounts.length === 0 ? (
            <div className="rounded-3xl border border-white/10 bg-white/5 p-6 shadow-xl text-white/60">
              No accounts loaded yet.
            </div>
          ) : (
            accounts.map((acct) => {
              const state = formState[acct.account_id] || {
                friendly_name: "",
                owner: "",
                include: true,
                notes: "",
              };

              return (
                <div
                  key={acct.account_id}
                  className="rounded-3xl border border-white/10 bg-white/5 p-6 shadow-xl"
                >
                  <div className="flex flex-col gap-5 xl:flex-row xl:items-start xl:justify-between">
                    <div className="min-w-0 xl:w-[32%]">
                      <div className="text-lg font-semibold text-white truncate">
                        {acct.display_name || acct.name}
                      </div>
                      <div className="mt-1 text-sm text-white/45">
                        {acct.official_name || acct.name}
                      </div>

                      <div className="mt-4 grid grid-cols-2 gap-3 text-sm">
                        <div className="rounded-2xl border border-white/10 bg-black/20 p-3">
                          <div className="text-white/45">Type</div>
                          <div className="mt-1 font-medium text-white">
                            {acct.type || "--"} / {acct.subtype || "--"}
                          </div>
                        </div>
                        <div className="rounded-2xl border border-white/10 bg-black/20 p-3">
                          <div className="text-white/45">Jarvis Type</div>
                          <div className="mt-1 font-medium text-white">
                            {acct.jarvis_type || "--"}
                          </div>
                        </div>
                        <div className="rounded-2xl border border-white/10 bg-black/20 p-3">
                          <div className="text-white/45">Current</div>
                          <div className="mt-1 font-medium text-white">
                            {money(acct.balances?.current)}
                          </div>
                        </div>
                        <div className="rounded-2xl border border-white/10 bg-black/20 p-3">
                          <div className="text-white/45">Available</div>
                          <div className="mt-1 font-medium text-white">
                            {money(acct.balances?.available)}
                          </div>
                        </div>
                      </div>

                      <div className="mt-4 text-xs text-white/40 break-all">
                        account_id: {acct.account_id}
                      </div>
                    </div>

                    <div className="xl:w-[68%]">
                      <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-4">
                        <div>
                          <label className="mb-2 block text-sm font-medium text-white/70">
                            Friendly Name
                          </label>
                          <input
                            value={state.friendly_name}
                            onChange={(e) =>
                              updateField(acct.account_id, "friendly_name", e.target.value)
                            }
                            placeholder="Household Checking"
                            className="w-full rounded-2xl border border-white/10 bg-black/20 px-4 py-3 text-white outline-none placeholder:text-white/30"
                          />
                        </div>

                        <div>
                          <label className="mb-2 block text-sm font-medium text-white/70">
                            Owner / Dashboard
                          </label>
                          <select
                            value={state.owner}
                            onChange={(e) =>
                              updateField(acct.account_id, "owner", e.target.value)
                            }
                            className="w-full rounded-2xl border border-white/10 bg-black/20 px-4 py-3 text-white outline-none"
                          >
                            <option value="">Auto classify</option>
                            <option value="personal">Personal / Finance</option>
                            <option value="boutique">Boutique</option>
                            <option value="investments">Investments</option>
                          </select>
                        </div>

                        <div className="flex items-end">
                          <label className="flex items-center gap-3 rounded-2xl border border-white/10 bg-black/20 px-4 py-3 text-sm text-white">
                            <input
                              type="checkbox"
                              checked={state.include}
                              onChange={(e) =>
                                updateField(acct.account_id, "include", e.target.checked)
                              }
                            />
                            Include in reporting
                          </label>
                        </div>

                        <div>
                          <label className="mb-2 block text-sm font-medium text-white/70">
                            Notes
                          </label>
                          <input
                            value={state.notes}
                            onChange={(e) =>
                              updateField(acct.account_id, "notes", e.target.value)
                            }
                            placeholder="Optional note"
                            className="w-full rounded-2xl border border-white/10 bg-black/20 px-4 py-3 text-white outline-none placeholder:text-white/30"
                          />
                        </div>
                      </div>

                      <div className="mt-5 flex flex-wrap gap-3">
                        <button
                          onClick={() => saveOverride(acct.account_id)}
                          disabled={savingId === acct.account_id}
                          className="rounded-2xl bg-emerald-400 px-5 py-3 font-semibold text-black transition hover:opacity-90 disabled:cursor-not-allowed disabled:opacity-50"
                        >
                          {savingId === acct.account_id ? "Saving..." : "Save Override"}
                        </button>

                        <button
                          onClick={() => clearOverride(acct.account_id)}
                          disabled={savingId === acct.account_id}
                          className="rounded-2xl border border-white/10 bg-white/5 px-5 py-3 font-medium text-white transition hover:bg-white/10 disabled:cursor-not-allowed disabled:opacity-50"
                        >
                          Clear Override
                        </button>
                      </div>

                      <div className="mt-4 text-sm text-white/45">
                        Current views: {(acct.jarvis_views || []).join(", ") || "--"}
                      </div>
                    </div>
                  </div>
                </div>
              );
            })
          )}
        </section>
      </div>
    </main>
  );
}
