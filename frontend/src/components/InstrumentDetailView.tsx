import React from "react";
import {
  AlertTriangle,
  ArrowLeft,
  BookOpen,
  ExternalLink,
  MessageSquareText,
  Scale,
  ShieldAlert,
  Star,
} from "lucide-react";
import { formatShortDate } from "../api";
import type { InstrumentDetail } from "../types";
import { ScenarioModuleView } from "./ScenarioModule";

interface Props {
  detail: InstrumentDetail;
  isWatched: boolean;
  onBack: () => void;
  onToggleWatch: (id: string) => void;
  onAskPear: (prompt?: string, scenario?: "best" | "base" | "worst") => void;
}

export const InstrumentDetailView: React.FC<Props> = ({
  detail,
  isWatched,
  onBack,
  onToggleWatch,
  onAskPear,
}) => {
  return (
    <div className="space-y-5">
      {/* Back + Actions */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <button
          type="button"
          onClick={onBack}
          className="inline-flex items-center gap-1.5 rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 px-3 py-1.5 text-xs font-medium text-slate-700 dark:text-slate-200 hover:bg-slate-50 dark:hover:bg-slate-800"
        >
          <ArrowLeft className="w-4 h-4" aria-hidden="true" />
          Back to Investment Radar
        </button>

        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={() => onToggleWatch(detail.instrument_id)}
            className="inline-flex items-center gap-1.5 rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 px-3 py-1.5 text-xs font-medium text-slate-700 dark:text-slate-200 hover:bg-slate-50 dark:hover:bg-slate-800"
          >
            <Star
              className={`w-3.5 h-3.5 ${isWatched ? "fill-amber-400 text-amber-400" : ""}`}
              aria-hidden="true"
            />
            {isWatched ? "Saved in Watchlist" : "Save to Watchlist"}
          </button>

          <button
            type="button"
            onClick={() => onAskPear(`Analyze ${detail.name} and explain what could invalidate it.`)}
            className="inline-flex items-center gap-1.5 rounded-lg bg-sky-600 hover:bg-sky-500 px-3.5 py-1.5 text-xs font-semibold text-white shadow-sm"
          >
            <MessageSquareText className="w-3.5 h-3.5" aria-hidden="true" />
            Ask Pear about this investment
          </button>
        </div>
      </div>

      {/* Header Card */}
      <header className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-5 shadow-sm">
        <div className="flex flex-col md:flex-row md:items-start md:justify-between gap-4">
          <div>
            <div className="flex flex-wrap items-center gap-2">
              <span className="rounded-md bg-slate-100 dark:bg-slate-800 px-2.5 py-0.5 text-xs font-semibold text-slate-700 dark:text-slate-300">
                {detail.asset_class_display}
              </span>
              {detail.is_demo_data ? (
                <span className="rounded-md border border-sky-200 dark:border-sky-800 bg-sky-50 dark:bg-sky-950/50 px-2 py-0.5 text-[11px] font-semibold text-sky-700 dark:text-sky-300">
                  DEMO / PROTOTYPE RESEARCH
                </span>
              ) : (
                <span className="rounded-md border border-emerald-300 dark:border-emerald-700 bg-emerald-50 dark:bg-emerald-950/60 px-2 py-0.5 text-[11px] font-semibold text-emerald-700 dark:text-emerald-300">
                  LIVE PERSONAL QUOTE · PROTOTYPE QUANT
                </span>
              )}
              <span className="rounded-md border border-slate-200 dark:border-slate-700 px-2 py-0.5 text-[11px] text-slate-600 dark:text-slate-300">
                Data quality: <strong className="uppercase">{detail.data_quality_status}</strong>
              </span>
            </div>

            <h1 className="mt-2 text-2xl font-bold text-slate-900 dark:text-white">
              {detail.name}
            </h1>
            <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
              {detail.ticker_or_code} · {detail.exchange_or_issuer} · Data as of{" "}
              {formatShortDate(detail.data_as_of)}
            </p>
          </div>

          {/* Separated Scores Box */}
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5 shrink-0">
            <div className="rounded-lg border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-950 p-2.5">
              <div className="text-[10px] uppercase text-slate-500 dark:text-slate-400">
                {detail.last_value_label}
              </div>
              <div className="text-sm font-bold tabular-nums text-slate-900 dark:text-white mt-0.5">
                {detail.last_value !== null && detail.last_value !== undefined
                  ? `${detail.last_value} ${detail.last_value_unit}`
                  : "Unavailable"}
              </div>
            </div>
            <div className="rounded-lg border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-950 p-2.5">
              <div className="text-[10px] uppercase text-slate-500 dark:text-slate-400">
                Opportunity Score
              </div>
              <div className="text-sm font-bold tabular-nums text-slate-900 dark:text-white mt-0.5">
                {detail.opportunity_score !== null && detail.opportunity_score !== undefined
                  ? `${detail.opportunity_score}/100`
                  : "Abstained"}
              </div>
              <div className="text-[10px] text-slate-500 dark:text-slate-400">
                {detail.opportunity_display_text}
              </div>
            </div>
            <div className="rounded-lg border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-950 p-2.5">
              <div className="text-[10px] uppercase text-slate-500 dark:text-slate-400">
                Risk Indicator
              </div>
              <div className="text-sm font-bold capitalize text-slate-900 dark:text-white mt-0.5">
                {detail.risk_level.replace("_", " ")} ({detail.risk_score}/100)
              </div>
            </div>
            <div className="rounded-lg border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-950 p-2.5">
              <div className="text-[10px] uppercase text-slate-500 dark:text-slate-400">
                Prob. Positive
              </div>
              <div className="text-sm font-bold text-slate-900 dark:text-white mt-0.5">
                {detail.probability_positive_return !== null && detail.probability_positive_return !== undefined
                  ? `${Math.round(detail.probability_positive_return * 100)}%`
                  : "Null (Uncalibrated)"}
              </div>
              <div className="text-[10px] text-slate-500 dark:text-slate-400">
                Evid: {detail.evidence_quality_score}/100
              </div>
            </div>
          </div>
        </div>
      </header>

      {/* Compact Best / Base / Worst Case Module (Section 7) */}
      <ScenarioModuleView
        scenarios={detail.scenarios}
        onAskPearScenario={(caseType) =>
          onAskPear(
            `Explain the ${caseType.toUpperCase()} Case scenario for ${detail.name} and what triggers or invalidates it.`,
            caseType
          )
        }
      />

      {/* Thesis, Catalysts & Counterarguments */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
        <section className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-4 space-y-3">
          <h2 className="text-sm font-bold text-slate-900 dark:text-white">
            Thesis Summary &amp; Potential Catalysts
          </h2>
          <p className="text-xs leading-relaxed text-slate-700 dark:text-slate-300">
            {detail.thesis}
          </p>
          {detail.catalysts.length > 0 && (
            <div>
              <h3 className="text-xs font-semibold text-emerald-700 dark:text-emerald-400 mb-1">
                Key Supporting Evidence / Catalysts
              </h3>
              <ul className="list-disc pl-4 space-y-1 text-xs text-slate-600 dark:text-slate-300">
                {detail.catalysts.map((c, idx) => (
                  <li key={idx}>{c}</li>
                ))}
              </ul>
            </div>
          )}
        </section>

        <section className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-4 space-y-3">
          <h2 className="text-sm font-bold text-slate-900 dark:text-white flex items-center gap-1.5">
            <ShieldAlert className="w-4 h-4 text-rose-500" aria-hidden="true" />
            Risks, Counterarguments &amp; Open Questions
          </h2>
          <ul className="list-disc pl-4 space-y-1 text-xs text-slate-600 dark:text-slate-300">
            {detail.risks.map((r, idx) => (
              <li key={idx}>{r}</li>
            ))}
          </ul>
          {detail.counterarguments.length > 0 && (
            <div className="pt-2 border-t border-slate-200 dark:border-slate-800">
              <h3 className="text-xs font-semibold text-amber-700 dark:text-amber-400 mb-1">
                Counterarguments
              </h3>
              <ul className="list-disc pl-4 space-y-1 text-xs text-slate-600 dark:text-slate-300">
                {detail.counterarguments.map((c, idx) => (
                  <li key={idx}>{c}</li>
                ))}
              </ul>
            </div>
          )}
          {detail.contradictory_research.length > 0 && (
            <div className="rounded-lg bg-amber-50 dark:bg-amber-950/30 border border-amber-200 dark:border-amber-800 p-2.5 text-xs text-amber-900 dark:text-amber-200">
              <strong>Contradictory Research:</strong> {detail.contradictory_research.join(" ")}
            </div>
          )}
        </section>
      </div>

      {/* Instrument-Specific Metrics + Entry/Exit Conditions & Costs */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
        <section className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-4">
          <h2 className="text-sm font-bold text-slate-900 dark:text-white flex items-center gap-1.5">
            <Scale className="w-4 h-4 text-sky-500" aria-hidden="true" />
            Instrument-Specific Metrics (Facts vs Terms)
          </h2>
          <div className="mt-3 divide-y divide-slate-200 dark:divide-slate-800">
            {detail.instrument_metrics.map((m) => (
              <div key={m.key} className="py-2 flex items-center justify-between gap-2 text-xs">
                <div>
                  <div className="font-medium text-slate-800 dark:text-slate-200">{m.label}</div>
                  {m.note && (
                    <div className="text-[11px] text-slate-500 dark:text-slate-400">{m.note}</div>
                  )}
                </div>
                <div className="text-right">
                  <div className="font-bold tabular-nums text-slate-900 dark:text-white">
                    {m.value}
                  </div>
                  <div className="text-[10px] uppercase text-slate-500 dark:text-slate-400">
                    {m.fact_or_estimate.replace("_", " ")}
                  </div>
                </div>
              </div>
            ))}
          </div>
        </section>

        <section className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-4 space-y-3 text-xs">
          <h2 className="text-sm font-bold text-slate-900 dark:text-white">
            Entry / Exit Conditions, Fees, Liquidity &amp; Taxes
          </h2>
          <div>
            <strong className="text-slate-800 dark:text-slate-200">Entry Conditions:</strong>
            <ul className="list-disc pl-4 mt-1 space-y-0.5 text-slate-600 dark:text-slate-300">
              {detail.entry_conditions.map((e, i) => (
                <li key={i}>{e}</li>
              ))}
            </ul>
          </div>
          <div>
            <strong className="text-slate-800 dark:text-slate-200">Holding Horizon:</strong>{" "}
            <span className="text-slate-600 dark:text-slate-300">{detail.holding_horizon_guidance}</span>
          </div>
          <div>
            <strong className="text-slate-800 dark:text-slate-200">Exit / Invalidation Conditions:</strong>
            <ul className="list-disc pl-4 mt-1 space-y-0.5 text-slate-600 dark:text-slate-300">
              {detail.exit_invalidation_conditions.map((e, i) => (
                <li key={i}>{e}</li>
              ))}
            </ul>
          </div>
          <div className="rounded-lg bg-slate-50 dark:bg-slate-950 p-3 border border-slate-200 dark:border-slate-800 space-y-1">
            <div><strong>Fees:</strong> {detail.costs_tax_liquidity.fee_note}</div>
            <div><strong>Liquidity:</strong> {detail.costs_tax_liquidity.liquidity_profile}</div>
            <div><strong>Lock-in:</strong> {detail.costs_tax_liquidity.lock_in_period}</div>
            <div><strong>Tax Note:</strong> {detail.costs_tax_liquidity.tax_summary}</div>
            <div><strong>Inflation:</strong> {detail.costs_tax_liquidity.inflation_sensitivity}</div>
          </div>
        </section>
      </div>

      {/* Citations & Provenance */}
      <section className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-4">
        <h2 className="text-sm font-bold text-slate-900 dark:text-white flex items-center gap-1.5">
          <BookOpen className="w-4 h-4 text-sky-500" aria-hidden="true" />
          Source Citations &amp; Provenance ({detail.evidence.length})
        </h2>
        <div className="mt-3 space-y-2.5">
          {detail.evidence.map((ev) => (
            <div
              key={ev.source_id}
              className="rounded-lg border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-950 p-3 text-xs"
            >
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div className="font-semibold text-slate-900 dark:text-white">
                  {ev.title}
                </div>
                <a
                  href={ev.url}
                  target="_blank"
                  rel="noreferrer"
                  className="inline-flex items-center gap-1 text-sky-600 dark:text-sky-400 hover:underline font-medium"
                >
                  {ev.source_name}
                  <ExternalLink className="w-3 h-3" aria-hidden="true" />
                </a>
              </div>
              <p className="mt-1 text-slate-700 dark:text-slate-300">{ev.claim_summary}</p>
              <div className="mt-1.5 flex flex-wrap gap-x-3 gap-y-1 text-[11px] text-slate-500 dark:text-slate-400">
                <span>{ev.source_tier_label}</span>
                <span>Ref: {ev.document_ref}</span>
                <span>Published: {formatShortDate(ev.published_at)}</span>
                <span>Retrieved: {formatShortDate(ev.retrieved_at)}</span>
                <span>Status: <strong className="uppercase">{ev.corroboration_status}</strong></span>
              </div>
              {ev.contradiction_note && (
                <div className="mt-1.5 flex items-center gap-1 text-[11px] text-amber-700 dark:text-amber-300">
                  <AlertTriangle className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
                  <span>{ev.contradiction_note}</span>
                </div>
              )}
            </div>
          ))}
        </div>
      </section>

      {/* Historical Predictions vs Outcomes */}
      <section className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-4">
        <h2 className="text-sm font-bold text-slate-900 dark:text-white">
          Prediction History &amp; What Changed
        </h2>
        {detail.historical_predictions.length === 0 ? (
          <p className="mt-2 text-xs text-slate-500 dark:text-slate-400">
            No prior logged predictions for this instrument yet in the Phase 1 prototype journal.
          </p>
        ) : (
          <div className="mt-3 space-y-2">
            {detail.historical_predictions.map((hp) => (
              <div
                key={hp.prediction_id}
                className="rounded-lg border border-slate-200 dark:border-slate-800 p-3 text-xs flex flex-col sm:flex-row sm:items-center justify-between gap-2"
              >
                <div>
                  <div className="font-semibold text-slate-900 dark:text-white">
                    {hp.prediction_date} · {hp.horizon_label} — Predicted: {hp.predicted_return_band}
                  </div>
                  <div className="text-slate-600 dark:text-slate-300 mt-0.5">
                    Outcome: {hp.actual_outcome} ({hp.what_changed})
                  </div>
                </div>
                <span className="self-start rounded px-2 py-0.5 text-[11px] font-bold uppercase bg-slate-100 dark:bg-slate-800 text-slate-800 dark:text-slate-200">
                  {hp.outcome_status}
                </span>
              </div>
            ))}
          </div>
        )}
      </section>
    </div>
  );
};
