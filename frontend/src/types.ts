export type AssetClass =
  | "equity"
  | "mutual_fund"
  | "etf"
  | "gold"
  | "bond"
  | "deposit"
  | "tax_advantaged"
  | "reit";

export type AccentColor = "green" | "amber" | "red" | "gray";

export interface ClaimEvidence {
  source_id: string;
  title: string;
  source_name: string;
  source_tier: number;
  source_tier_label: string;
  url: string;
  document_ref: string;
  claim_summary: string;
  metric_value?: string | null;
  published_at: string;
  effective_at: string;
  retrieved_at: string;
  parser_version: string;
  corroboration_status: "corroborated" | "primary_only" | "conflicting" | "incomplete";
  contradiction_note?: string | null;
  license_note: string;
}

export interface MetricItem {
  key: string;
  label: string;
  value: string;
  unit?: string | null;
  as_of: string;
  fact_or_estimate: "verified_fact" | "model_estimate" | "contractual_term";
  source_id?: string | null;
  note?: string | null;
}

export interface ScenarioCase {
  case_type: "best" | "base" | "worst";
  title: string;
  accent: "green" | "neutral" | "red";
  icon: "arrow_up" | "minus" | "arrow_down";
  return_pct_min: number;
  return_pct_max: number;
  projected_value_per_1l_min: number;
  projected_value_per_1l_max: number;
  assumptions: string[];
  calibrated_likelihood_pct?: number | null;
  likelihood_disclosure: string;
  drivers: string[];
  evidence_ids: string[];
  triggers: string[];
  invalidation_conditions: string[];
  known_unknowns: string[];
}

export interface ScenarioModule {
  horizon_days: number;
  horizon_label: string;
  forecast_created_at: string;
  model_version: string;
  entry_reference_label: string;
  entry_reference_value: number;
  entry_reference_unit: string;
  scenarios_available: boolean;
  unavailable_reason?: string | null;
  methodology_note: string;
  boundary_disclaimer: string;
  best?: ScenarioCase | null;
  base?: ScenarioCase | null;
  worst?: ScenarioCase | null;
}

export interface HistoricalPredictionRecord {
  prediction_id: string;
  instrument_id: string;
  instrument_name: string;
  prediction_date: string;
  horizon_label: string;
  predicted_direction: string;
  predicted_return_band: string;
  calibrated_prob_at_time?: number | null;
  actual_outcome: string;
  outcome_status: "aligned" | "missed" | "abstained" | "pending";
  what_changed: string;
  model_version: string;
}

export interface CostsTaxLiquidity {
  fee_or_expense_ratio_pct: number;
  fee_note: string;
  liquidity_profile: string;
  lock_in_period: string;
  tax_summary: string;
  inflation_sensitivity: string;
}

export interface InstrumentSummary {
  instrument_id: string;
  name: string;
  ticker_or_code: string;
  exchange_or_issuer: string;
  asset_class: AssetClass;
  asset_class_display: string;
  is_sip_eligible: boolean;
  is_demo_data: boolean;
  analysis_as_of: string;
  data_as_of: string;
  data_quality_status: "valid" | "stale" | "insufficient" | "conflicting";
  horizon_days: number;
  horizon_label: string;
  last_value?: number | null;
  last_value_unit: string;
  last_value_label: string;
  possible_return_label: string;
  possible_return_display: string;
  opportunity_score?: number | null;
  opportunity_label: string;
  opportunity_display_text: string;
  accent_color: AccentColor;
  probability_positive_return?: number | null;
  probability_calibration_reference?: string | null;
  evidence_quality_score: number;
  evidence_quality_label: string;
  forecast_reliability_score?: number | null;
  forecast_reliability_label: string;
  risk_score: number;
  risk_level: "low" | "moderate" | "elevated" | "high" | "very_high";
  why_this_appeared: string;
  source_ids: string[];
  model_version?: string | null;
  validation_run_id?: string | null;
  eligible_for_ranking: boolean;
}

export interface InstrumentDetail extends InstrumentSummary {
  thesis: string;
  catalysts: string[];
  counterarguments: string[];
  contradictory_research: string[];
  open_questions: string[];
  risks: string[];
  entry_conditions: string[];
  holding_horizon_guidance: string;
  exit_invalidation_conditions: string[];
  instrument_metrics: MetricItem[];
  costs_tax_liquidity: CostsTaxLiquidity;
  scenarios: ScenarioModule;
  evidence: ClaimEvidence[];
  historical_predictions: HistoricalPredictionRecord[];
}

export interface OpportunitiesResponse {
  is_demo_data: boolean;
  live_count?: number;
  last_live_refresh_at?: string | null;
  analysis_as_of: string;
  data_as_of: string;
  total_returned: number;
  qualified_count: number;
  empty_gate_message?: string | null;
  items: InstrumentSummary[];
}

export interface ComparisonRequest {
  amount_inr: number;
  cadence: "lump_sum" | "monthly_sip";
  horizon_months: number;
  risk_preference: "conservative" | "moderate" | "growth";
  liquidity_need: "high" | "medium" | "low";
  inflation_rate_pct: number;
  tax_slab_pct: number;
  instrument_ids?: string[];
}

export interface ComparisonItemResult {
  instrument_id: string;
  name: string;
  asset_class: AssetClass;
  asset_class_display: string;
  cadence_applied: string;
  total_invested_inr: number;
  best_corpus_inr: number;
  base_corpus_inr: number;
  worst_corpus_inr: number;
  base_real_inflation_adj_corpus_inr: number;
  best_annualized_pct: number;
  base_annualized_pct: number;
  worst_annualized_pct: number;
  fee_drag_pct: number;
  estimated_post_tax_base_gain_inr: number;
  tax_caveat: string;
  liquidity_and_lock_in: string;
  risk_level: string;
  opportunity_score?: number | null;
  evidence_quality_label: string;
  suitability_note: string;
  comparability_warning?: string | null;
}

export interface ComparisonResponse {
  is_demo_data: boolean;
  generated_at: string;
  inputs: ComparisonRequest;
  methodology_summary: string;
  assumptions_disclosure: string[];
  results: ComparisonItemResult[];
}

export interface PearFactItem {
  statement: string;
  as_of: string;
  source_id?: string | null;
  source_name?: string | null;
  url?: string | null;
}

export interface PearChatResponse {
  assistant_name: string;
  mode: string;
  disclosure: string;
  session_id: string;
  timestamp: string;
  abstained: boolean;
  abstention_reason?: string | null;
  short_answer: string;
  verified_facts: PearFactItem[];
  model_estimates: string[];
  assumptions: string[];
  conflicting_evidence: string[];
  unknowns: string[];
  what_would_change_view: string[];
  citations: ClaimEvidence[];
}

export interface WatchlistEntry {
  instrument_id: string;
  added_at: string;
  note?: string | null;
}

export interface UserSettings {
  currency: string;
  timezone: string;
  theme: "light" | "dark";
  show_caution_cards_by_default: boolean;
  show_insufficient_evidence_cards: boolean;
  demo_mode_acknowledged: boolean;
}
