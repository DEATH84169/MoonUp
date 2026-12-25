import React, { useEffect, useState } from "react";
import { BookOpenCheck, Database, Settings as SettingsIcon, Star } from "lucide-react";
import { api, formatShortDate } from "../api";
import type {
  ClaimEvidence,
  HistoricalPredictionRecord,
  InstrumentSummary,
  UserSettings,
  WatchlistEntry,
} from "../types";
import { OpportunityCard } from "./OpportunityCard";

export const JournalView: React.FC = () => {
  const [data, setData] = useState<{
    model_version: string;
    calibration_status: string;
    disclosure: string;
    records: HistoricalPredictionRecord[];
  } | null>(null);

  useEffect(() => {
    void api.getModelEvaluations().then(setData);
  }, []);

  if (!data) return <div className="text-sm text-slate-500">Loading prediction journal...</div>;

  return (
    <div className="space-y-4">
      <div className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-5">
        <h1 className="text-lg font-bold text-slate-900 dark:text-white flex items-center gap-2">
          <BookOpenCheck className="w-5 h-5 text-sky-500" aria-hidden="true" />
          Prediction Journal &amp; Calibration (Demo)
        </h1>
        <p className="text-xs text-slate-600 dark:text-slate-400 mt-1">{data.disclosure}</p>
        <div className="mt-3 flex flex-wrap gap-2 text-xs">
          <span className="rounded bg-slate-100 dark:bg-slate-800 px-2.5 py-1">
            Model: <strong>{data.model_version}</strong>
          </span>
          <span className="rounded bg-amber-50 dark:bg-amber-950/50 border border-amber-200 dark:border-amber-800 px-2.5 py-1 text-amber-800 dark:text-amber-300">
            Calibration Status: <strong className="uppercase">{data.calibration_status}</strong>
          </span>
        </div>
      </div>

      <div className="space-y-3">
        {data.records.map((rec) => (
          <div
            key={rec.prediction_id}
            className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-4 text-xs flex flex-col sm:flex-row sm:items-center justify-between gap-3"
          >
            <div>
              <div className="font-bold text-sm text-slate-900 dark:text-white">
                {rec.instrument_name}
              </div>
              <div className="text-slate-500 dark:text-slate-400 mt-0.5">
                Logged {rec.prediction_date} · Horizon: {rec.horizon_label} · Predicted:{" "}
                <strong>{rec.predicted_return_band}</strong>
              </div>
              <div className="mt-1.5 text-slate-700 dark:text-slate-300">
                <strong>Outcome:</strong> {rec.actual_outcome}
              </div>
              <div className="text-slate-500 dark:text-slate-400 mt-0.5">
                What changed: {rec.what_changed}
              </div>
            </div>
            <span
              className={`self-start rounded-md px-2.5 py-1 text-xs font-bold uppercase ${
                rec.outcome_status === "aligned"
                  ? "bg-emerald-100 text-emerald-800 dark:bg-emerald-950 dark:text-emerald-300"
                  : rec.outcome_status === "missed"
                  ? "bg-rose-100 text-rose-800 dark:bg-rose-950 dark:text-rose-300"
                  : "bg-slate-200 text-slate-800 dark:bg-slate-800 dark:text-slate-300"
              }`}
            >
              {rec.outcome_status}
            </span>
          </div>
        ))}
      </div>
    </div>
  );
};

export const DataTrustView: React.FC = () => {
  const [data, setData] = useState<{
    analysis_as_of: string;
    data_as_of: string;
    coverage: { total_instruments: number; valid: number; conflicting: number; insufficient_abstained: number };
    source_hierarchy_policy: string[];
    sources: ClaimEvidence[];
  } | null>(null);

  useEffect(() => {
    void api.getDataStatus().then(setData);
  }, []);

  if (!data) return <div className="text-sm text-slate-500">Loading data trust status...</div>;

  return (
    <div className="space-y-4">
      <div className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-5 space-y-3">
        <h1 className="text-lg font-bold text-slate-900 dark:text-white flex items-center gap-2">
          <Database className="w-5 h-5 text-sky-500" aria-hidden="true" />
          Data Provenance &amp; Source Trust System
        </h1>
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 text-xs">
          <div className="rounded-lg bg-slate-50 dark:bg-slate-950 p-3 border border-slate-200 dark:border-slate-800">
            <div className="text-slate-500">Total Coverage</div>
            <div className="text-lg font-bold">{data.coverage.total_instruments}</div>
          </div>
          <div className="rounded-lg bg-emerald-50 dark:bg-emerald-950/30 p-3 border border-emerald-200 dark:border-emerald-800">
            <div className="text-emerald-700 dark:text-emerald-300">Valid Demo Snapshots</div>
            <div className="text-lg font-bold">{data.coverage.valid}</div>
          </div>
          <div className="rounded-lg bg-rose-50 dark:bg-rose-950/30 p-3 border border-rose-200 dark:border-rose-800">
            <div className="text-rose-700 dark:text-rose-300">Conflicting / Caution</div>
            <div className="text-lg font-bold">{data.coverage.conflicting}</div>
          </div>
          <div className="rounded-lg bg-slate-100 dark:bg-slate-800 p-3 border border-slate-300 dark:border-slate-700">
            <div className="text-slate-600 dark:text-slate-300">Abstained (Insufficient)</div>
            <div className="text-lg font-bold">{data.coverage.insufficient_abstained}</div>
          </div>
        </div>
        <div className="text-xs">
          <strong className="text-slate-900 dark:text-white">Source Hierarchy Policy:</strong>
          <ul className="list-disc pl-4 mt-1 space-y-0.5 text-slate-600 dark:text-slate-300">
            {data.source_hierarchy_policy.map((p, i) => (
              <li key={i}>{p}</li>
            ))}
          </ul>
        </div>
      </div>

      <div className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-4 space-y-2">
        <h2 className="text-sm font-bold text-slate-900 dark:text-white">
          Registered Evidence Artifacts ({data.sources.length})
        </h2>
        {data.sources.map((s) => (
          <div key={s.source_id} className="rounded-lg border border-slate-200 dark:border-slate-800 p-3 text-xs">
            <div className="font-semibold text-slate-900 dark:text-white">{s.title}</div>
            <div className="text-slate-500 dark:text-slate-400">
              {s.source_tier_label} · {s.document_ref} · Retrieved {formatShortDate(s.retrieved_at)}
            </div>
            <div className="text-slate-600 dark:text-slate-300 mt-1">{s.license_note}</div>
          </div>
        ))}
      </div>
    </div>
  );
};

export const WatchlistView: React.FC<{
  items: InstrumentSummary[];
  watchlist: WatchlistEntry[];
  onSelect: (id: string) => void;
  onToggleWatch: (id: string) => void;
}> = ({ items, watchlist, onSelect, onToggleWatch }) => {
  const watchedIds = new Set(watchlist.map((w) => w.instrument_id));
  const saved = items.filter((i) => watchedIds.has(i.instrument_id));

  return (
    <div className="space-y-4">
      <div className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-5">
        <h1 className="text-lg font-bold text-slate-900 dark:text-white flex items-center gap-2">
          <Star className="w-5 h-5 text-amber-400 fill-amber-400" aria-hidden="true" />
          Saved Research Watchlist ({saved.length})
        </h1>
        <p className="text-xs text-slate-600 dark:text-slate-400 mt-1">
          Persisted locally in SQLite (data/moonup_local.db). Click any saved card to review its thesis, scenarios, and evidence updates.
        </p>
      </div>

      {saved.length === 0 ? (
        <div className="rounded-xl border border-dashed border-slate-300 dark:border-slate-700 p-8 text-center text-sm text-slate-500">
          No instruments saved yet. Click the star icon on any Investment Radar card to save it here.
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {saved.map((item) => (
            <OpportunityCard
              key={item.instrument_id}
              item={item}
              isWatched={true}
              onSelect={onSelect}
              onToggleWatch={onToggleWatch}
            />
          ))}
        </div>
      )}
    </div>
  );
};

export const SettingsView: React.FC<{
  settings: UserSettings;
  onUpdate: (next: UserSettings) => void;
}> = ({ settings, onUpdate }) => {
  return (
    <div className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-5 space-y-4 max-w-2xl">
      <h1 className="text-lg font-bold text-slate-900 dark:text-white flex items-center gap-2">
        <SettingsIcon className="w-5 h-5 text-sky-500" aria-hidden="true" />
        MoonUp Preferences &amp; Disclosures
      </h1>

      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-xs">
        <div className="rounded-lg border border-slate-200 dark:border-slate-800 p-3">
          <div className="text-slate-500">Default Currency</div>
          <div className="font-bold text-sm mt-0.5">{settings.currency} (₹)</div>
        </div>
        <div className="rounded-lg border border-slate-200 dark:border-slate-800 p-3">
          <div className="text-slate-500">Time Zone</div>
          <div className="font-bold text-sm mt-0.5">{settings.timezone}</div>
        </div>
      </div>

      <div className="space-y-2 text-xs">
        <label className="flex items-center justify-between rounded-lg border border-slate-200 dark:border-slate-800 p-3 cursor-pointer">
          <span>Theme Appearance ({settings.theme === "dark" ? "Dark" : "Light"})</span>
          <button
            type="button"
            onClick={() =>
              onUpdate({ ...settings, theme: settings.theme === "dark" ? "light" : "dark" })
            }
            className="rounded-md bg-slate-200 dark:bg-slate-800 px-3 py-1 font-semibold"
          >
            Switch to {settings.theme === "dark" ? "Light" : "Dark"}
          </button>
        </label>

        <label className="flex items-center justify-between rounded-lg border border-slate-200 dark:border-slate-800 p-3 cursor-pointer">
          <span>Show Red Caution Examples in Radar</span>
          <input
            type="checkbox"
            checked={settings.show_caution_cards_by_default}
            onChange={(e) =>
              onUpdate({ ...settings, show_caution_cards_by_default: e.target.checked })
            }
          />
        </label>

        <label className="flex items-center justify-between rounded-lg border border-slate-200 dark:border-slate-800 p-3 cursor-pointer">
          <span>Show Gray Insufficient-Evidence Abstention Examples</span>
          <input
            type="checkbox"
            checked={settings.show_insufficient_evidence_cards}
            onChange={(e) =>
              onUpdate({ ...settings, show_insufficient_evidence_cards: e.target.checked })
            }
          />
        </label>
      </div>

      <div className="rounded-lg bg-amber-50 dark:bg-amber-950/30 border border-amber-200 dark:border-amber-800 p-3 text-xs text-amber-900 dark:text-amber-200">
        <strong>Research &amp; Regulatory Posture:</strong> MoonUp is currently running in private local Phase 1 demo mode. It provides research illustrations only, places zero live trades, and does not constitute SEBI-registered personalized investment advice.
      </div>
    </div>
  );
};
