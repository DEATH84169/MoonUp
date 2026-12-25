import React, { useEffect, useState } from "react";
import { AlertCircle, Calculator, MessageSquareText } from "lucide-react";
import { api, formatInr } from "../api";
import type { ComparisonRequest, ComparisonResponse } from "../types";

interface Props {
  onAskPearComparison: (ctx: ComparisonRequest) => void;
}

export const CompareView: React.FC<Props> = ({ onAskPearComparison }) => {
  const [req, setReq] = useState<ComparisonRequest>({
    amount_inr: 10000,
    cadence: "monthly_sip",
    horizon_months: 60,
    risk_preference: "moderate",
    liquidity_need: "medium",
    inflation_rate_pct: 5.5,
    tax_slab_pct: 20,
  });
  const [data, setData] = useState<ComparisonResponse | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const runCompare = async (payload: ComparisonRequest) => {
    setLoading(true);
    setError(null);
    try {
      const res = await api.runComparison(payload);
      setData(res);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to run comparison");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    void runCompare(req);
  }, []);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    void runCompare(req);
  };

  return (
    <div className="space-y-5">
      <div className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-5 shadow-sm">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div>
            <h1 className="text-lg font-bold text-slate-900 dark:text-white flex items-center gap-2">
              <Calculator className="w-5 h-5 text-sky-500" aria-hidden="true" />
              Cross-Asset Comparison (INR)
            </h1>
            <p className="text-xs text-slate-600 dark:text-slate-400 mt-0.5">
              Deterministic cash-flow projections across Equity SIP, Direct Equity, Gold ETF, Sovereign G-Sec, FD, and PPF under identical inputs.
            </p>
          </div>
          <span className="rounded border border-sky-200 dark:border-sky-800 bg-sky-50 dark:bg-sky-950/60 px-2 py-0.5 text-[10px] font-semibold uppercase text-sky-700 dark:text-sky-300">
            Demo Assumptions · Deterministic Math
          </span>
        </div>

        <form onSubmit={handleSubmit} className="mt-4 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
          <label className="text-xs space-y-1">
            <span className="font-medium text-slate-700 dark:text-slate-300">Amount (INR ₹)</span>
            <input
              type="number"
              min={500}
              max={100000000}
              step={500}
              value={req.amount_inr}
              onChange={(e) => setReq({ ...req, amount_inr: Number(e.target.value) || 1000 })}
              className="w-full rounded-lg border border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-slate-950 px-3 py-2 text-sm text-slate-900 dark:text-white tabular-nums"
            />
          </label>

          <label className="text-xs space-y-1">
            <span className="font-medium text-slate-700 dark:text-slate-300">Cadence</span>
            <select
              value={req.cadence}
              onChange={(e) =>
                setReq({ ...req, cadence: e.target.value as "lump_sum" | "monthly_sip" })
              }
              className="w-full rounded-lg border border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-slate-950 px-3 py-2 text-sm text-slate-900 dark:text-white"
            >
              <option value="monthly_sip">Monthly SIP / Recurring</option>
              <option value="lump_sum">One-Time Lump Sum</option>
            </select>
          </label>

          <label className="text-xs space-y-1">
            <span className="font-medium text-slate-700 dark:text-slate-300">Horizon (Months)</span>
            <select
              value={req.horizon_months}
              onChange={(e) => setReq({ ...req, horizon_months: Number(e.target.value) })}
              className="w-full rounded-lg border border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-slate-950 px-3 py-2 text-sm text-slate-900 dark:text-white"
            >
              <option value={12}>1 Year (12 months)</option>
              <option value={36}>3 Years (36 months)</option>
              <option value={60}>5 Years (60 months)</option>
              <option value={120}>10 Years (120 months)</option>
              <option value={180}>15 Years (180 months)</option>
            </select>
          </label>

          <label className="text-xs space-y-1">
            <span className="font-medium text-slate-700 dark:text-slate-300">Risk Preference</span>
            <select
              value={req.risk_preference}
              onChange={(e) =>
                setReq({
                  ...req,
                  risk_preference: e.target.value as "conservative" | "moderate" | "growth",
                })
              }
              className="w-full rounded-lg border border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-slate-950 px-3 py-2 text-sm text-slate-900 dark:text-white"
            >
              <option value="conservative">Conservative</option>
              <option value="moderate">Moderate</option>
              <option value="growth">Growth</option>
            </select>
          </label>

          <label className="text-xs space-y-1">
            <span className="font-medium text-slate-700 dark:text-slate-300">Assumed Inflation (%)</span>
            <input
              type="number"
              min={0}
              max={15}
              step={0.5}
              value={req.inflation_rate_pct}
              onChange={(e) =>
                setReq({ ...req, inflation_rate_pct: Number(e.target.value) || 0 })
              }
              className="w-full rounded-lg border border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-slate-950 px-3 py-2 text-sm text-slate-900 dark:text-white tabular-nums"
            />
          </label>

          <label className="text-xs space-y-1">
            <span className="font-medium text-slate-700 dark:text-slate-300">Income Tax Slab (%)</span>
            <select
              value={req.tax_slab_pct}
              onChange={(e) => setReq({ ...req, tax_slab_pct: Number(e.target.value) })}
              className="w-full rounded-lg border border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-slate-950 px-3 py-2 text-sm text-slate-900 dark:text-white"
            >
              <option value={0}>0% (Below taxable limit)</option>
              <option value={10}>10%</option>
              <option value={20}>20%</option>
              <option value={30}>30%</option>
            </select>
          </label>

          <label className="text-xs space-y-1">
            <span className="font-medium text-slate-700 dark:text-slate-300">Liquidity Need</span>
            <select
              value={req.liquidity_need}
              onChange={(e) =>
                setReq({
                  ...req,
                  liquidity_need: e.target.value as "high" | "medium" | "low",
                })
              }
              className="w-full rounded-lg border border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-slate-950 px-3 py-2 text-sm text-slate-900 dark:text-white"
            >
              <option value="high">High (Need quick access)</option>
              <option value="medium">Medium</option>
              <option value="low">Low (Can lock in)</option>
            </select>
          </label>

          <div className="flex items-end gap-2">
            <button
              type="submit"
              disabled={loading}
              className="flex-1 rounded-lg bg-sky-600 hover:bg-sky-500 disabled:opacity-60 px-4 py-2 text-sm font-semibold text-white"
            >
              {loading ? "Calculating..." : "Recalculate"}
            </button>
            <button
              type="button"
              onClick={() => onAskPearComparison(req)}
              className="rounded-lg border border-slate-300 dark:border-slate-700 px-3 py-2 text-xs font-semibold text-slate-700 dark:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800 inline-flex items-center gap-1"
              title="Ask Pear to explain these comparison trade-offs"
            >
              <MessageSquareText className="w-4 h-4 text-sky-500" aria-hidden="true" />
              Pear
            </button>
          </div>
        </form>
      </div>

      {error && (
        <div className="rounded-lg border border-rose-300 bg-rose-50 dark:bg-rose-950/40 dark:border-rose-800 p-3 text-xs text-rose-800 dark:text-rose-200">
          {error}
        </div>
      )}

      {data && (
        <>
          <div className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 overflow-x-auto shadow-sm">
            <table className="w-full text-left border-collapse text-xs">
              <thead>
                <tr className="border-b border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-950 text-slate-600 dark:text-slate-400">
                  <th className="p-3 font-semibold">Instrument</th>
                  <th className="p-3 font-semibold">Invested</th>
                  <th className="p-3 font-semibold text-emerald-700 dark:text-emerald-400">Best Case</th>
                  <th className="p-3 font-semibold">Base Case</th>
                  <th className="p-3 font-semibold text-rose-700 dark:text-rose-400">Worst Case</th>
                  <th className="p-3 font-semibold">Real Base (Inflation-Adj)</th>
                  <th className="p-3 font-semibold">Risk &amp; Liquidity</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-200 dark:divide-slate-800">
                {data.results.map((r) => (
                  <tr key={r.instrument_id} className="hover:bg-slate-50/70 dark:hover:bg-slate-800/40 align-top">
                    <td className="p-3 min-w-[200px]">
                      <div className="font-semibold text-slate-900 dark:text-white">{r.name}</div>
                      <div className="text-[11px] text-slate-500 dark:text-slate-400">
                        {r.asset_class_display} · Fee drag: {r.fee_drag_pct}%
                      </div>
                      <div className="mt-1 text-[11px] text-slate-600 dark:text-slate-300">
                        {r.suitability_note}
                      </div>
                      {r.comparability_warning && (
                        <div className="mt-1 inline-flex items-start gap-1 text-[11px] text-amber-700 dark:text-amber-300">
                          <AlertCircle className="w-3.5 h-3.5 shrink-0 mt-0.5" aria-hidden="true" />
                          <span>{r.comparability_warning}</span>
                        </div>
                      )}
                    </td>
                    <td className="p-3 tabular-nums whitespace-nowrap">
                      <div className="font-medium text-slate-900 dark:text-white">{formatInr(r.total_invested_inr)}</div>
                      <div className="text-[11px] text-slate-500">{r.cadence_applied}</div>
                    </td>
                    <td className="p-3 tabular-nums whitespace-nowrap">
                      <div className="font-semibold text-emerald-700 dark:text-emerald-400">
                        {formatInr(r.best_corpus_inr)}
                      </div>
                      <div className="text-[11px] text-slate-500">{r.best_annualized_pct}% net p.a.</div>
                    </td>
                    <td className="p-3 tabular-nums whitespace-nowrap">
                      <div className="font-bold text-slate-900 dark:text-white">
                        {formatInr(r.base_corpus_inr)}
                      </div>
                      <div className="text-[11px] text-slate-500">
                        {r.base_annualized_pct}% p.a. · Post-tax gain ~{formatInr(r.estimated_post_tax_base_gain_inr)}
                      </div>
                    </td>
                    <td className="p-3 tabular-nums whitespace-nowrap">
                      <div className="font-semibold text-rose-700 dark:text-rose-400">
                        {formatInr(r.worst_corpus_inr)}
                      </div>
                      <div className="text-[11px] text-slate-500">{r.worst_annualized_pct}% net p.a.</div>
                    </td>
                    <td className="p-3 tabular-nums whitespace-nowrap">
                      <div className="font-semibold text-slate-900 dark:text-white">
                        {formatInr(r.base_real_inflation_adj_corpus_inr)}
                      </div>
                      <div className="text-[11px] text-slate-500">Today&apos;s purchasing power</div>
                    </td>
                    <td className="p-3 min-w-[180px]">
                      <div className="capitalize font-medium text-slate-800 dark:text-slate-200">
                        Risk: {r.risk_level.replace("_", " ")}
                      </div>
                      <div className="text-[11px] text-slate-600 dark:text-slate-400 mt-0.5">
                        {r.liquidity_and_lock_in}
                      </div>
                      <div className="text-[11px] text-slate-500 dark:text-slate-400 mt-0.5">
                        {r.tax_caveat}
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          <div className="rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-900/60 p-4 text-xs space-y-1.5 text-slate-600 dark:text-slate-300">
            <div className="font-semibold text-slate-800 dark:text-slate-100">
              Methodology &amp; Assumptions Disclosure
            </div>
            <p>{data.methodology_summary}</p>
            <ul className="list-disc pl-4 space-y-0.5">
              {data.assumptions_disclosure.map((a, idx) => (
                <li key={idx}>{a}</li>
              ))}
            </ul>
          </div>
        </>
      )}
    </div>
  );
};
