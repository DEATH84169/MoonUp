from __future__ import annotations

import re
import uuid
from datetime import datetime, timezone

from backend.calculators import run_cross_asset_comparison
from backend.data_catalog import AS_OF_TS, get_all_instruments, get_instrument_by_id
from backend.models import (
    ComparisonRequest,
    InstrumentDetail,
    PearChatRequest,
    PearChatResponse,
    PearFactItem,
)
from backend.storage import LocalStorage

_storage = LocalStorage()


CERTAINTY_PATTERNS = re.compile(
    r"\b(guarantee|guaranteed|sure shot|100%|certain profit|exact price|definitely go up|risk[- ]?free stock)\b",
    re.IGNORECASE,
)


def _facts_from_instrument(inst: InstrumentDetail) -> list[PearFactItem]:
    ev_map = {e.source_id: e for e in inst.evidence}
    facts: list[PearFactItem] = []
    if inst.last_value is not None:
        first_ev = inst.evidence[0] if inst.evidence else None
        tag = "DEMO SNAPSHOT" if inst.is_demo_data else "LIVE PERSONAL FEED"
        facts.append(
            PearFactItem(
                statement=f"{inst.last_value_label}: {inst.last_value} {inst.last_value_unit} ({tag})",
                as_of=inst.data_as_of,
                source_id=first_ev.source_id if first_ev else None,
                source_name=first_ev.source_name if first_ev else None,
                url=first_ev.url if first_ev else None,
            )
        )
    for m in inst.instrument_metrics[:4]:
        ev = ev_map.get(m.source_id) if m.source_id else None
        facts.append(
            PearFactItem(
                statement=f"{m.label}: {m.value}" + (f" ({m.note})" if m.note else ""),
                as_of=m.as_of,
                source_id=ev.source_id if ev else None,
                source_name=ev.source_name if ev else None,
                url=ev.url if ev else None,
            )
        )
    return facts


def respond_with_pear(req: PearChatRequest) -> PearChatResponse:
    now = datetime.now(timezone.utc).isoformat()
    session_id = req.session_id or f"pear-{uuid.uuid4().hex[:8]}"
    msg = req.message.strip()
    lower = msg.lower()
    live_snaps = _storage.load_live_snapshots()
    instruments = get_all_instruments(live_snaps)
    inst = get_instrument_by_id(req.instrument_id, live_snaps) if req.instrument_id else None

    # Auto-detect mentioned instrument if none explicitly selected
    if inst is None:
        for candidate in instruments:
            if (
                candidate.instrument_id.lower() in lower
                or candidate.ticker_or_code.lower() in lower
                or any(tok in lower for tok in candidate.name.lower().split()[:2] if len(tok) > 3)
            ):
                inst = candidate
                break

    # 1. Guardrail: refuse requests asking for guaranteed profits or exact future prices
    if CERTAINTY_PATTERNS.search(msg):
        return PearChatResponse(
            session_id=session_id,
            timestamp=now,
            abstained=True,
            abstention_reason="Cannot guarantee investment returns or predict exact future prices.",
            short_answer=(
                "I cannot guarantee returns, promise a risk-free profit, or give an exact future price. "
                "Market-linked investments always carry downside uncertainty, and MoonUp separates verified facts from conditional scenarios."
            ),
            verified_facts=_facts_from_instrument(inst) if inst else [],
            model_estimates=[
                "MoonUp uses scenario ranges (Best / Base / Worst) rather than single-point price promises.",
                "Even contractual deposits/bonds carry inflation, tax, and premature-exit or reinvestment risks.",
            ],
            assumptions=[
                "Phase 1 demo probabilities are currently null until out-of-sample backtest calibration criteria are met."
            ],
            conflicting_evidence=inst.contradictory_research if inst else [],
            unknowns=["Future macro shocks, earnings surprises, and policy/tax changes cannot be known in advance."],
            what_would_change_view=[
                "Review the Worst Case scenario and invalidation conditions before sizing any position."
            ],
            citations=inst.evidence if inst else [],
        )

    # 2. Guardrail: honest abstention on insufficient-evidence assets
    if inst is not None and inst.data_quality_status == "insufficient":
        return PearChatResponse(
            session_id=session_id,
            timestamp=now,
            abstained=True,
            abstention_reason="Data quality gate abstained due to stale/incomplete primary filings.",
            short_answer=(
                f"Abstaining on {inst.name}: MoonUp's quality gate flagged its data as insufficient "
                f"(latest audited filing is stale as of {inst.data_as_of} and corporate actions are unreconciled). "
                "Opportunity score, calibrated probability, and Best/Base/Worst scenarios are intentionally null."
            ),
            verified_facts=_facts_from_instrument(inst),
            model_estimates=["No quantitative forecast or ranking score is generated when evidence fails freshness checks."],
            assumptions=["Abstention protects against acting on stale or uncorroborated information."],
            conflicting_evidence=inst.contradictory_research,
            unknowns=inst.open_questions + ["Current balance sheet, debt, and adjusted share float."],
            what_would_change_view=[
                "Receipt of verified recent exchange filings and reconciled corporate-action price history."
            ],
            citations=inst.evidence,
        )

    # 3. Comparison-focused query or active comparison context
    if req.comparison_context is not None or any(k in lower for k in ("compare", "sip", "lump sum", "vs ", "versus")):
        comp_req = req.comparison_context or ComparisonRequest()
        comp_res = run_cross_asset_comparison(comp_req, instruments)
        top_lines = [
            f"{r.name}: Base ₹{r.base_corpus_inr:,.0f} ({r.base_annualized_pct:.2f}% net p.a., "
            f"Real ₹{r.base_real_inflation_adj_corpus_inr:,.0f} after {comp_req.inflation_rate_pct:.1f}% inflation)"
            for r in comp_res.results[:4]
        ]
        all_citations = []
        seen_ids = set()
        for item in instruments:
            if item.eligible_for_ranking:
                for ev in item.evidence:
                    if ev.source_id not in seen_ids:
                        seen_ids.add(ev.source_id)
                        all_citations.append(ev)

        return PearChatResponse(
            session_id=session_id,
            timestamp=now,
            abstained=False,
            short_answer=(
                f"Deterministic comparison for {comp_req.cadence.replace('_', ' ')} of ₹{comp_req.amount_inr:,.0f} "
                f"over {comp_req.horizon_months} months (demo parameters): equity index SIP compounds highest in Base Case "
                "but carries market drawdown risk, while PPF/G-Sec/FD trade lower upside for predictability and tax/liquidity differences."
            ),
            verified_facts=[
                PearFactItem(
                    statement="Calculations executed by MoonUp's deterministic cash-flow calculator (not an LLM guess).",
                    as_of=AS_OF_TS,
                )
            ],
            model_estimates=top_lines,
            assumptions=comp_res.assumptions_disclosure,
            conflicting_evidence=[
                "Comparing contractual products (FD/PPF) directly with volatile equities requires adjusting for drawdown and lock-in."
            ],
            unknowns=["Future tax-law revisions and actual CPI inflation path over your holding period."],
            what_would_change_view=[
                "Shortening horizon under 3 years shifts suitability strongly toward liquid/FD instruments over equities."
            ],
            citations=all_citations[:5],
        )

    # 4. Instrument-specific contextual answer
    if inst is not None:
        scen_text = []
        if inst.scenarios.scenarios_available:
            for case in (inst.scenarios.best, inst.scenarios.base, inst.scenarios.worst):
                if case:
                    scen_text.append(
                        f"{case.title}: {case.return_pct_min:+.1f}% to {case.return_pct_max:+.1f}% "
                        f"(₹{case.projected_value_per_1l_min:,.0f}–₹{case.projected_value_per_1l_max:,.0f} per ₹1L)"
                    )

        if req.selected_scenario and inst.scenarios.scenarios_available:
            chosen = getattr(inst.scenarios, req.selected_scenario, None)
            if chosen:
                short = (
                    f"For {inst.name}'s {chosen.title} ({inst.scenarios.horizon_label}): modeled range is "
                    f"{chosen.return_pct_min:+.1f}% to {chosen.return_pct_max:+.1f}%. "
                    f"Primary drivers: {'; '.join(chosen.drivers)}. "
                    f"Note: {inst.scenarios.boundary_disclaimer}"
                )
        elif any(k in lower for k in ("invalidate", "wrong", "bear", "risk", "challenge", "against")):
            short = (
                f"Key risks and invalidation conditions for {inst.name}: "
                + "; ".join(inst.counterarguments + inst.exit_invalidation_conditions[:2])
            )
        elif any(k in lower for k in ("source", "citation", "where", "proof", "evidence")):
            ev_summary = "; ".join(
                f"{e.source_name} ({e.source_tier_label}, effective {e.effective_at})" for e in inst.evidence
            )
            short = f"Evidence backing {inst.name} (Quality {inst.evidence_quality_score}/100): {ev_summary}."
        elif any(k in lower for k in ("rank", "score", "why", "above")):
            short = (
                f"{inst.name} holds an Opportunity Score of {inst.opportunity_score}/100 ({inst.opportunity_display_text}), "
                f"kept separate from its Risk ({inst.risk_level}, {inst.risk_score}/100) and Evidence Quality ({inst.evidence_quality_score}/100). "
                f"Reason: {inst.why_this_appeared}"
            )
        else:
            short = (
                f"{inst.name} ({inst.asset_class_display}) — {inst.opportunity_display_text} "
                f"(Score {inst.opportunity_score}/100, Risk: {inst.risk_level}). {inst.thesis}"
            )

        return PearChatResponse(
            session_id=session_id,
            timestamp=now,
            abstained=False,
            short_answer=short,
            verified_facts=_facts_from_instrument(inst),
            model_estimates=scen_text
            + [
                f"Opportunity Score: {inst.opportunity_score}/100 ({inst.opportunity_display_text}) — NOT a probability of profit.",
                f"Probability of positive return: {inst.probability_positive_return if inst.probability_positive_return is not None else 'Null (uncalibrated in Phase 1 prototype)'}.",
            ],
            assumptions=[
                f"Analysis as of {inst.analysis_as_of}; underlying demo data as of {inst.data_as_of}.",
                inst.costs_tax_liquidity.fee_note,
                inst.costs_tax_liquidity.tax_summary,
            ],
            conflicting_evidence=inst.contradictory_research or ["No major primary-source conflicts logged in demo snapshot."],
            unknowns=inst.open_questions or ["Macroeconomic regime shifts beyond modeled sensitivity bands."],
            what_would_change_view=inst.exit_invalidation_conditions,
            citations=inst.evidence,
        )

    # 5. General dashboard mode (no specific instrument)
    qualified = [i for i in instruments if i.eligible_for_ranking]
    qualified_sorted = sorted(qualified, key=lambda x: x.opportunity_score or 0, reverse=True)
    top_names = [f"{i.name} ({i.opportunity_score}/100, {i.asset_class_display})" for i in qualified_sorted[:3]]

    return PearChatResponse(
        session_id=session_id,
        timestamp=now,
        abstained=False,
        short_answer=(
            "Welcome to Pear (Prototype). MoonUp's Investment Radar currently surfaces "
            f"{len(qualified_sorted)} qualified demo candidates across Indian equities, mutual funds, gold, bonds, FDs, PPF, and REITs. "
            "Select any card to ask contextual questions, or open Compare Assets to run deterministic ₹ SIP/lump-sum comparisons."
        ),
        verified_facts=[
            PearFactItem(
                statement=f"Catalog covers {len(instruments)} demo instruments including 1 red caution case and 1 gray abstention case.",
                as_of=AS_OF_TS,
            )
        ],
        model_estimates=["Top ranked demo candidates: " + "; ".join(top_names)],
        assumptions=[
            "All scores and prices in Phase 1 are prominently labeled DEMO data until licensed feeds & backtests are connected."
        ],
        conflicting_evidence=["Caution and insufficient-evidence instruments are kept separate from qualified rankings."],
        unknowns=["Your personal liquidity needs, tax regime, and investment horizon unless entered in Compare Assets."],
        what_would_change_view=[
            "Click any instrument card to inspect its Best/Base/Worst Case module, citations, and invalidation conditions."
        ],
        citations=[ev for i in qualified_sorted[:2] for ev in i.evidence],
    )
