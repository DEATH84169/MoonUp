from __future__ import annotations

from typing import Any, Literal, Optional
from pydantic import BaseModel, Field


AssetClass = Literal[
    "equity",
    "mutual_fund",
    "etf",
    "gold",
    "bond",
    "deposit",
    "tax_advantaged",
    "reit",
]

DataQualityStatus = Literal["valid", "stale", "insufficient", "conflicting"]

OpportunityLabel = Literal[
    "strong_candidate",
    "promising",
    "mixed_neutral",
    "poor",
    "very_poor",
    "insufficient_evidence",
]

RiskLevel = Literal["low", "moderate", "elevated", "high", "very_high"]


class ClaimEvidence(BaseModel):
    source_id: str
    title: str
    source_name: str
    source_tier: int = Field(ge=1, le=7, description="1=Regulator/Filing .. 7=Sentiment/Forum")
    source_tier_label: str
    url: str
    document_ref: str
    claim_summary: str
    metric_value: Optional[str] = None
    published_at: str
    effective_at: str
    retrieved_at: str
    parser_version: str
    corroboration_status: Literal["corroborated", "primary_only", "conflicting", "incomplete"]
    contradiction_note: Optional[str] = None
    license_note: str


class MetricItem(BaseModel):
    key: str
    label: str
    value: str
    unit: Optional[str] = None
    as_of: str
    fact_or_estimate: Literal["verified_fact", "model_estimate", "contractual_term"]
    source_id: Optional[str] = None
    note: Optional[str] = None


class ScenarioCase(BaseModel):
    case_type: Literal["best", "base", "worst"]
    title: str
    accent: Literal["green", "neutral", "red"]
    icon: Literal["arrow_up", "minus", "arrow_down"]
    return_pct_min: float
    return_pct_max: float
    projected_value_per_1l_min: float
    projected_value_per_1l_max: float
    assumptions: list[str]
    calibrated_likelihood_pct: Optional[float] = None
    likelihood_disclosure: str
    drivers: list[str]
    evidence_ids: list[str]
    triggers: list[str]
    invalidation_conditions: list[str]
    known_unknowns: list[str]


class ScenarioModule(BaseModel):
    horizon_days: int
    horizon_label: str
    forecast_created_at: str
    model_version: str
    entry_reference_label: str
    entry_reference_value: float
    entry_reference_unit: str
    scenarios_available: bool
    unavailable_reason: Optional[str] = None
    methodology_note: str
    boundary_disclaimer: str = (
        "Modeled Worst Case is not the absolute maximum loss, and Best Case is not a cap on possible upside."
    )
    best: Optional[ScenarioCase] = None
    base: Optional[ScenarioCase] = None
    worst: Optional[ScenarioCase] = None


class HistoricalPredictionRecord(BaseModel):
    prediction_id: str
    instrument_id: str
    instrument_name: str
    prediction_date: str
    horizon_label: str
    predicted_direction: str
    predicted_return_band: str
    calibrated_prob_at_time: Optional[float] = None
    actual_outcome: str
    outcome_status: Literal["aligned", "missed", "abstained", "pending"]
    what_changed: str
    model_version: str


class CostsTaxLiquidity(BaseModel):
    fee_or_expense_ratio_pct: float
    fee_note: str
    liquidity_profile: str
    lock_in_period: str
    tax_summary: str
    inflation_sensitivity: str


class InstrumentSummary(BaseModel):
    # Section 14 minimum provenance fields + UI card summary fields
    instrument_id: str
    name: str
    ticker_or_code: str
    exchange_or_issuer: str
    asset_class: AssetClass
    asset_class_display: str
    is_sip_eligible: bool = False
    is_demo_data: bool = True
    analysis_as_of: str
    data_as_of: str
    data_quality_status: DataQualityStatus
    horizon_days: int
    horizon_label: str
    last_value: Optional[float] = None
    last_value_unit: str
    last_value_label: str
    possible_return_label: str
    possible_return_display: str
    opportunity_score: Optional[int] = Field(default=None, ge=0, le=100)
    opportunity_label: OpportunityLabel
    opportunity_display_text: str
    accent_color: Literal["green", "amber", "red", "gray"]
    probability_positive_return: Optional[float] = Field(default=None, ge=0.0, le=1.0)
    probability_calibration_reference: Optional[str] = None
    expected_return_distribution: Optional[dict[str, Any]] = None
    evidence_quality_score: int = Field(ge=0, le=100)
    evidence_quality_label: str
    forecast_reliability_score: Optional[int] = Field(default=None, ge=0, le=100)
    forecast_reliability_label: str
    risk_score: int = Field(ge=0, le=100)
    risk_level: RiskLevel
    why_this_appeared: str
    source_ids: list[str]
    model_version: Optional[str] = None
    validation_run_id: Optional[str] = None
    eligible_for_ranking: bool


class InstrumentDetail(InstrumentSummary):
    thesis: str
    catalysts: list[str]
    counterarguments: list[str]
    contradictory_research: list[str]
    open_questions: list[str]
    risks: list[str]
    entry_conditions: list[str]
    holding_horizon_guidance: str
    exit_invalidation_conditions: list[str]
    instrument_metrics: list[MetricItem]
    costs_tax_liquidity: CostsTaxLiquidity
    scenarios: ScenarioModule
    alternate_horizon_scenarios: list[ScenarioModule] = []
    evidence: list[ClaimEvidence]
    historical_predictions: list[HistoricalPredictionRecord]
    annual_return_assumptions: dict[str, float]


class ComparisonRequest(BaseModel):
    amount_inr: float = Field(gt=0, le=100_000_000, default=10000.0)
    cadence: Literal["lump_sum", "monthly_sip"] = "monthly_sip"
    horizon_months: int = Field(ge=6, le=360, default=60)
    risk_preference: Literal["conservative", "moderate", "growth"] = "moderate"
    liquidity_need: Literal["high", "medium", "low"] = "medium"
    inflation_rate_pct: float = Field(ge=0.0, le=20.0, default=5.5)
    tax_slab_pct: float = Field(ge=0.0, le=42.74, default=20.0)
    instrument_ids: Optional[list[str]] = None


class ComparisonItemResult(BaseModel):
    instrument_id: str
    name: str
    asset_class: AssetClass
    asset_class_display: str
    cadence_applied: str
    total_invested_inr: float
    best_corpus_inr: float
    base_corpus_inr: float
    worst_corpus_inr: float
    base_real_inflation_adj_corpus_inr: float
    best_annualized_pct: float
    base_annualized_pct: float
    worst_annualized_pct: float
    fee_drag_pct: float
    estimated_post_tax_base_gain_inr: float
    tax_caveat: str
    liquidity_and_lock_in: str
    risk_level: RiskLevel
    opportunity_score: Optional[int]
    evidence_quality_label: str
    suitability_note: str
    comparability_warning: Optional[str] = None


class ComparisonResponse(BaseModel):
    is_demo_data: bool = True
    generated_at: str
    inputs: ComparisonRequest
    methodology_summary: str
    assumptions_disclosure: list[str]
    results: list[ComparisonItemResult]


class PearChatRequest(BaseModel):
    message: str = Field(min_length=1, max_length=2000)
    instrument_id: Optional[str] = None
    selected_horizon_days: Optional[int] = None
    selected_scenario: Optional[Literal["best", "base", "worst"]] = None
    comparison_context: Optional[ComparisonRequest] = None
    session_id: Optional[str] = None


class PearFactItem(BaseModel):
    statement: str
    as_of: str
    source_id: Optional[str] = None
    source_name: Optional[str] = None
    url: Optional[str] = None


class PearChatResponse(BaseModel):
    assistant_name: str = "Pear"
    mode: Literal["prototype_deterministic"] = "prototype_deterministic"
    disclosure: str = (
        "Pear Prototype: deterministic retrieval & calculator engine (no live LLM connected in Phase 1)."
    )
    session_id: str
    timestamp: str
    abstained: bool = False
    abstention_reason: Optional[str] = None
    short_answer: str
    verified_facts: list[PearFactItem]
    model_estimates: list[str]
    assumptions: list[str]
    conflicting_evidence: list[str]
    unknowns: list[str]
    what_would_change_view: list[str]
    citations: list[ClaimEvidence]


class WatchlistToggleRequest(BaseModel):
    instrument_id: str
    note: Optional[str] = None


class WatchlistEntry(BaseModel):
    instrument_id: str
    added_at: str
    note: Optional[str] = None


class UserSettings(BaseModel):
    currency: str = "INR"
    timezone: str = "Asia/Kolkata"
    theme: Literal["light", "dark"] = "dark"
    show_caution_cards_by_default: bool = True
    show_insufficient_evidence_cards: bool = True
    demo_mode_acknowledged: bool = True
