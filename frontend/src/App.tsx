import { useEffect, useRef, useState } from "react";
import {
  Compass,
  Moon,
  RefreshCw,
  Search,
  Sparkles,
  Sun,
} from "lucide-react";
import { api, formatShortDate } from "./api";
import { CompareView } from "./components/CompareView";
import { InstrumentDetailView } from "./components/InstrumentDetailView";
import { OpportunityCard } from "./components/OpportunityCard";
import { PearPanel, type PearQueuedPrompt } from "./components/PearPanel";
import {
  DataTrustView,
  JournalView,
  SettingsView,
  WatchlistView,
} from "./components/SecondaryViews";
import type {
  ComparisonRequest,
  InstrumentDetail,
  OpportunitiesResponse,
  UserSettings,
  WatchlistEntry,
} from "./types";

type Tab = "radar" | "compare" | "journal" | "watchlist" | "trust" | "settings";

export function App() {
  const [tab, setTab] = useState<Tab>("radar");
  const [radar, setRadar] = useState<OpportunitiesResponse | null>(null);
  const [selectedDetail, setSelectedDetail] = useState<InstrumentDetail | null>(null);
  const [loadingRadar, setLoadingRadar] = useState(true);
  const [error, setError] = useState<string | null>(null);

  // Filters
  const [assetType, setAssetType] = useState("all");
  const [horizon, setHorizon] = useState("all");
  const [risk, setRisk] = useState("all");
  const [sortBy, setSortBy] = useState("score_desc");
  const [searchQuery, setSearchQuery] = useState("");

  // Watchlist & Settings
  const [watchlist, setWatchlist] = useState<WatchlistEntry[]>([]);
  const [settings, setSettings] = useState<UserSettings>({
    currency: "INR",
    timezone: "Asia/Kolkata",
    theme: "dark",
    show_caution_cards_by_default: true,
    show_insufficient_evidence_cards: true,
    demo_mode_acknowledged: true,
  });

  // Pear state
  const [pearMobileOpen, setPearMobileOpen] = useState(false);
  const [queuedPrompt, setQueuedPrompt] = useState<PearQueuedPrompt | null>(null);
  const [refreshingLive, setRefreshingLive] = useState(false);
  const autoRefreshedOnce = useRef(false);

  const handleRefreshLive = async () => {
    setRefreshingLive(true);
    try {
      await api.refreshLiveData();
      await loadRadar();
      if (selectedDetail) {
        const updated = await api.getOpportunityDetail(selectedDetail.instrument_id);
        setSelectedDetail(updated);
      }
    } catch (err) {
      setError(err instanceof Error ? err.message : "Live refresh failed");
    } finally {
      setRefreshingLive(false);
    }
  };

  const loadRadar = async (s: UserSettings = settings) => {
    setLoadingRadar(true);
    setError(null);
    try {
      const res = await api.getOpportunities({
        asset_type: assetType,
        horizon,
        risk,
        sort_by: sortBy,
        include_caution: s.show_caution_cards_by_default,
        include_insufficient: s.show_insufficient_evidence_cards,
        q: searchQuery,
      });
      setRadar(res);
      if (!autoRefreshedOnce.current && (res.live_count ?? 0) === 0) {
        autoRefreshedOnce.current = true;
        void api.refreshLiveData().then(() => loadRadar(s)).catch(() => {});
      }
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to load MoonUp Investment Radar");
    } finally {
      setLoadingRadar(false);
    }
  };

  useEffect(() => {
    void Promise.all([api.getSettings(), api.getWatchlist()])
      .then(([s, w]) => {
        setSettings(s);
        setWatchlist(w);
        document.documentElement.classList.toggle("dark", s.theme === "dark");
        return loadRadar(s);
      })
      .catch(() => {
        void loadRadar();
      });
  }, []);

  useEffect(() => {
    void loadRadar();
  }, [
    assetType,
    horizon,
    risk,
    sortBy,
    searchQuery,
    settings.show_caution_cards_by_default,
    settings.show_insufficient_evidence_cards,
  ]);

  const handleOpenDetail = async (id: string) => {
    try {
      const detail = await api.getOpportunityDetail(id);
      setSelectedDetail(detail);
      setTab("radar");
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to open instrument details");
    }
  };

  const handleToggleWatch = async (id: string) => {
    const exists = watchlist.some((w) => w.instrument_id === id);
    if (exists) {
      await api.removeWatchlist(id);
      setWatchlist((prev) => prev.filter((w) => w.instrument_id !== id));
    } else {
      const entry = await api.addWatchlist(id);
      setWatchlist((prev) => [entry, ...prev]);
    }
  };

  const handleUpdateSettings = async (next: UserSettings) => {
    setSettings(next);
    document.documentElement.classList.toggle("dark", next.theme === "dark");
    await api.saveSettings(next);
  };

  const triggerPear = (
    message: string,
    opts?: {
      instrument_id?: string;
      selected_scenario?: "best" | "base" | "worst";
      comparison_context?: ComparisonRequest;
    }
  ) => {
    setQueuedPrompt({
      id: Date.now(),
      message,
      instrument_id: opts?.instrument_id,
      selected_scenario: opts?.selected_scenario,
      comparison_context: opts?.comparison_context,
    });
    setPearMobileOpen(true);
  };

  const watchedSet = new Set(watchlist.map((w) => w.instrument_id));

  const assetTabs = [
    { key: "all", label: "All" },
    { key: "equity", label: "Stocks" },
    { key: "mutual_fund", label: "Mutual Funds & SIP" },
    { key: "gold", label: "Gold" },
    { key: "fixed_income", label: "Fixed Income" },
    { key: "others", label: "Others (PPF / REIT)" },
  ];

  const navItems: { key: Tab; label: string }[] = [
    { key: "radar", label: "Investment Radar" },
    { key: "compare", label: "Compare Assets" },
    { key: "watchlist", label: `Watchlist (${watchlist.length})` },
    { key: "journal", label: "Prediction Journal" },
    { key: "trust", label: "Data & Trust" },
    { key: "settings", label: "Settings" },
  ];

  return (
    <div className="min-h-screen bg-slate-50 text-slate-900 dark:bg-slate-950 dark:text-slate-100 flex flex-col">
      {/* Top Navbar */}
      <header className="sticky top-0 z-30 border-b border-slate-200 dark:border-slate-800 bg-white/95 dark:bg-slate-950/95 backdrop-blur">
        <div className="max-w-[1600px] mx-auto px-4 h-14 flex items-center justify-between gap-3">
          <div className="flex items-center gap-3">
            <button
              type="button"
              onClick={() => {
                setSelectedDetail(null);
                setTab("radar");
              }}
              className="flex items-center gap-2 font-extrabold text-base tracking-tight text-slate-900 dark:text-white"
            >
              <span className="inline-flex items-center justify-center w-7 h-7 rounded-lg bg-emerald-600 text-white">
                <Compass className="w-4 h-4" aria-hidden="true" />
              </span>
              <span>MoonUp</span>
            </button>
            <span className="hidden sm:inline-flex items-center rounded-md border border-sky-300 dark:border-sky-800 bg-sky-50 dark:bg-sky-950/60 px-2 py-0.5 text-[10px] font-bold uppercase tracking-wide text-sky-700 dark:text-sky-300">
              {radar?.live_count ? `India First · ${radar.live_count} Live Feeds` : "India First · Personal Mode"}
            </span>
          </div>

          <nav aria-label="Primary Navigation" className="hidden md:flex items-center gap-1">
            {navItems.map((n) => (
              <button
                key={n.key}
                type="button"
                onClick={() => {
                  setTab(n.key);
                  if (n.key !== "radar") setSelectedDetail(null);
                }}
                className={`rounded-lg px-3 py-1.5 text-xs font-semibold transition-colors ${
                  tab === n.key
                    ? "bg-slate-900 text-white dark:bg-slate-100 dark:text-slate-950"
                    : "text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800"
                }`}
              >
                {n.label}
              </button>
            ))}
          </nav>

          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() =>
                void handleUpdateSettings({
                  ...settings,
                  theme: settings.theme === "dark" ? "light" : "dark",
                })
              }
              aria-label="Toggle light or dark theme"
              className="rounded-lg border border-slate-200 dark:border-slate-800 p-2 text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800"
            >
              {settings.theme === "dark" ? (
                <Sun className="w-4 h-4" aria-hidden="true" />
              ) : (
                <Moon className="w-4 h-4" aria-hidden="true" />
              )}
            </button>
          </div>
        </div>

        {/* Mobile Nav Strip */}
        <div className="md:hidden flex gap-1 overflow-x-auto px-4 pb-2">
          {navItems.map((n) => (
            <button
              key={n.key}
              type="button"
              onClick={() => {
                setTab(n.key);
                if (n.key !== "radar") setSelectedDetail(null);
              }}
              className={`shrink-0 rounded-md px-2.5 py-1 text-xs font-semibold ${
                tab === n.key
                  ? "bg-slate-900 text-white dark:bg-slate-100 dark:text-slate-950"
                  : "text-slate-600 dark:text-slate-300 bg-slate-100 dark:bg-slate-900"
              }`}
            >
              {n.label}
            </button>
          ))}
        </div>
      </header>

      {/* Main Content + Persistent Pear Desktop Sidebar */}
      <div className="flex-1 max-w-[1600px] w-full mx-auto flex">
        <main className="flex-1 min-w-0 p-4 sm:p-6 pb-20 lg:pb-8">
          {error && (
            <div className="mb-4 rounded-xl border border-rose-300 bg-rose-50 dark:bg-rose-950/50 dark:border-rose-800 p-3 text-xs text-rose-800 dark:text-rose-200">
              {error}
            </div>
          )}

          {tab === "radar" && selectedDetail && (
            <InstrumentDetailView
              detail={selectedDetail}
              isWatched={watchedSet.has(selectedDetail.instrument_id)}
              onBack={() => setSelectedDetail(null)}
              onToggleWatch={(id) => void handleToggleWatch(id)}
              onAskPear={(prompt, scenario) =>
                triggerPear(
                  prompt || `Tell me about ${selectedDetail.name}`,
                  {
                    instrument_id: selectedDetail.instrument_id,
                    selected_scenario: scenario,
                  }
                )
              }
            />
          )}

          {tab === "radar" && !selectedDetail && (
            <div className="space-y-5">
              {/* Proactive Radar Header */}
              <section className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-5 shadow-sm">
                <div className="flex flex-col md:flex-row md:items-center justify-between gap-3">
                  <div>
                    <div className="flex items-center gap-2">
                      <h1 className="text-xl font-extrabold text-slate-900 dark:text-white">
                        Investment Radar
                      </h1>
                      <span className="inline-flex items-center gap-1 rounded-full bg-emerald-50 dark:bg-emerald-950/60 border border-emerald-200 dark:border-emerald-800 px-2.5 py-0.5 text-[11px] font-semibold text-emerald-700 dark:text-emerald-300">
                        <Sparkles className="w-3 h-3" aria-hidden="true" />
                        Proactive · Opportunity-First
                      </span>
                    </div>
                    <p className="text-xs text-slate-600 dark:text-slate-400 mt-1">
                      Validated demo candidates surfaced automatically across Indian equities, mutual fund SIPs, gold, bonds, FDs, PPF, and REITs. Click any card for Best/Base/Worst scenarios and source citations.
                    </p>
                  </div>

                  {radar && (
                    <div className="flex flex-col md:items-end gap-1.5 text-[11px] text-slate-500 dark:text-slate-400 shrink-0">
                      <div className="flex items-center gap-2">
                        <button
                          type="button"
                          onClick={() => void handleRefreshLive()}
                          disabled={refreshingLive}
                          className="inline-flex items-center gap-1.5 rounded-lg border border-emerald-400/60 dark:border-emerald-700 bg-emerald-50 dark:bg-emerald-950/50 px-2.5 py-1 text-xs font-semibold text-emerald-700 dark:text-emerald-300 hover:bg-emerald-100 dark:hover:bg-emerald-900/60 disabled:opacity-60"
                        >
                          <RefreshCw className={`w-3.5 h-3.5 ${refreshingLive ? "animate-spin" : ""}`} aria-hidden="true" />
                          {refreshingLive ? "Refreshing Live Feeds..." : "Refresh Live Data"}
                        </button>
                      </div>
                      <div>
                        Live feeds: <strong className="text-emerald-600 dark:text-emerald-400">{radar.live_count ?? 0}</strong> ·
                        Qualified: <strong>{radar.qualified_count}</strong> / {radar.total_returned} shown
                      </div>
                      <div>
                        {radar.last_live_refresh_at
                          ? `Last live sync: ${formatShortDate(radar.last_live_refresh_at)}`
                          : `Reference as of: ${formatShortDate(radar.data_as_of)}`}
                      </div>
                    </div>
                  )}
                </div>

                {/* Asset Tabs */}
                <div className="mt-4 flex flex-wrap gap-1.5" role="tablist" aria-label="Asset Class Filter">
                  {assetTabs.map((t) => (
                    <button
                      key={t.key}
                      type="button"
                      role="tab"
                      aria-selected={assetType === t.key}
                      onClick={() => setAssetType(t.key)}
                      className={`rounded-lg px-3 py-1.5 text-xs font-semibold transition-colors ${
                        assetType === t.key
                          ? "bg-sky-600 text-white"
                          : "bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-300 hover:bg-slate-200 dark:hover:bg-slate-700"
                      }`}
                    >
                      {t.label}
                    </button>
                  ))}
                </div>

                {/* Secondary Filters */}
                <div className="mt-3 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-2.5">
                  <div className="relative">
                    <Search className="w-3.5 h-3.5 text-slate-400 absolute left-3 top-2.5" aria-hidden="true" />
                    <input
                      type="text"
                      value={searchQuery}
                      onChange={(e) => setSearchQuery(e.target.value)}
                      placeholder="Search ticker, fund, bond..."
                      aria-label="Search instruments"
                      className="w-full rounded-lg border border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-slate-950 pl-8 pr-3 py-1.5 text-xs"
                    />
                  </div>

                  <select
                    aria-label="Filter by horizon"
                    value={horizon}
                    onChange={(e) => setHorizon(e.target.value)}
                    className="rounded-lg border border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-slate-950 px-3 py-1.5 text-xs"
                  >
                    <option value="all">Horizon: All</option>
                    <option value="short">Short (≤ 1 year)</option>
                    <option value="medium">Medium (1–3 years)</option>
                    <option value="long">Long (3+ years)</option>
                  </select>

                  <select
                    aria-label="Filter by risk level"
                    value={risk}
                    onChange={(e) => setRisk(e.target.value)}
                    className="rounded-lg border border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-slate-950 px-3 py-1.5 text-xs"
                  >
                    <option value="all">Risk: All Levels</option>
                    <option value="low">Low Risk</option>
                    <option value="moderate">Moderate Risk</option>
                    <option value="high">High Risk</option>
                    <option value="very_high">Very High Risk</option>
                  </select>

                  <select
                    aria-label="Sort opportunities"
                    value={sortBy}
                    onChange={(e) => setSortBy(e.target.value)}
                    className="rounded-lg border border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-slate-950 px-3 py-1.5 text-xs"
                  >
                    <option value="score_desc">Sort: Opportunity Score</option>
                    <option value="risk_asc">Sort: Lowest Risk First</option>
                    <option value="evidence_desc">Sort: Highest Evidence Quality</option>
                  </select>
                </div>
              </section>

              {/* Empty Gate Banner */}
              {radar?.empty_gate_message && (
                <div className="rounded-xl border border-slate-300 dark:border-slate-700 bg-slate-100 dark:bg-slate-900 p-5 text-center text-sm font-medium text-slate-700 dark:text-slate-300">
                  {radar.empty_gate_message}
                </div>
              )}

              {/* Cards Grid */}
              {loadingRadar ? (
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  {[1, 2, 3, 4].map((n) => (
                    <div
                      key={n}
                      className="h-48 rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 animate-pulse"
                    />
                  ))}
                </div>
              ) : (
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  {radar?.items.map((item) => (
                    <OpportunityCard
                      key={item.instrument_id}
                      item={item}
                      isWatched={watchedSet.has(item.instrument_id)}
                      onSelect={(id) => void handleOpenDetail(id)}
                      onToggleWatch={(id) => void handleToggleWatch(id)}
                    />
                  ))}
                </div>
              )}
            </div>
          )}

          {tab === "compare" && (
            <CompareView
              onAskPearComparison={(ctx) =>
                triggerPear(
                  `Compare ${ctx.cadence.replace("_", " ")} of ₹${ctx.amount_inr} for ${ctx.horizon_months} months across assets.`,
                  { comparison_context: ctx }
                )
              }
            />
          )}

          {tab === "watchlist" && (
            <WatchlistView
              items={radar?.items || []}
              watchlist={watchlist}
              onSelect={(id) => void handleOpenDetail(id)}
              onToggleWatch={(id) => void handleToggleWatch(id)}
            />
          )}

          {tab === "journal" && <JournalView />}
          {tab === "trust" && <DataTrustView />}
          {tab === "settings" && (
            <SettingsView settings={settings} onUpdate={(s) => void handleUpdateSettings(s)} />
          )}
        </main>

        <PearPanel
          activeInstrumentId={selectedDetail?.instrument_id}
          activeInstrumentName={selectedDetail?.name}
          queuedPrompt={queuedPrompt}
          isOpenMobile={pearMobileOpen}
          onCloseMobile={() => setPearMobileOpen(false)}
          onOpenMobile={() => setPearMobileOpen(true)}
        />
      </div>
    </div>
  );
}

export default App;
