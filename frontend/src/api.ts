import type {
  ComparisonRequest,
  ComparisonResponse,
  InstrumentDetail,
  OpportunitiesResponse,
  PearChatResponse,
  UserSettings,
  WatchlistEntry,
} from "./types";

async function fetchJson<T>(url: string, init?: RequestInit): Promise<T> {
  const res = await fetch(url, {
    headers: { "Content-Type": "application/json", ...(init?.headers || {}) },
    ...init,
  });
  if (!res.ok) {
    const text = await res.text();
    throw new Error(`API ${res.status}: ${text}`);
  }
  return res.json() as Promise<T>;
}

export function formatInr(val: number): string {
  return new Intl.NumberFormat("en-IN", {
    style: "currency",
    currency: "INR",
    maximumFractionDigits: 0,
  }).format(val);
}

export function formatShortDate(iso: string): string {
  try {
    return new Date(iso).toLocaleString("en-IN", {
      timeZone: "Asia/Kolkata",
      day: "2-digit",
      month: "short",
      year: "numeric",
      hour: "2-digit",
      minute: "2-digit",
    });
  } catch {
    return iso;
  }
}

export const api = {
  getOpportunities: (params: {
    asset_type?: string;
    horizon?: string;
    risk?: string;
    include_caution?: boolean;
    include_insufficient?: boolean;
    sort_by?: string;
    q?: string;
  }) => {
    const sp = new URLSearchParams();
    Object.entries(params).forEach(([k, v]) => {
      if (v !== undefined && v !== null && v !== "") {
        sp.set(k, String(v));
      }
    });
    return fetchJson<OpportunitiesResponse>(`/api/opportunities?${sp.toString()}`);
  },
  refreshLiveData: () =>
    fetchJson<{
      refreshed_count: number;
      updated_instruments: string[];
      errors: string[];
      last_refresh_at?: string | null;
    }>("/api/data-refresh", { method: "POST" }),
  getOpportunityDetail: (id: string) =>
    fetchJson<InstrumentDetail>(`/api/opportunities/${encodeURIComponent(id)}`),
  runComparison: (req: ComparisonRequest) =>
    fetchJson<ComparisonResponse>("/api/comparisons", {
      method: "POST",
      body: JSON.stringify(req),
    }),
  askPear: (payload: {
    message: string;
    instrument_id?: string;
    selected_scenario?: "best" | "base" | "worst";
    comparison_context?: ComparisonRequest;
    session_id?: string;
  }) =>
    fetchJson<PearChatResponse>("/api/pear/chat", {
      method: "POST",
      body: JSON.stringify(payload),
    }),
  getModelEvaluations: () => fetchJson<{
    is_demo_data: boolean;
    model_version: string;
    calibration_status: string;
    disclosure: string;
    records: InstrumentDetail["historical_predictions"];
  }>("/api/model-evaluations"),
  getDataStatus: () => fetchJson<{
    is_demo_data: boolean;
    analysis_as_of: string;
    data_as_of: string;
    coverage: {
      total_instruments: number;
      valid: number;
      conflicting: number;
      insufficient_abstained: number;
    };
    source_hierarchy_policy: string[];
    sources: InstrumentDetail["evidence"];
  }>("/api/data-status"),
  getWatchlist: () => fetchJson<WatchlistEntry[]>("/api/watchlist"),
  addWatchlist: (instrument_id: string, note?: string) =>
    fetchJson<WatchlistEntry>("/api/watchlist", {
      method: "POST",
      body: JSON.stringify({ instrument_id, note }),
    }),
  removeWatchlist: (instrument_id: string) =>
    fetchJson<{ removed: boolean }>(`/api/watchlist/${encodeURIComponent(instrument_id)}`, {
      method: "DELETE",
    }),
  getSettings: () => fetchJson<UserSettings>("/api/settings"),
  saveSettings: (s: UserSettings) =>
    fetchJson<UserSettings>("/api/settings", {
      method: "PUT",
      body: JSON.stringify(s),
    }),
};
