# MoonUp — Master Product Brief, Technical Blueprint & ChatGPT Work Handoff

**Project:** MoonUp  
**In-house AI assistant:** **Pear** (capital P; this name supersedes the earlier working name)  
**Version:** 1.0 — requirements handoff, 30 November 2026  
**Primary market:** India  
**Platform direction:** Responsive web app first; mobile-friendly, with the option to build native apps later  
**Owner:** User / Product Owner  
**Implementation partner:** ChatGPT Work / coding agents, guided by the Product Owner  
**Status:** Product concept and desired implementation are defined. Treat any previously reported MVP, tests, Git repository, or local setup as **unverified until inspected**.

> **Instruction to ChatGPT Work:** Read this entire document as the project's source-of-truth product brief. Preserve confirmed decisions, inspect any existing MoonUp code before changing it, implement in small tested increments, and report exactly what was verified. Do not replace this specification with a generic stock-tracking dashboard. Use **MoonUp** for the product and **Pear** for the assistant everywhere. Ask only when a decision cannot reasonably be resolved with the defaults and acceptance criteria here.

---

## 1. The vision in one paragraph

MoonUp is an **India-first, AI-powered investment intelligence platform** that **proactively surfaces the most promising evidence-supported opportunities the moment a user opens it**, rather than forcing the user to start a chat or search manually. It researches **Indian equities, mutual funds, SIP investment approaches, ETFs, gold and other precious metals, government and corporate bonds, fixed-income products, retirement/savings products, REITs/InvITs, and eventually more instruments**. Each rectangular opportunity card opens a detailed research view with the investment thesis, verified data, valuation or yield context, expected horizon, entry/exit *conditions*, benefits and risks, citations, prediction history, and a compact **Best / Base / Worst Case** module. **Pear**, MoonUp's in-house contextual AI assistant, lives in a bottom mobile navigation or a persistent/collapsible dashboard panel on desktop, supporting questions and critical follow-ups. All claims are source-traceable; quantitative predictions are evaluated and calibrated, never fabricated by an LLM. MoonUp must admit uncertainty, highlight missing evidence, and show **no qualified opportunities** when none pass its quality gates.

### Product promise

**Discover → Verify → Analyze → Forecast → Compare → Rank → Explain → Monitor → Evaluate.**

The aim is **better evidence-grounded decisions under uncertainty**, **not** a machine promising perfect predictions, guaranteed returns, or flawless market timing.

---

## 2. Confirmed decisions vs. proposals

### Confirmed by the Product Owner

| Area | Confirmed requirement |
|---|---|
| Name | App is **MoonUp**; assistant is **Pear**, not its former name. |
| Main interaction | **Opportunity-first dashboard on app open**; **not chat-first**. |
| Geography | **India first**: NSE/BSE equities and Indian investment instruments. Global markets can be a future expansion. |
| Breadth | Cross-asset research: stocks, mutual funds, SIP contributions, gold, bonds, and broadly every meaningful investment category where lawful and feasible. |
| Discovery | AI surfaces promising investments proactively and explains which have the most potential. |
| Opportunity cards | Rectangular cards display asset/company and estimated return potential, relevant horizon, score, risk, and status. |
| Color language | **Red accents for unattractive/high-risk opportunities, green accents for stronger opportunities, gray for insufficient evidence**. Include labels/icons—never color alone. |
| Tap-through | Clicking an investment card opens **rich, source-backed detail** with all relevant numbers, risks, benefits, and assumptions. |
| Scenarios | A **smaller rectangular Best / Base / Worst Case module** within the detail screen, using app colors, supported by Pear's explanations. |
| Chat | **Pear** is always accessible through the dashboard/bottom area; context follows the selected stock/asset and scenario. |
| Trust | Carefully chosen sources, verifiable citations, freshness, independent checking, and honest abstention. |
| Confidence | **Brutally honest, calibrated confidence**, distinct from opportunity scores, evidence quality, and risk scores. |
| AI architecture | DAG-oriented workflows, specialized analysis/forecast models, source verification, multi-step independent validation. |
| Comparison | Cross-asset comparison based on budget, time horizon, scenarios, risk, liquidity, taxes, fees, inflation, and suitability. |
| Implementation | The AI coding partner does the technical construction; the user guides product decisions and evaluates results. |
| Local development | User wants a working Windows-local app accessible via **http://127.0.0.1:8000**, with a local folder and launcher. |
| GitHub | Desired ownership: **https://github.com/DEATH84169**; target repo **DEATH84169/MoonUp**. Do not publish under an unrelated connected account. |

### Proposed defaults, **not final product decisions**

- Web-first stack: **Next.js + TypeScript + Tailwind CSS** frontend; **Python + FastAPI** backend; PostgreSQL (and pgvector if retrieval calls for it); Docker for reproducible development.
- Orchestration: lightweight scheduled Python first; adopt **Dagster** for data DAGs and **LangGraph** for stateful research agent workflows when complexity justifies it.
- Quantitative research: baseline models → scikit-learn, XGBoost/LightGBM; add complexity only if independently validated.
- Dev design: professional financial SaaS dashboard, strong typographic hierarchy, clearly distinguish facts from forecasts, responsive across desktop/tablet/mobile, accessible in both light and dark themes if feasible.
- Main dashboards: tabs/filters for All, Stocks, Mutual Funds, Gold, Fixed Income, Others.
- No live order placement or automated trade execution in the initial MVP.

The design system colors, scoring weights, data vendors, forecast horizons, platform distribution, privacy settings, and business model are not yet finally approved.

---

## 3. Product objectives and non-goals

### Primary objectives

1. Open MoonUp and **immediately see validated investment candidates** without asking Pear anything.
2. Understand the **potential reward, realistic downside, holding horizon, confidence, and reasons** for each opportunity.
3. Explore each opportunity through a detailed analysis page containing a scenario module and citations.
4. Use Pear to ask general questions, compare investments, critique a thesis, and investigate the currently selected investment.
5. Compare different Indian asset classes fairly for a specified amount, investment cadence (lump sum or monthly), horizon, and risk tolerance.
6. Make model outputs **auditable, reproducible, and retrospectively evaluated**.
7. Preserve user trust: no invented prices, citations, probabilities, source reliability numbers, or claims of certain profit.

### Deliberate non-goals for first release

- Guaranteeing a profitable trade or predicting a precise future price with certainty.
- Placing trades, purchasing funds, handling client money, or providing regulated personalized advice without a dedicated legal and operational review.
- Scraping private, prohibited, paywalled, or unlicensed market data in violation of terms.
- Faking a production AI with a static chatbot while representing it as live research.
- Ranking every asset class using an unvalidated one-size-fits-all price prediction model.
- Shipping simulated scores as actual recommendations.

---

## 4. Target users and jobs to be done

**Primary initial user:** Product Owner using MoonUp for private investment research and learning. Design for eventual broader retail use without claiming licensing or regulatory readiness.

User needs:
- “Show me the strongest evidence-supported opportunities today.”
- “What should I investigate if I can invest ₹10,000 now / ₹10,000 monthly for five years?”
- “Why is this stock considered promising? What could go wrong?”
- “Compare a stock, an equity mutual fund SIP, gold ETF, and fixed deposit on consistent assumptions.”
- “How likely is this projected outcome—and how often has your model been correct previously?”
- “What changed since your last assessment?”
- “Where did that fact come from, and when was it published?”

**Critical UX principle:** A user should be able to understand the result without trusting a color, a large percentage, or the assistant's confidence alone.

---

## 5. Investment universe and asset-specific methods

Support a **catalog of instrument types**, not a single schema that presumes all assets trade like stocks.

| Asset / instrument | Examples & coverage | Primary evaluation dimensions |
|---|---|---|
| Indian listed equities | NSE/BSE large-, mid-, small-cap, emerging companies | Price, adjusted historical return, market cap, liquidity, earnings, balance sheet, cash flow, valuation, governance, corporate actions, risks, catalysts |
| Equity mutual funds | Direct/regular, active/index, diversified, sectoral | NAV history, rolling returns, drawdowns, benchmark, holdings, concentration, expenses, tracking error, fund-manager changes where relevant |
| SIP investments | Monthly/periodic contributions **into an underlying fund or other qualifying instrument** | Contribution schedule, XIRR, fees, market sequence risk, path uncertainty, horizon; **SIP is a method, not an asset class** |
| ETFs / index products | Equity, debt, commodity, gold, silver | Index exposure, tracking difference, expense ratios, market liquidity, bid/ask spread, AUM, underlying holdings |
| Gold / silver | Physical metals, ETFs, other products as legally available | Spot/reference price, buy/sell premium, purity/storage for physical assets, fees, tax, liquidity, currency and macro exposure, product-specific counterparty risk |
| Debt and government securities | T-bills, G-Secs, SDLs, corporate bonds, debt funds | Yield-to-maturity, credit/default risk, duration, interest-rate risk, spreads, liquidity and fees |
| Deposits | Bank FDs, recurring deposits | Published rate, term, penalty/lock-in, institution risk, deposit-insurance applicability, taxation and inflation |
| Tax-advantaged / retirement | PPF, EPF, NPS and similar schemes | Eligibility, prevailing rules/rates, annual limits, lock-ins, asset allocation, withdrawals, tax treatment, regulatory constraints |
| Real-asset vehicles | REITs, InvITs | Cash distributions, underlying assets, occupancy/utilization, leverage, valuation, price/discount and liquidity |
| Optional future categories | International investments, derivatives, complex instruments | Separate approval, data access, risk and regulation gates; not MVP defaults |

**Instrument-specific truth:** Some fixed-income and savings products have contractual or administratively set returns rather than a stock-like price distribution. Explain them accordingly. “Every possible investment” is a long-term coverage goal, not a promise of immediate complete coverage.

---

## 6. Navigation and screen specifications

### 6.1 Homepage — proactive Investment Radar (P0)

On launch:
- Immediately render **last validated, cached results** with precise **as-of** timestamp, freshness status, and data-coverage disclosure.
- Top section: “Investment Radar,” risk/coverage summary, filters for asset class, horizon, risk preference, and sort.
- Primary content: **rectangular opportunity cards** (desktop grid and mobile stack); green-accented strong candidates appear higher **only after passing evidence/model gates**.
- A separate “Caution / Weak Opportunities” view may show red examples with explicit warnings; the default should not encourage trading just because a card is red/green.
- Each card shows: instrument name/ticker, instrument type, forecast horizon, **possible return or yield with clear label**, opportunity category and score, risk level, confidence/reliability status, recent update date, and a short “why this appeared” line.
- Gray state: “Insufficient reliable evidence”—no implied negative verdict.
- If nothing qualifies, show **“No opportunities passed our checks”**, not manufactured picks.
- Permanently available **Pear** control/panel (mobile bottom navigation or dock; desktop side panel or contextual dock). Chat must not obscure opportunities or prevent navigation.
- Indicate demo/simulated figures in every relevant location until genuine licensed data and independently tested models are connected.

### 6.2 Investment detail screen (P0)

Opened from an opportunity card. Include:
1. Instrument header, identifier, exchange/issuer/fund, asset type, last available price/NAV/yield with timestamp.
2. A **thesis summary**: why this opportunity merits attention, key evidence, potential catalysts and counterarguments.
3. Performance/valuation metrics relevant to the particular instrument—not generic P/E ratios for a bank FD.
4. **Best / Base / Worst Case** embedded compact rectangular panel (see Section 7).
5. Forecast horizon(s), potential outcome distribution, risk, model validation history, and uncertainty.
6. **Potential entry conditions**, **holding horizon**, and **exit/invalidation conditions** *where meaningful and supported*. No invented precise buy/sell dates or prices.
7. Fees, liquidity, taxation, lock-in and inflation considerations.
8. Evidence citations with source, publication/effective date, retrieval date, and version.
9. Contradictory research and open questions.
10. Historical model predictions vs outcomes and what changed over time.
11. “Ask Pear about this investment” contextual query entry.

### 6.3 Pear — contextual AI (P0)

- General mode: asks about Indian investing, individual assets, comparisons, risks, news, and explanations.
- Contextual mode: remembers the currently opened investment, selected horizon, scenario, relevant sources, and active comparison (within the session).
- Example questions: “Why is this ranked above the index fund?”; “What would invalidate the bullish case?”; “Explain duration risk in simple words”; “Show your source for this EPS figure.”
- Responses clearly separate **Verified facts**, **Model estimates**, **Assumptions**, **Conflicting evidence**, and **Unknowns**.
- Include clickable sources, as-of dates, and an option to challenge/refute the analysis.
- Pear may retrieve evidence and run tools, but **must not invent quantitative results**; numerical calculations and forecast probabilities come from deterministic services or validated models.
- Tool failures/stale data produce graceful abstention and troubleshooting information, not a fabricated answer.
- Chat history and personal context require privacy controls; do not expose brokerage or account data without explicit authorization.

### 6.4 Cross-Asset Comparison (P0/P1, central differentiator)

Inputs: investment amount, one-time vs monthly SIP, target horizon, broad risk preference, optional liquidity requirement, and taxation assumptions or tax-residency parameters when needed.

Example: **₹10,000 per month for five years** across an equity fund SIP, gold ETF, direct equity, FD and bond fund.

Output:
- Like-for-like projected **portfolio value/return ranges** using consistent contributions, dates, costs and assumptions.
- **Best/Base/Worst** scenarios or interpretable distribution bands, with uncertainty and assumptions.
- Potential return, downside risk, volatility/drawdowns when applicable, inflation-adjusted outcome, liquidity, lock-in, fees, taxation caveats, and suitability context.
- Confidence/evidence coverage per asset; explain when numbers cannot be directly compared.
- Transparent calculation methodology and ability to change inputs without hallucinating precision.
- Potential diversified allocations as *research scenarios*, not assumed personalized financial advice.

### 6.5 Secondary views (P1)

- Watchlist / saved research and alerts on material evidence changes.
- Prediction journal and calibration dashboard, including losses, failed calls, and abstentions.
- Portfolio risk analyzer when the user supplies holdings (optional integration later).
- Evidence timeline showing changes in thesis/forecasts.
- Instrument search and broader discovery filters.
- Settings: currency INR, time zone Asia/Kolkata, accessibility, data freshness, privacy, preferences and notification controls.

---

## 7. Best / Base / Worst Case — detailed component requirements

**Placement:** Investment detail page, as a **smaller horizontal/stacked rectangular module** consistent with MoonUp's color tokens. This component is central to the user's original requested experience.

**Layout:**
- Heading: “Scenarios · 12-month horizon” (or other selected horizon), forecast created date, and model/data version.
- Three compact cards, with Best and Worst emphasized and Base visible for comparison. Stack on narrow mobile screens.
- Best: green accent, upward icon and label; Base: neutral accent; Worst: red accent, downward icon and label.
- Each shows percentage change/value or price range **relative to an explicitly identified entry value**, assumptions, and confidence/likelihood **only if calibrated**.
- Expand/click to see “Why could this happen?”: drivers, evidence, triggers, known unknowns, warning signs and invalidation conditions.
- Indicate that modeled Worst Case is **not the absolute maximum loss**, and Best Case is **not a cap on possible upside**.
- Gray “Not enough evidence to estimate scenarios” when needed.
- Contextual “Ask Pear about this scenario” interaction.

**Quantitative method:** Scenario boundaries should be derived from documented distributions, stress tests or appropriately selected percentiles, with a clearly stated horizon and assumptions. Scenario probabilities, if displayed, must be tested and calibrated—not LLM guesses. If a chosen instrument has predictable contractual payments, model appropriate risk events instead of pretending its return distribution resembles a stock.

---

## 8. The color and accessibility language

**Visual concept:** Red → amber → green as a qualitative shorthand for opportunity *strength*; **not** “guaranteed to lose” → “guaranteed to gain.” Gray is “unknown / insufficient evidence.”

Provisional bands (must be tuned and validated before claiming significance):

| Opportunity score | Display label | Accent |
|---|---|---|
| 0–20 | Very poor | Red |
| 21–40 | Poor | Orange/red |
| 41–60 | Mixed / Neutral | Amber/neutral |
| 61–80 | Promising | Yellow-green/green |
| 81–100 | Strong candidate | Green |
| Unavailable | Insufficient evidence | Gray with question/info icon |

**Key distinction:** Opportunity score ≠ probability of a positive return ≠ evidence score ≠ forecast model reliability ≠ risk score. They must be independently defined and labeled. A score of 90/100 must **never** be presented as a “90% chance of profit.”

Accessibility requirements:
- WCAG 2.1 AA as a minimum target; keyboard navigation, labeled focus states, semantic components, correct focus management and responsive zoom.
- Never convey meaning by color alone: status text, arrow/alert/check icons, numerical values, and uncertainty labels.
- Use accessible contrast in both light and dark modes. Color values are provisional design tokens, not final brand specifications.
- Small cards readable on mobile; sufficient hit areas; respect reduced-motion settings.

---

## 9. The data and source trust system

### 9.1 Source hierarchy by claim type

**Do not assign a universal 98% “truth probability” to a website.** Evaluate claim suitability, source origin, freshness, completeness and conflict.

1. **Original filings and regulator/exchange disclosures** for reported company facts: e.g., NSE/BSE corporate announcements and SEBI filings as available and lawfully accessible.
2. **Official financial/statistical authorities** for policy, inflation, rates and macro data: e.g., RBI and other appropriate Indian public sources.
3. **Appropriately licensed market/financial-data vendors** for price/NAV/volume and instrument master data; official data where available and permitted.
4. **AMFI and fund/AMC disclosures** for mutual fund NAVs, fact sheets, scheme documents and portfolio data where legally accessible.
5. **Issuer and product documents** for government securities, FDs, NPS, PPF etc.; specific product terms and rules as of a recorded date.
6. **Established financial journalism and analyst research** for context and interpretations, corroborated against originals when feasible.
7. **Social posts, forums, rumors** only as low-trust sentiment or a research lead, never as the sole basis for a financial fact or recommendation.

Data access **must be reviewed for licensing, attribution, caching, redistribution, API limits and commercial usage**. No assumption that an endpoint may be scraped or redistributed because it is public on a website.

### 9.2 Requirements for every material claim

Capture: canonical instrument ID, claim/data field, actual numeric value/units, original source name/URL/document identifier, publication time, effective/event time, retrieval time, historical as-of availability, parser/version, citation anchor, and any contradictory evidence. Maintain immutable snapshots or suitable hashes for reproducibility where feasible.

Source-quality dimensions:
- Authenticity and authority for the claim
- Point-in-time freshness (not just scrape time)
- Independent corroboration and contradictions
- Completeness of required fields
- Historical correctness/track record when measurable
- License and usage rights

**Fact-vs-forecast boundary:** An audited balance-sheet number is historical evidence; a 12-month price increase is a statistical estimate. High-quality evidence cannot guarantee the estimate.

### 9.3 Data integrity policies

- Detect splits, dividends, suspensions, corporate actions, survivorship changes, delistings, survivorship and symbol changes.
- Align accounting announcement/publication times to prevent future leakage in backtests.
- Track stale, delayed, corrected, missing, and conflicting values visibly.
- Avoid applying historical “revised” information to a prediction that predated the revision.
- Reject or flag figures that fail reconciliation, timestamp checks, unit consistency or source quality thresholds.

---

## 10. AI / ML / DAG architecture

### 10.1 Two related but distinct graphs

- **Operational DAG:** deterministic dependencies among extraction, verification, transformations, feature generation, forecasting, calibration, scoring, publication, monitoring. An orchestrator such as Dagster may be used.
- **Research/agent workflow graph:** a controlled, stateful tool-calling workflow for Pear: interpret query → retrieve original evidence → run trusted tools → check claims → format answer / abstain. LangGraph is a possible implementation. No open-ended unbounded tool loops.

The team may also introduce an **evidence/claim knowledge graph** linking each output to its source, calculation and assumptions; this is a different concept from an execution DAG.

### 10.2 Logical pipeline

```text
Scheduled/triggered input sources
  ↓
Instrument registry + license/entitlement checks
  ↓
Ingestion and point-in-time snapshots
  ↓
Source authenticity/freshness/completeness validation
  ↓
Normalization, corporate-action adjustments, reconciliations
  ↓
Asset-specific fundamental/technical/macro/sentiment analysis
  ↓
Statistical/quant models + baseline comparisons
  ↓
Probability calibration + scenario generation + risk engine
  ↓
Independent verification and quality gate ── fail → ABSTAIN / GRAY
  ↓ pass
Asset-appropriate opportunity scoring + cross-asset normalization
  ↓
Persist result, citations, model version, analysis date, audit trail
  ↓
Serve cached Investment Radar + Investment Detail + Comparison
  ↓
Pear contextual chat retrieves those vetted outputs and their evidence
  ↓
Journal predictions; compare later actual outcomes; monitor drift
```

### 10.3 Specialized services/agents

1. **Instrument Registry:** map tickers, ISINs, AMFI scheme codes and other asset IDs; prevent symbol collisions.
2. **Financial Data Ingestion:** licensed quotes/history, NAV, rate tables, filings, news, macro data.
3. **Source Trust / Claim Verification:** provenance, timestamp, contradictions, permission checks.
4. **Company Research:** financial health, valuation, growth, governance; grounded in documents.
5. **Asset-Class Research:** mutual funds, gold, bonds, deposits and tax-advantaged products.
6. **Quant Forecast Engine:** asset-appropriate predictive models, statistical baselines, uncertainty outputs.
7. **Risk/Scenario Engine:** downside distribution, sensitivity, stress assumptions, horizon consistency.
8. **Opportunity Ranking Engine:** evidence-filtered, risk-aware selection and ranking.
9. **Cross-Asset Comparison Engine:** cash-flow-consistent, post-fee/optional post-tax scenario comparison.
10. **Pear AI Research Interface:** query planning, retrieval, trusted tool invocation, contextual explanation.
11. **Independent Audit/Evaluation:** numerical consistency, citation support, calibration and outcome tracking.

The engine should be usable without a chatbot: numerical research outputs should be first-class persisted records, not hidden in free-form LLM responses.

---

## 11. Forecasting, confidence, ranking and abstention

### 11.1 Model outputs that must be distinct

**A. Event probability:** e.g., estimated probability of a positive **total return** over a named time horizon. Only display numeric probability if meaningful out-of-sample calibration evidence exists.

**B. Forecast distribution:** scenarios, ranges and downside risks rather than a single point prediction.

**C. Evidence quality:** source coverage, completeness, freshness and contradiction checks, based on documented criteria.

**D. Forecast reliability:** observed model quality in comparable periods, including calibration, drift and sample size; never disguise a subjective number as certainty.

**E. Opportunity score:** an interpretable **decision-support ranking** that weighs risk-adjusted potential, valuation/yield attractiveness, costs, liquidity, suitability/holding horizon, and evidence. Its formula must be versioned and measured, not invented by Pear.

**F. Risk indicator:** downside, volatility, credit, liquidity, concentration and other instrument-specific risks.

### 11.2 Model and ranking methodology requirements

- Start with simple benchmarks before advanced ML; compare against buy-and-hold, relevant indexes, naive predictions and suitable asset-class baselines.
- Use time-ordered training/validation, walk-forward or purged CV where appropriate, out-of-sample testing, and unaltered prediction logs.
- Track Brier score and reliability/calibration plots (for probabilities), appropriate forecast errors, and economic performance **net of estimated fees/slippage/tax assumptions** where comparable.
- Model missing delisted/non-surviving assets to avoid survivorship bias.
- Consider transaction costs, bid/ask spread, market impact and illiquidity, especially for small-cap opportunities.
- Test bull, bear and sideways regimes; regime shift should reduce reliability or trigger abstention.
- Review the mathematical consistency of scenario percentiles, asset cash flows, time horizons and ranking normalization.
- If reliable evidence is absent, show “Insufficient evidence” and **no numeric prediction**.
- Allow **zero** qualified candidates. Never force a daily pick.

**Important:** No “perfect prediction,” “hallucination-free guarantee,” or return guarantees in product copy. Low hallucination risk is a measurable engineering target, not a proven absolute.

---

## 12. Pear conversational behavior and guardrails

Pear's personality: precise, approachable, intellectually honest, concise by default, able to expand into a detailed source-backed explanation. It should challenge unsupported investment claims, not flatter or blindly affirm the user.

**Tool-policy outline:**
1. Detect intent and identify relevant investment/horizon or compare inputs.
2. Fetch verified cached data and exact evidence snapshot; if stale, trigger permitted refresh or disclose staleness.
3. Use deterministic financial calculator/forecast APIs instead of making up numbers.
4. For fact claims, attach primary or well-corroborated citations and as-of dates.
5. Run contradiction and arithmetic checks; distinguish uncertainty in facts from forecast uncertainty.
6. Present reasons **for and against**, assumptions and missing data.
7. If reliability fails the threshold, explicitly abstain or ask for essential context.
8. Do not execute orders or claim portfolio fit without knowing material suitability inputs and required authorization.

**Example response contract:**
- Short answer
- What is verified / as-of time
- Model forecast and horizon (only if validated)
- Upside, base, downside and what causes them
- Key risks, costs and liquidity
- Evidence links
- Confidence/evidence limitations
- “What would change this view?”

**Evaluation corpus:** known filings + deliberately contradictory numbers, stale prices, broken links, news rumor masquerading as official filing, edited financial documents, model OOD periods, explicit request to fabricate certainty, and insufficient-input comparisons.

---

## 13. Initial technical architecture (proposed)

```text
Browser (Next.js/TypeScript)
 ├─ Investment Radar, opportunities, filters
 ├─ Detail views and Best/Base/Worst mini-cards
 ├─ Cross-Asset Comparison
 ├─ Watchlist / Prediction Journal
 └─ Pear chat dock / mobile bottom entry
          │ HTTP/streaming APIs
          ▼
Backend (Python/FastAPI)
 ├─ Identity, session and preference services
 ├─ Instruments and trusted market data API
 ├─ Opportunity and forecast API
 ├─ Scenarios, cash-flow, tax assumption calculators
 ├─ Comparison and risk analytics
 ├─ Pear research orchestration and retrieval tools
 └─ Audit, validation, metrics
          │
          ├── PostgreSQL (market snapshots, funds, scenarios, forecasts)
          ├── Document/blob store (source artifacts, citations)
          ├── Optional pgvector (document retrieval)
          ├── Job queue / scheduled pipeline (upgrade to Dagster)
          └── ML model registry and evaluation tracking (e.g., MLflow)
```

**Security expectations:** keep secrets in environment variables/secret manager; no tokens or credentials in Git; strict API data validation; input sanitization; account access controls; safe file handling; PII minimization; encryption for sensitive data; request logging with redaction; rate limiting; backups; model and dependency version pinning; supply-chain checks.

**Performance expectations:** serve a valid last-updated dashboard quickly from cached results instead of waiting for expensive analysis at page load; show loading/empty/error/stale states; use pagination/virtualization for long lists. Responsive first, accessible components, test on touch/keyboard/mobile.

**API sketches (not final):**
- `GET /api/health`
- `GET /api/instruments?asset_type=...`
- `GET /api/opportunities?horizon=...&risk=...`
- `GET /api/opportunities/{id}`
- `GET /api/instruments/{id}/evidence`
- `GET /api/instruments/{id}/scenarios?horizon=...`
- `POST /api/comparisons`
- `POST /api/pear/chat` (session + optional instrument context)
- `GET /api/model-evaluations`
- `GET /api/data-status`

**Core entities:** Instrument, Issuer, AssetClass, PriceOrNAVSnapshot, DocumentSource, ClaimEvidence, IngestionRun, CorporateAction, FeatureSnapshot, ModelVersion, Prediction, Scenario, ForecastEvaluation, OpportunityScore, ComparisonRequest, ChatSession, WatchlistItem, AlertEvent, AuditLog.

---

## 14. Data model / provenance minimum

For a recommendation-like research output, persist at least:

```json
{
  "instrument_id": "canonical-id",
  "asset_class": "equity | mutual_fund | etf | gold | bond | deposit | ...",
  "analysis_as_of": "ISO-8601 timestamp",
  "data_as_of": "ISO-8601 timestamp",
  "data_quality_status": "valid | stale | insufficient | conflicting",
  "horizon_days": 365,
  "opportunity_score": null,
  "opportunity_label": "insufficient_evidence",
  "probability_positive_return": null,
  "probability_calibration_reference": null,
  "expected_return_distribution": null,
  "scenarios": {"best": null, "base": null, "worst": null},
  "risks": [],
  "thesis": "",
  "counterarguments": [],
  "source_ids": [],
  "model_version": null,
  "validation_run_id": null,
  "eligible_for_ranking": false
}
```

**The nulls are intentional.** The app should be able to represent “we do not know” from the first day rather than inventing confidence and forecasts.

---

## 15. Indian regulatory and product risks

This is a product design / engineering brief, **not a legal opinion**. Before deploying a public or commercial version that ranks and recommends investments, obtain jurisdiction-specific legal review, including, as relevant:

- SEBI Research Analyst / Investment Adviser rules and applicability to automated advice, subscriptions, promotions and personalized suggestions.
- SEBI/exchange and market-data licensing; permitted data redistribution and usage.
- Rules for trade execution / algorithmic trading if broker integrations are later contemplated.
- Indian privacy/data protection requirements for accounts and holdings.
- Product-specific rules, disclosures and updated tax treatment for PPF/NPS/EPF/FD, bonds, mutual funds, digital/physical gold and other products.
- Clear differentiation between research, hypothetical scenario illustrations and individualized advice.

**For initial MVP:** private research/demo mode, **no trading orders**, no monetized personalized recommendations, prominently labeled demo data, and a clear plan for data licenses/legal review before production launch.

---

## 16. Milestone-based build plan for ChatGPT Work

### Phase 0 — Inspect and bootstrap (first task)

- Search for existing MoonUp zip/source, prior project folder, launcher and Git metadata; do not overwrite without inspection.
- Determine what is actually running/available and verify installed Python/Node/Git on the Windows laptop.
- Set working directory (requested convention) **`%USERPROFILE%\Desktop\project\MoonUp`** if appropriate and accessible.
- Configure a reproducible local start workflow that serves **http://127.0.0.1:8000** (either FastAPI serving the frontend, reverse proxy, or another documented same-origin method).
- Ensure naming is **MoonUp + Pear** consistently. Remove prior assistant name from shipped UI/copy without destroying history.
- Run/test actual app: browser loads, API returns expected JSON, frontend/backend communicate, no obvious terminal errors.
- Provide a one-click Windows launcher **`Launch-MoonUp-Windows.cmd`** (or an improved equivalent) with clear diagnostic output; do not falsely claim localhost is accessible before verifying on the user's device.

### Phase 1 — Faithful interactive demo (P0)

- Proactive, responsive dashboard with rectangle opportunity cards, accessible colors, genuine filters/selection; clear demo labels.
- Asset detail route with compact Best/Base/Worst Case scenario module and Pear contextual chat entry.
- Cross-asset comparison with **deterministic**, reproducible cash-flow examples.
- Instrument types: equity, mutual fund/SIP, gold, bond/FD (a limited credible sample is enough for functional demo).
- Working rule-based or mocked Pear should be explicitly identified as prototype; don't advertise an LLM if one is not connected.
- Automated UI/API tests including mobile layout and calculator sanity checks.

### Phase 2 — Real-data and trust foundation (P0)

- Select **lawful data providers**, establish license/access and budget approvals.
- Implement instrument registry, timestamped ingestion, data integrity checks, citations, provenance and stale/missing states.
- Separate verified facts from experimental forecasts; do not publish fabricated price targets.
- Source audit/troubleshooting UI, structured response contract and citation tests.

### Phase 3 — Research / ML / confidence (P0–P1)

- Establish baselines, point-in-time datasets, walk-forward backtesting and evaluation registry.
- Start with one narrow asset class and a small liquid Indian equity universe; expand only with proof of validity.
- Add rigorously evaluated forecast probabilities and scenarios. Abstain if validation criteria are not met.
- Build documented opportunity scoring independent of calibration/confidence; compare against relevant benchmarks.

### Phase 4 — Pear + cross-asset intelligence (P0–P1)

- Connect a genuine LLM research layer to approved retrieval/tool APIs.
- Enforce source provenance, tool-based calculations, contradiction checks, query limits, uncertainty and explainable abstention.
- Support contextual queries, comparison and counterfactual/alternative analyses.
- Integrate more asset-class-specific data/calculators and cash-flow comparisons.

### Phase 5 — Research operations & scale (P1/P2)

- Watchlist, material-change alerts, prediction journal, portfolio risk view, trend monitoring and model drift checks.
- Scheduled DAG pipelines, model registry, observability, access controls, backups and performance improvements.
- Optional global expansion, broker integrations and commercial release **only after separate legal/security decisions**.

**Rule for every phase:** produce observable working functionality, tests, concise documentation, evidence of outcomes, and a list of limitations. Do not mark a phase done based only on UI mockups.

---

## 17. Acceptance criteria for first usable MVP

1. **On open**, MoonUp renders an opportunity dashboard, not an empty chat screen.
2. Rectangular investment cards are clickable/tappable and navigate to instrument-specific detail routes.
3. Card scoring includes green/red/neutral/gray states with meaningful text/icons and no color-only communication.
4. Details show a compact **Best/Base/Worst** rectangle module with horizon, labels and clear fictional/demo markers until real vetted models exist.
5. Pear is accessible from the dashboard and is contextual within detail views. The UI discloses whether Pear is mocked vs actually model-powered.
6. User can enter amount, cadence (lump sum vs monthly), horizon, and compare sample asset classes with deterministic calculations.
7. Every real-source claim has an evidence record and time context; features relying on unavailable sources show “unavailable” instead of fabricated numbers.
8. Opportunity score, risk and confidence are visibly separate; probability fields can be null if unvalidated.
9. Screen supports basic mobile and keyboard navigation; appropriate focus states and color contrast.
10. API tests, calculation tests, and at least one automated UI flow pass.
11. Windows local startup is documented and **verified on the user's actual machine** if direct computer access is granted.
12. Code is committed to the correct Git repository/account or Git publishing is clearly reported blocked. Never silently substitute a different GitHub identity.

---

## 18. Definition of done / quality gates

**Code:** formatted, linted, type-checked where applicable, tests passing, env sample, reproducible install, README, no committed secrets.

**Data:** provenance recorded, valid units/timestamps, no unsupported numerical outputs, missing/stale/corrupt states tested.

**ML:** out-of-sample baseline comparisons, calibration and uncertainty, no look-ahead, recorded forecasts, methodology/version documented.

**Pear:** cited responses, calculations from tools, honest abstention, negative/counterfactual evidence, test cases for misleading confidence.

**Design:** consistent styles, responsive layouts, keyboard accessibility, red/green not sole signal, readable small scenario component.

**Compliance:** demo/research posture documented; external legal/data-rights review before commercial personalized recommendations or orders.

---

## 19. Deployment, Windows localhost, GitHub, and continuity

### Windows localhost requirement

Desired final local experience:
1. Project files exist on the user's Windows laptop, preferably **`Desktop\project\MoonUp`** alongside prior projects such as BidLens; inspect actual paths before assuming.
2. A working local launcher (e.g., `Launch-MoonUp-Windows.cmd`) installs/configures dependencies as needed, logs useful errors, and starts the app.
3. Browser opens **http://127.0.0.1:8000**.
4. Verify the home screen, detail screen, comparison, Pear interface and `/api/health` endpoint on **that machine**, not merely the assistant's remote environment.
5. Keep existing user files safe and do not blindly overwrite prior local work.

`127.0.0.1` is loopback on **the machine running the server**. Running a server on a remote/cloud workspace does **not** make it available on the user's laptop at that address.

### Source repository requirement

- Intended GitHub profile: **https://github.com/DEATH84169**.
- Desired repository: **`DEATH84169/MoonUp`** (check whether it exists before creating).
- A prior connector session reported authentication as **`RishirajBasu-Build`** rather than `DEATH84169`, and could not verify or write the desired repository. **Recheck the active GitHub identity** when working.
- Do **not** push MoonUp to the wrong account. Obtain/verify correct repository access first. No assumption that a public profile URL proves authenticated permissions.
- Choose repository visibility deliberately (private by default unless user chooses otherwise); protect API credentials.
- Once the repo exists and is accessible, establish `origin`, branch strategy (`main` plus feature branches), commits/PRs, CI, changelog, and link local working copy.
- “Keep updating” means commit/push **during future user-authorized work sessions or through explicitly configured automation**, not an invisible promise of autonomous continuous activity.

### Reported prior artifacts — **verify, do not assume**

Previous chat messages referred to a MoonUp MVP source ZIP, a Git bundle, dashboard screenshots, and a Windows one-click ZIP. Their existence and contents on the user's computer are **not verified by this brief**. In Work mode, inspect actual attachments/downloads/working folders and preserve useful existing code. Previous assistant messages reported eight passing tests and a FastAPI-based prototype; **rerun tests independently** rather than treating those reports as current state.

---

## 20. Role division and working method

**Product Owner (user):** product strategy, risk tolerance of the product experience, feature priorities, visual direction, investment UX judgments, approval of expenses/external access, release approval and challenge of AI claims.

**ChatGPT Work / implementation agent:** inspect code, propose architecture, implement frontend/backend/AI and data systems, run tests, fix defects, document, prepare reproducible startup, and make correct-account repository updates when authorized and technically accessible.

**Collaboration contract:**
- Do not require the Product Owner to hand-code the project.
- Build iteratively and display demos of actual working functionality.
- Explain important architecture trade-offs and review points clearly.
- Do not claim access to the laptop, the GitHub account, a deployed server, live data, or test outcomes unless independently verified.
- Preserve versioned requirements and changes. Maintain a small decision log and open-issues list.
- Ask approval for paid APIs, sensitive account access, trading actions, public release and legal-risk choices.

---

## 21. Product decision backlog (still open)

1. User account model and local-only/private initial mode.
2. Final MoonUp logo, typography, branding, light/dark palette and token values.
3. Default forecast horizons by asset type and screen.
4. Source providers, live-market permissions, latency needs and monthly budget.
5. Final opportunity scoring algorithm, asset-class normalization and ranking eligibility thresholds.
6. Statistical definition of best/base/worst scenario and scenario confidence.
7. Initial Indian universe size and which instruments are covered at MVP vs after MVP.
8. Per-user budget/risk preference onboarding (whether optional; default should not infer financial suitability).
9. Tax residency/assumptions and rules refresh process.
10. Whether to remain purely research-focused or eventually integrate regulated execution.
11. Alert cadence and privacy/notification settings.
12. Whether there will be any public users, paid plans, or commercial advice model.

**Until decided:** prefer private, research-only, no execution, clearly labeled demo/paper trading, lower-cost reversible technical choices.

---

## 22. ChatGPT Work: first execution instructions

Use the following as a prioritized task checklist when this file is uploaded to ChatGPT Work:

**First:** inspect this brief and all available MoonUp code, Windows folders and any provided ZIPs. Confirm the actual environment and code state. Do not discard existing work.

**Second:** establish a functioning local development directory on the user's Windows laptop and working localhost at **http://127.0.0.1:8000**, with a reliable launcher and explicit test evidence. If the cloud browser cannot reach the laptop or computer-use access is missing, say that clearly and provide a reproducible local execution route rather than pretending it is running.

**Third:** bring the existing app into agreement with the **confirmed MoonUp/Pear requirements**. Prioritize proactive Investment Radar, rectangular opportunity cards, accessible red-to-green states, source-aware detail pages, Best/Base/Worst mini-cards, contextual Pear, and cross-asset comparison. Clearly label demos.

**Fourth:** inspect current GitHub authentication. Only connect/create/push to **DEATH84169/MoonUp** with verified rights; otherwise report the exact missing connection. Do not use a different account just because it is connected.

**Fifth:** propose and implement the next smallest production-quality vertical slice: approved source ingestion → verified data record → evidence-backed opportunity detail → Pear grounded explanation, with tests and audit fields.

**At the end of each work session report:** changed files, commits/PRs, commands/tests executed and results, actual browser/localhost verification, what remains mocked, data/legal blockers, and the next user decision needed.

---

## 23. Brief glossary

- **Opportunity score:** interpretable attractiveness ranking; **not** probability of gain.
- **Calibrated probability:** estimated likelihood whose observed outcomes broadly match predicted frequencies over relevant evaluation samples.
- **Evidence provenance:** trace from a user-facing fact to source, date, parsing and transformations.
- **DAG:** dependency graph for reproducible work; does not itself guarantee truth.
- **RAG:** retrieving external knowledge for grounded AI responses.
- **Abstention:** refusing a forecast/ranking where evidence or model reliability is inadequate.
- **SIP:** systematic investment contribution method; underlying asset matters.
- **Point-in-time data:** only information available at that historical moment, especially for backtesting.
- **Scenario:** a conditional projection under specified assumptions; not a guaranteed limit or outcome.

---

## 24. One-paragraph implementation handoff prompt

> Build and maintain **MoonUp**, an India-first investment intelligence web application with the in-house assistant **Pear**, following the attached Master Project Brief as the source of truth. Start by inspecting the existing local files and repository; do not overwrite or invent project status. Make a working Windows-local MVP under `Desktop\project\MoonUp` with a one-click launcher verified at `http://127.0.0.1:8000`. Implement a proactive opportunity-first dashboard, accessible red/green/gray rectangular investment cards, detailed asset views containing the compact Best/Base/Worst scenario module, contextual Pear chat, and cross-asset comparison for Indian equities, mutual funds/SIPs, gold and fixed income. Use prominently labeled demo data until licensed real sources and validated models are integrated. Enforce citations, point-in-time provenance, independent numerical tools, calibration, testable abstention and honest uncertainty. Check GitHub authentication and connect only to `DEATH84169/MoonUp`, not any other account. Run actual tests, document what is real versus mocked, and report verified progress and blockers.

**End of brief.**
