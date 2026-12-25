import React, { useState } from "react";
import {
  ArrowDownRight,
  ArrowUpRight,
  ChevronDown,
  ChevronUp,
  HelpCircle,
  MessageSquareText,
  Minus,
} from "lucide-react";
import { formatInr, formatShortDate } from "../api";
import type { ScenarioCase, ScenarioModule } from "../types";

interface Props {
  scenarios: ScenarioModule;
  onAskPearScenario: (caseType: "best" | "base" | "worst") => void;
}

export const ScenarioModuleView: React.FC<Props> = ({
  scenarios,
  onAskPearScenario,
}) => {
  const [expandedCase, setExpandedCase] = useState<"best" | "base" | "worst" | null>(null);

  if (!scenarios.scenarios_available) {
    return (
      <section
        aria-label="Best Base Worst Case Scenarios"
        className="rounded-xl border border-slate-300 dark:border-slate-700 bg-slate-100/80 dark:bg-slate-900/70 p-4"
      >
        <div className="flex items-center gap-2 text-slate-700 dark:text-slate-200 font-semibold text-sm">
          <HelpCircle className="w-4 h-4 text-slate-500" aria-hidden="true" />
          <span>Not enough evidence to estimate scenarios</span>
        </div>
        <p className="mt-1.5 text-xs text-slate-600 dark:text-slate-400">
          {scenarios.unavailable_reason ||
            "MoonUp abstains from generating Best / Base / Worst scenarios when underlying data is stale or incomplete."}
        </p>
      </section>
    );
  }

  const orderedCases: ScenarioCase[] = [
    scenarios.best,
    scenarios.base,
    scenarios.worst,
  ].filter((c): c is ScenarioCase => Boolean(c));

  const styleFor = (accent: ScenarioCase["accent"]) => {
    if (accent === "green") {
      return {
        box: "border-emerald-500/40 bg-emerald-50/70 dark:bg-emerald-950/30 dark:border-emerald-700/60",
        title: "text-emerald-800 dark:text-emerald-300",
        icon: <ArrowUpRight className="w-4 h-4 text-emerald-600 dark:text-emerald-400" aria-hidden="true" />,
      };
    }
    if (accent === "red") {
      return {
        box: "border-rose-500/40 bg-rose-50/70 dark:bg-rose-950/30 dark:border-rose-700/60",
        title: "text-rose-800 dark:text-rose-300",
        icon: <ArrowDownRight className="w-4 h-4 text-rose-600 dark:text-rose-400" aria-hidden="true" />,
      };
    }
    return {
      box: "border-slate-300 bg-slate-50/80 dark:bg-slate-800/60 dark:border-slate-700",
      title: "text-slate-800 dark:text-slate-200",
      icon: <Minus className="w-4 h-4 text-slate-500 dark:text-slate-400" aria-hidden="true" />,
    };
  };

  return (
    <section
      aria-label="Best Base Worst Case Scenarios"
      className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-4 shadow-sm"
    >
      {/* Header */}
      <div className="flex flex-wrap items-center justify-between gap-2 pb-3 border-b border-slate-200 dark:border-slate-800">
        <div>
          <h2 className="text-sm font-bold text-slate-900 dark:text-white">
            Scenarios · {scenarios.horizon_label}
          </h2>
          <p className="text-[11px] text-slate-500 dark:text-slate-400 mt-0.5">
            {scenarios.entry_reference_label}:{" "}
            <strong className="tabular-nums">
              {scenarios.entry_reference_value} {scenarios.entry_reference_unit}
            </strong>{" "}
            · Created {formatShortDate(scenarios.forecast_created_at)} · {scenarios.model_version}
          </p>
        </div>
        <span className="rounded bg-sky-50 dark:bg-sky-950/60 border border-sky-200 dark:border-sky-800 px-2 py-0.5 text-[10px] font-semibold uppercase text-sky-700 dark:text-sky-300">
          Demo Scenario Module
        </span>
      </div>

      {/* Compact 3-Card Horizontal / Mobile-Stacked Module */}
      <div className="mt-3 grid grid-cols-1 md:grid-cols-3 gap-3">
        {orderedCases.map((sc) => {
          const st = styleFor(sc.accent);
          const isExpanded = expandedCase === sc.case_type;
          return (
            <div
              key={sc.case_type}
              className={`rounded-lg border p-3 flex flex-col justify-between ${st.box}`}
            >
              <div>
                <div className="flex items-center justify-between">
                  <span className={`inline-flex items-center gap-1 text-xs font-bold uppercase tracking-wide ${st.title}`}>
                    {st.icon}
                    {sc.title}
                  </span>
                  <span className="text-[10px] text-slate-500 dark:text-slate-400">
                    {sc.calibrated_likelihood_pct !== null && sc.calibrated_likelihood_pct !== undefined
                      ? `${sc.calibrated_likelihood_pct}% prob`
                      : "Uncalibrated"}
                  </span>
                </div>

                <div className="mt-2 text-lg font-bold tabular-nums text-slate-900 dark:text-white">
                  {sc.return_pct_min > 0 ? `+${sc.return_pct_min}%` : `${sc.return_pct_min}%`} to{" "}
                  {sc.return_pct_max > 0 ? `+${sc.return_pct_max}%` : `${sc.return_pct_max}%`}
                </div>
                <div className="text-[11px] text-slate-600 dark:text-slate-300 tabular-nums mt-0.5">
                  Per ₹1,00,000: {formatInr(sc.projected_value_per_1l_min)} –{" "}
                  {formatInr(sc.projected_value_per_1l_max)}
                </div>

                <p className="mt-2 text-[11px] text-slate-600 dark:text-slate-300">
                  {sc.assumptions[0]}
                </p>
              </div>

              <div className="mt-3 pt-2 border-t border-slate-200/70 dark:border-slate-700/60 flex items-center justify-between gap-2">
                <button
                  type="button"
                  onClick={() => setExpandedCase(isExpanded ? null : sc.case_type)}
                  aria-expanded={isExpanded}
                  className="inline-flex items-center gap-1 text-[11px] font-semibold text-slate-700 dark:text-slate-200 hover:underline"
                >
                  Why could this happen?
                  {isExpanded ? (
                    <ChevronUp className="w-3.5 h-3.5" aria-hidden="true" />
                  ) : (
                    <ChevronDown className="w-3.5 h-3.5" aria-hidden="true" />
                  )}
                </button>
                <button
                  type="button"
                  onClick={() => onAskPearScenario(sc.case_type)}
                  className="inline-flex items-center gap-1 rounded px-2 py-1 text-[11px] font-medium bg-white/80 dark:bg-slate-900/80 text-sky-700 dark:text-sky-300 border border-sky-200 dark:border-sky-800 hover:bg-sky-50 dark:hover:bg-sky-950"
                >
                  <MessageSquareText className="w-3 h-3" aria-hidden="true" />
                  Ask Pear
                </button>
              </div>

              {isExpanded && (
                <div className="mt-2.5 pt-2.5 border-t border-slate-200 dark:border-slate-700 text-[11px] space-y-1.5 text-slate-700 dark:text-slate-300">
                  <div>
                    <strong>Drivers:</strong> {sc.drivers.join("; ")}
                  </div>
                  <div>
                    <strong>Triggers:</strong> {sc.triggers.join("; ")}
                  </div>
                  <div>
                    <strong>Invalidation:</strong> {sc.invalidation_conditions.join("; ")}
                  </div>
                  <div>
                    <strong>Known unknowns:</strong> {sc.known_unknowns.join("; ")}
                  </div>
                  <div className="text-slate-500 dark:text-slate-400 italic">
                    {sc.likelihood_disclosure}
                  </div>
                </div>
              )}
            </div>
          );
        })}
      </div>

      {/* Mandatory Boundary Disclaimer */}
      <div className="mt-3 text-[11px] text-slate-500 dark:text-slate-400 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-1">
        <span>{scenarios.boundary_disclaimer}</span>
        <span>Method: {scenarios.methodology_note}</span>
      </div>
    </section>
  );
};
