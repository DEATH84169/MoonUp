# MoonUp — Decision Log & Open Issues

## Confirmed Decisions (from Master Product Brief)
1. **Product & Assistant Names:** **MoonUp** (platform) and **Pear** (in-house assistant).
2. **Primary UX:** Opportunity-first **Investment Radar** on app open; never chat-first.
3. **Market Scope:** India-first (NSE/BSE equities, mutual funds/SIPs, gold, G-Secs/bonds, FDs, PPF, REITs).
4. **Localhost Target:** Windows local directory `Desktop\project\MoonUp` serving `http://127.0.0.1:8000` via `Launch-MoonUp-Windows.cmd`.
5. **Repository Ownership:** `https://github.com/DEATH84169/MoonUp` (private by default).

## Engineering Choices (Phase 1 Prototype)
- **Single-Origin Serving (`127.0.0.1:8000`):** React + TypeScript + Tailwind frontend builds to `frontend/dist` and is served by FastAPI so one command starts both UI and API cleanly on Windows without CORS friction.
- **Explicit Prototype Disclosures:** Pear is implemented as a deterministic retrieval & calculator engine (`mode: "prototype_deterministic"`), and probability fields remain `null` until Phase 3 out-of-sample calibration passes.
- **Local Persistence:** SQLite (`data/moonup_local.db`) stores Watchlist and Settings; PostgreSQL + pgvector + Dagster/LangGraph remain deferred until Phase 2+.

## Open Issues / Product Backlog (Awaiting PO Decisions)
- [ ] Select licensed Indian market/MF/bond data providers & budget for Phase 2 ingestion.
- [ ] Approve final MoonUp brand palette, typography, and scoring weights.
- [ ] Confirm regulatory/SEBI Research Analyst vs private-research posture before any external/public users.
- [ ] Decide on LLM provider & retrieval architecture for Phase 4 Pear upgrade.
