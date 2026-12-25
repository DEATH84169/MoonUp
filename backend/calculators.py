from __future__ import annotations

from datetime import datetime, timezone
from typing import Iterable

from backend.models import (
    ComparisonItemResult,
    ComparisonRequest,
    ComparisonResponse,
    InstrumentDetail,
)


def _monthly_rate_from_annual_pct(annual_pct: float) -> float:
    """Convert nominal annual percentage return to effective monthly compounding rate."""
    return (1.0 + annual_pct / 100.0) ** (1.0 / 12.0) - 1.0


def project_lump_sum(principal_inr: float, net_annual_pct: float, months: int) -> float:
    """Deterministic future value for a single lump-sum investment."""
    if months <= 0:
        return round(principal_inr, 2)
    r_m = _monthly_rate_from_annual_pct(net_annual_pct)
    fv = principal_inr * ((1.0 + r_m) ** months)
    return round(fv, 2)


def project_monthly_sip(monthly_amount_inr: float, net_annual_pct: float, months: int) -> float:
    """Deterministic future value for an end-of-month / start-of-month SIP.

    Uses standard investment-beginning-of-month annuity-due convention for Indian SIPs.
    """
    if months <= 0:
        return 0.0
    r_m = _monthly_rate_from_annual_pct(net_annual_pct)
    if abs(r_m) < 1e-9:
        return round(monthly_amount_inr * months, 2)
    fv = monthly_amount_inr * (((1.0 + r_m) ** months - 1.0) / r_m) * (1.0 + r_m)
    return round(fv, 2)


def adjust_for_inflation(nominal_value_inr: float, inflation_rate_pct: float, months: int) -> float:
    """Discount nominal future corpus back to today's purchasing power."""
    years = months / 12.0
    deflator = (1.0 + inflation_rate_pct / 100.0) ** years
    if deflator <= 0:
        return round(nominal_value_inr, 2)
    return round(nominal_value_inr / deflator, 2)


def estimate_effective_tax_rate_pct(instrument: InstrumentDetail, user_tax_slab_pct: float) -> tuple[float, str]:
    """Return an illustrative effective tax rate on gains and explicit Indian tax caveat."""
    ac = instrument.asset_class
    if ac == "tax_advantaged":
        return 0.0, "PPF currently carries EEE (Exempt-Exempt-Exempt) status under prevailing rules; lock-in & ₹1.5L/yr limit apply."
    if ac == "deposit":
        return user_tax_slab_pct, f"FD/RD interest is generally taxed at your income slab ({user_tax_slab_pct:.1f}% assumed here); TDS thresholds apply."
    if ac == "bond":
        return user_tax_slab_pct, f"Bond coupon/debt gains assumed taxed at slab ({user_tax_slab_pct:.1f}%), subject to holding period & issuer rules."
    if ac in ("equity", "mutual_fund", "etf"):
        return 12.5, "Illustrative LTCG (12.5% above exemption for >12m holding) used for prototype comparison; STCG (20%) applies for shorter horizons."
    if ac == "gold":
        return 12.5, "Illustrative post-2024 gold ETF long-term capital gains treatment (>12m); verify current Finance Act rules."
    if ac == "reit":
        return min(user_tax_slab_pct, 15.0), "REIT distributions split into dividend/interest/amortization with distinct tax rules; 15% blended prototype estimate."
    return user_tax_slab_pct, "Consult a qualified tax advisor for instrument-specific taxation."


def _suitability_note(instrument: InstrumentDetail, req: ComparisonRequest) -> str:
    years = req.horizon_months / 12.0
    if instrument.asset_class == "tax_advantaged" and years < 15.0:
        return f"Lock-in mismatch caution: PPF carries a 15-year maturity vs your {years:.1f}-year horizon (partial withdrawal limits apply)."
    if instrument.asset_class in ("equity", "mutual_fund") and years < 3.0 and req.risk_preference == "conservative":
        return "High sequence/drawdown risk for a conservative short horizon (<3 years)."
    if req.liquidity_need == "high" and instrument.asset_class in ("tax_advantaged", "deposit"):
        return "Check premature exit penalties or lock-in restrictions before committing high-liquidity funds."
    if req.risk_preference == "conservative" and instrument.risk_level in ("high", "very_high"):
        return "Volatility exceeds conservative preference; size conservatively or pair with sovereign debt."
    if req.risk_preference == "growth" and instrument.asset_class in ("deposit", "tax_advantaged"):
        return "Provides stability and capital protection, though real post-tax growth may lag equity over long horizons."
    return "Broadly aligned with stated horizon and preference under prototype assumptions."


def run_cross_asset_comparison(
    req: ComparisonRequest,
    instruments: Iterable[InstrumentDetail],
) -> ComparisonResponse:
    """Compute deterministic like-for-like cross-asset comparison."""
    catalog_map = {inst.instrument_id: inst for inst in instruments}

    if req.instrument_ids:
        selected = [catalog_map[i] for i in req.instrument_ids if i in catalog_map]
    else:
        default_ids = [
            "mf-nifty50-direct",
            "eq-hdfcbank-nse",
            "gold-nippon-etf",
            "dep-sbi-fd-3y",
            "bond-rbi-gsec-10y",
            "tax-ppf-sovereign",
        ]
        selected = [catalog_map[i] for i in default_ids if i in catalog_map]

    results: list[ComparisonItemResult] = []
    for inst in selected:
        if inst.data_quality_status == "insufficient" or not inst.scenarios.scenarios_available:
            continue

        assumptions = inst.annual_return_assumptions
        fee_drag = inst.costs_tax_liquidity.fee_or_expense_ratio_pct

        best_net = assumptions.get("best_annual_pct", 0.0) - fee_drag
        base_net = assumptions.get("base_annual_pct", 0.0) - fee_drag
        worst_net = assumptions.get("worst_annual_pct", 0.0) - fee_drag

        if req.cadence == "monthly_sip":
            # Note: for FD/PPF/bond lump-sum instruments, monthly SIP models recurring deposits/tranches
            total_invested = round(req.amount_inr * req.horizon_months, 2)
            best_corpus = project_monthly_sip(req.amount_inr, best_net, req.horizon_months)
            base_corpus = project_monthly_sip(req.amount_inr, base_net, req.horizon_months)
            worst_corpus = project_monthly_sip(req.amount_inr, worst_net, req.horizon_months)
            cadence_label = (
                f"₹{req.amount_inr:,.0f}/mo SIP"
                if inst.is_sip_eligible
                else f"₹{req.amount_inr:,.0f}/mo recurring tranche"
            )
        else:
            total_invested = round(req.amount_inr, 2)
            best_corpus = project_lump_sum(req.amount_inr, best_net, req.horizon_months)
            base_corpus = project_lump_sum(req.amount_inr, base_net, req.horizon_months)
            worst_corpus = project_lump_sum(req.amount_inr, worst_net, req.horizon_months)
            cadence_label = f"₹{req.amount_inr:,.0f} lump sum"

        base_real = adjust_for_inflation(base_corpus, req.inflation_rate_pct, req.horizon_months)

        tax_rate_pct, tax_caveat = estimate_effective_tax_rate_pct(inst, req.tax_slab_pct)
        base_gain = max(0.0, base_corpus - total_invested)
        post_tax_gain = round(base_gain * (1.0 - tax_rate_pct / 100.0), 2)

        comparability_warning = None
        if inst.asset_class in ("deposit", "tax_advantaged"):
            comparability_warning = (
                "Contractual/administered return product: range reflects rate/reinvestment/inflation uncertainty rather than equity-style market volatility."
            )
        elif req.cadence == "monthly_sip" and not inst.is_sip_eligible:
            comparability_warning = (
                "Not a native SIP vehicle: modeled as equal monthly contributions/tranches for like-for-like cash-flow comparison."
            )

        results.append(
            ComparisonItemResult(
                instrument_id=inst.instrument_id,
                name=inst.name,
                asset_class=inst.asset_class,
                asset_class_display=inst.asset_class_display,
                cadence_applied=cadence_label,
                total_invested_inr=total_invested,
                best_corpus_inr=best_corpus,
                base_corpus_inr=base_corpus,
                worst_corpus_inr=worst_corpus,
                base_real_inflation_adj_corpus_inr=base_real,
                best_annualized_pct=round(best_net, 2),
                base_annualized_pct=round(base_net, 2),
                worst_annualized_pct=round(worst_net, 2),
                fee_drag_pct=round(fee_drag, 2),
                estimated_post_tax_base_gain_inr=post_tax_gain,
                tax_caveat=tax_caveat,
                liquidity_and_lock_in=f"{inst.costs_tax_liquidity.liquidity_profile} | Lock-in: {inst.costs_tax_liquidity.lock_in_period}",
                risk_level=inst.risk_level,
                opportunity_score=inst.opportunity_score,
                evidence_quality_label=inst.evidence_quality_label,
                suitability_note=_suitability_note(inst, req),
                comparability_warning=comparability_warning,
            )
        )

    return ComparisonResponse(
        is_demo_data=True,
        generated_at=datetime.now(timezone.utc).isoformat(),
        inputs=req,
        methodology_summary=(
            "Deterministic monthly compounding net of stated expense ratios/fees. "
            "Monthly SIP uses beginning-of-month installments; real corpus discounts by stated annual inflation."
        ),
        assumptions_disclosure=[
            "DEMO / PROTOTYPE PARAMETERS: Return bands are illustrative research assumptions, not guaranteed future returns.",
            f"Assumed annual CPI inflation: {req.inflation_rate_pct:.1f}%.",
            f"Assumed marginal income tax slab for interest/slab-taxed products: {req.tax_slab_pct:.1f}%.",
            "Excludes brokerage slippage, exit loads on premature redemptions, and surcharge/cess nuances.",
        ],
        results=results,
    )
