import React from "react";
import {
  AlertTriangle,
  ArrowUpRight,
  CheckCircle2,
  HelpCircle,
  MinusCircle,
  ShieldAlert,
  Star,
} from "lucide-react";
import { formatShortDate } from "../api";
import type { AccentColor, InstrumentSummary } from "../types";

interface Props {
  item: InstrumentSummary;
  isWatched: boolean;
  onSelect: (id: string) => void;
  onToggleWatch: (id: string) => void;
}

const ACCENT_STYLES: Record<
  AccentColor,
  {
    border: string;
    badgeBg: string;
    scoreBg: string;
    icon: React.ReactNode;
  }
> = {
  green: {
    border: "border-emerald-500/40 dark:border-emerald-500/35 hover:border-emerald-500",
    badgeBg:
      "bg-emerald-50 text-emerald-800 border-emerald-200 dark:bg-emerald-950/60 dark:text-emerald-300 dark:border-emerald-800",
    scoreBg:
      "bg-emerald-600 text-white dark:bg-emerald-500 dark:text-slate-950",
    icon: <CheckCircle2 className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />,
  },
  amber: {
    border: "border-amber-500/40 dark:border-amber-500/35 hover:border-amber-500",
    badgeBg:
      "bg-amber-50 text-amber-800 border-amber-200 dark:bg-amber-950/60 dark:text-amber-300 dark:border-amber-800",
    scoreBg:
      "bg-amber-500 text-slate-950",
    icon: <MinusCircle className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />,
  },
  red: {
    border: "border-rose-500/50 dark:border-rose-500/45 hover:border-rose-500",
    badgeBg:
      "bg-rose-50 text-rose-800 border-rose-200 dark:bg-rose-950/60 dark:text-rose-300 dark:border-rose-800",
    scoreBg:
      "bg-rose-600 text-white dark:bg-rose-500 dark:text-white",
    icon: <AlertTriangle className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />,
  },
  gray: {
    border: "border-slate-300 dark:border-slate-700 hover:border-slate-400",
    badgeBg:
      "bg-slate-100 text-slate-700 border-slate-300 dark:bg-slate-800 dark:text-slate-300 dark:border-slate-700",
    scoreBg:
      "bg-slate-500 text-white dark:bg-slate-700 dark:text-slate-200",
    icon: <HelpCircle className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />,
  },
};

export const OpportunityCard: React.FC<Props> = ({
  item,
  isWatched,
  onSelect,
  onToggleWatch,
}) => {
  const style = ACCENT_STYLES[item.accent_color];

  return (
    <article
      className={`group relative flex flex-col justify-between rounded-xl border bg-white dark:bg-slate-900/90 p-4 shadow-sm transition-colors ${style.border}`}
    >
      {/* Top Row: Asset Type + Status Badge + Watchlist */}
      <div className="flex items-start justify-between gap-2">
        <div className="flex flex-wrap items-center gap-1.5">
          <span className="inline-flex items-center rounded-md bg-slate-100 dark:bg-slate-800 px-2 py-0.5 text-xs font-medium text-slate-700 dark:text-slate-300">
            {item.asset_class_display}
          </span>
          <span
            className={`inline-flex items-center gap-1 rounded-md border px-2 py-0.5 text-xs font-semibold ${style.badgeBg}`}
          >
            {style.icon}
            {item.opportunity_display_text}
          </span>
          {item.is_demo_data ? (
            <span className="inline-flex items-center rounded border border-sky-300 dark:border-sky-800 bg-sky-50 dark:bg-sky-950/50 px-1.5 py-0.5 text-[10px] font-semibold uppercase tracking-wide text-sky-700 dark:text-sky-300">
              Demo
            </span>
          ) : (
            <span className="inline-flex items-center rounded border border-emerald-400 dark:border-emerald-700 bg-emerald-50 dark:bg-emerald-950/60 px-1.5 py-0.5 text-[10px] font-semibold uppercase tracking-wide text-emerald-700 dark:text-emerald-300">
              Live Quote
            </span>
          )}
        </div>

        <button
          type="button"
          onClick={(e) => {
            e.stopPropagation();
            onToggleWatch(item.instrument_id);
          }}
          aria-label={isWatched ? `Remove ${item.name} from watchlist` : `Save ${item.name} to watchlist`}
          aria-pressed={isWatched}
          className="rounded-lg p-1.5 text-slate-400 hover:bg-slate-100 hover:text-amber-500 dark:hover:bg-slate-800"
        >
          <Star
            className={`w-4 h-4 ${isWatched ? "fill-amber-400 text-amber-400" : ""}`}
            aria-hidden="true"
          />
        </button>
      </div>

      {/* Main Clickable Button Area */}
      <button
        type="button"
        onClick={() => onSelect(item.instrument_id)}
        className="mt-3 text-left focus:outline-none"
      >
        <div className="flex items-start justify-between gap-3">
          <div>
            <h3 className="text-base font-semibold text-slate-900 dark:text-white group-hover:text-sky-600 dark:group-hover:text-sky-400 flex items-center gap-1">
              <span>{item.name}</span>
              <ArrowUpRight className="w-4 h-4 opacity-60 group-hover:opacity-100 shrink-0" aria-hidden="true" />
            </h3>
            <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
              {item.ticker_or_code} · {item.exchange_or_issuer}
            </p>
          </div>

          <div className="text-right shrink-0">
            <div
              className={`inline-flex items-center justify-center rounded-lg px-2.5 py-1 text-sm font-bold tabular-nums ${style.scoreBg}`}
              title="Opportunity Score (decision-support ranking, NOT probability of profit)"
            >
              {item.opportunity_score !== null && item.opportunity_score !== undefined
                ? `${item.opportunity_score}/100`
                : "N/A"}
            </div>
            <div className="text-[10px] text-slate-500 dark:text-slate-400 mt-0.5">
              Opp. Score
            </div>
          </div>
        </div>

        {/* Return & Horizon Row */}
        <div className="mt-3 grid grid-cols-2 gap-2 rounded-lg bg-slate-50 dark:bg-slate-950/70 p-2.5 border border-slate-200/70 dark:border-slate-800">
          <div>
            <div className="text-[11px] text-slate-500 dark:text-slate-400">
              {item.possible_return_label}
            </div>
            <div className="text-sm font-semibold text-slate-900 dark:text-slate-100 tabular-nums mt-0.5">
              {item.possible_return_display}
            </div>
          </div>
          <div>
            <div className="text-[11px] text-slate-500 dark:text-slate-400">
              Relevant Horizon
            </div>
            <div className="text-sm font-medium text-slate-800 dark:text-slate-200 mt-0.5">
              {item.horizon_label}
            </div>
          </div>
        </div>

        {/* Why this appeared */}
        <p className="mt-3 text-xs leading-relaxed text-slate-600 dark:text-slate-300 line-clamp-2">
          {item.why_this_appeared}
        </p>

        {/* Bottom Metadata Row: Risk, Evidence, Reliability, As-of */}
        <div className="mt-3 pt-3 border-t border-slate-200 dark:border-slate-800 flex flex-wrap items-center justify-between gap-2 text-[11px]">
          <div className="flex flex-wrap items-center gap-2">
            <span className="inline-flex items-center gap-1 font-medium text-slate-700 dark:text-slate-300">
              <ShieldAlert className="w-3.5 h-3.5 text-slate-400" aria-hidden="true" />
              Risk: <strong className="capitalize">{item.risk_level.replace("_", " ")}</strong>
            </span>
            <span className="text-slate-300 dark:text-slate-700">|</span>
            <span className="text-slate-600 dark:text-slate-400">
              Evidence: <strong>{item.evidence_quality_score}/100</strong>
            </span>
            <span className="text-slate-300 dark:text-slate-700">|</span>
            <span className="text-slate-600 dark:text-slate-400">
              Prob: <strong>{item.probability_positive_return !== null && item.probability_positive_return !== undefined ? `${Math.round(item.probability_positive_return * 100)}%` : "Uncalibrated"}</strong>
            </span>
          </div>
          <span className="text-slate-500 dark:text-slate-400 tabular-nums">
            As of {formatShortDate(item.data_as_of)}
          </span>
        </div>
      </button>
    </article>
  );
};
