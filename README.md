# MoonUp — India-First Investment Intelligence Platform & Pear

> **Current Status:** **Phase 0 + Phase 1 Interactive Demo Prototype** (`http://127.0.0.1:8000`)  
> **Assistant:** **Pear** (deterministic retrieval & calculator prototype; no live LLM connected yet)  
> **Data Posture:** Prominently labeled **DEMO / PROTOTYPE** snapshots until licensed Indian market feeds and out-of-sample validated ML models are integrated in Phases 2–3.

---

## What MoonUp Is

MoonUp is an **India-first, proactive, opportunity-first investment research web application**—not a chat-first wrapper. Opening MoonUp immediately surfaces the **Investment Radar** across Indian equities, equity mutual funds & SIPs, gold ETFs, sovereign bonds, fixed deposits, PPF, and REITs.

### Core Capabilities Implemented (Phase 1 MVP)

1. **Proactive Investment Radar (`/`)**
   - Opportunity-first dashboard with rectangular cards displaying asset class, horizon, return/yield context, **Opportunity Score (0–100)**, **Risk**, **Evidence Quality**, **Calibrated Probability** (`null`/uncalibrated until backtested), and **As-of** timestamp.
   - Accessible status language with labels and icons (never color alone):
     - **Green:** Strong candidate / Promising
     - **Amber:** Mixed / Neutral
     - **Red:** Caution / Poor / Very poor (e.g., high promoter pledge + negative OCF warning case)
     - **Gray:** Insufficient evidence — honest abstention (`opportunity_score: null`, `scenarios_available: false`)
   - Filter by asset class (`All`, `Stocks`, `Mutual Funds & SIP`, `Gold`, `Fixed Income`, `Others`), horizon, risk, search query, and sort order.
   - Displays `"No opportunities passed our checks for the selected filters."` when no qualified candidates match.

2. **Investment Detail & Compact Best / Base / Worst Case Module**
   - Clicking any card opens full research detail: thesis, catalysts, counterarguments, contradictory research, open questions, entry/holding/exit conditions, instrument-specific metrics (e.g., P/B & GNPA for banks, TER & tracking error for mutual funds, YTM & modified duration for G-Secs, DICGC cap for FDs), fees/liquidity/tax/inflation notes, source citations, and historical prediction log.
   - Embedded rectangular **Best / Base / Worst Case** module with expandable `"Why could this happen?"` drivers, triggers, invalidation conditions, and `"Ask Pear"` contextual launch.

3. **Pear — Contextual AI Prototype**
   - Persistent desktop sidebar / mobile bottom drawer with explicit **Prototype · Deterministic** disclosure.
   - Follows the currently opened instrument, scenario, or cross-asset comparison.
   - Enforces guardrails: refuses to guarantee returns or invent exact future prices, abstains on insufficient-evidence instruments, uses deterministic calculators, and formats replies into Verified Facts, Model Estimates, Conflicting Evidence, Unknowns, What Would Change This View, and Citations.

4. **Cross-Asset Comparison (`Compare Assets`)**
   - Like-for-like INR calculations for **Monthly SIP** vs **One-Time Lump Sum** across equity MF, direct equity, gold ETF, bank FD, sovereign G-Sec, and PPF.
   - Outputs Best/Base/Worst corpus, annualized net return, **inflation-adjusted real corpus**, illustrative post-tax gains, liquidity/lock-in, and comparability warnings.

5. **Watchlist, Prediction Journal, Data & Trust, and Settings**
   - Local SQLite persistence (`data/moonup_local.db`) for Watchlist and User Preferences (`INR`, `Asia/Kolkata`, Light/Dark theme).
   - Prediction Journal showing aligned calls, misses, and abstentions.
   - Data & Trust screen documenting MoonUp's 7-tier source hierarchy and abstention status.

---

## Tech Stack

- **Backend:** Python + FastAPI + Pydantic v2 + SQLite (`backend/`)
- **Frontend:** React + TypeScript + Vite + Tailwind CSS (`frontend/`, compiled to `frontend/dist/` and served directly by FastAPI on `http://127.0.0.1:8000`)
- **Tests:** `pytest` (`tests/`)

---

## Windows Local Quickstart

### One-Click Desktop App & Always-On Localhost
1. Run `powershell -ExecutionPolicy Bypass -File Install-MoonUp-Desktop-App.ps1` once to create:
   - A **MoonUp** Desktop App shortcut (`MoonUp.lnk`) that starts the local server silently if needed and opens `http://127.0.0.1:8000` in standalone App Mode.
   - A Windows Startup entry (`MoonUp-Local-Server.lnk`) so `http://127.0.0.1:8000` stays continuously available at login.
2. Or double-click **`Launch-MoonUp-Windows.cmd`** in the project root (`%USERPROFILE%\Desktop\project\MoonUp`).

### Live Personal-Use Feeds (`POST /api/data-refresh`)
- **AMFI / MFAPI.in:** Live daily mutual fund NAVs and 1Y/3Y/5Y rolling CAGRs/volatility (`120716`).
- **NSE / BSE EOD Charts (Personal Research):** Live quotes and 1Y return/volatility/drawdown metrics for `HDFCBANK.NS`, `TCS.NS`, `GOLDBEES.NS`, and `EMBASSY.BO` cached locally in SQLite.

### Manual Run (PowerShell)
```powershell
python -m venv .venv
.\.venv\Scripts\python.exe -m pip install -r requirements.txt
cd frontend
npm install
npm run build
cd ..
.\.venv\Scripts\python.exe -m uvicorn backend.main:app --host 127.0.0.1 --port 8000
```

### Run Automated Tests
```powershell
.\.venv\Scripts\python.exe -m pytest -v
```

---

## API Endpoints

- `GET /api/health`
- `GET /api/instruments?asset_type=...`
- `GET /api/opportunities?asset_type=...&horizon=...&risk=...&sort_by=...`
- `GET /api/opportunities/{instrument_id}`
- `GET /api/instruments/{instrument_id}/evidence`
- `GET /api/instruments/{instrument_id}/scenarios`
- `POST /api/comparisons`
- `POST /api/pear/chat`
- `GET /api/model-evaluations`
- `GET /api/data-status`
- `GET|POST /api/watchlist`, `DELETE /api/watchlist/{instrument_id}`
- `GET|PUT /api/settings`

---

## Documentation & Roadmap

- [Master Product Brief](docs/MASTER_PROJECT_BRIEF.md)
- [Decision Log & Open Issues](docs/DECISION_LOG.md)
- **What is real vs mocked:** All API routes, deterministic SIP/lump-sum/inflation calculators, SQLite watchlist/settings persistence, abstention logic, and rule-based Pear retrieval are real and tested. Market prices, financial metrics, citations, and scenario return assumptions are **demo snapshots** pending Phase 2 licensed data feeds and Phase 3 out-of-sample model validation.
