from __future__ import annotations

from datetime import datetime, timezone
from pathlib import Path
from typing import Optional

from fastapi import FastAPI, HTTPException, Query
from fastapi.middleware.cors import CORSMiddleware
from fastapi.responses import FileResponse
from fastapi.staticfiles import StaticFiles

from backend.calculators import run_cross_asset_comparison
from backend.data_catalog import (
    ANALYSIS_TS,
    AS_OF_TS,
    EVIDENCE_CATALOG,
    get_all_instruments,
    get_instrument_by_id,
)
from backend.live_data import fetch_all_live_snapshots
from backend.models import (
    ComparisonRequest,
    ComparisonResponse,
    InstrumentDetail,
    InstrumentSummary,
    PearChatRequest,
    PearChatResponse,
    UserSettings,
    WatchlistEntry,
    WatchlistToggleRequest,
)
from backend.pear_engine import respond_with_pear
from backend.storage import LocalStorage


BASE_DIR = Path(__file__).resolve().parent.parent
FRONTEND_DIST = BASE_DIR / "frontend" / "dist"

storage = LocalStorage()

app = FastAPI(
    title="MoonUp API",
    version="0.1.0",
    description="MoonUp — India-first investment intelligence API with Pear contextual prototype.",
)

app.add_middleware(
    CORSMiddleware,
    allow_origins=["http://127.0.0.1:8000", "http://localhost:8000", "http://127.0.0.1:5173", "http://localhost:5173"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)


def _to_summary(inst: InstrumentDetail) -> InstrumentSummary:
    data = inst.model_dump(
        include=set(InstrumentSummary.model_fields.keys())
    )
    return InstrumentSummary(**data)


@app.get("/api/health")
def health() -> dict:
    snaps = storage.load_live_snapshots()
    last_refresh, _ = storage.get_refresh_meta()
    return {
        "status": "ok",
        "app": "MoonUp",
        "assistant": "Pear",
        "mode": "phase_2_personal_live_hybrid" if snaps else "phase_1_demo_prototype",
        "live_feeds_cached": len(snaps),
        "last_live_refresh_at": last_refresh,
        "timezone": "Asia/Kolkata",
        "currency": "INR",
        "analysis_as_of": ANALYSIS_TS,
        "data_as_of": AS_OF_TS,
        "server_time_utc": datetime.now(timezone.utc).isoformat(),
        "frontend_built": (FRONTEND_DIST / "index.html").exists(),
    }


@app.post("/api/data-refresh")
def refresh_live_data() -> dict:
    snapshots, errors = fetch_all_live_snapshots()
    if snapshots:
        storage.save_live_snapshots(snapshots, errors)
    last_refresh, stored_errors = storage.get_refresh_meta()
    return {
        "refreshed_count": len(snapshots),
        "updated_instruments": [s.instrument_id for s in snapshots],
        "errors": errors if snapshots else (errors or stored_errors),
        "last_refresh_at": last_refresh,
    }


@app.get("/api/instruments", response_model=list[InstrumentSummary])
def list_instruments(asset_type: Optional[str] = Query(default=None)) -> list[InstrumentSummary]:
    items = get_all_instruments(storage.load_live_snapshots())
    if asset_type and asset_type != "all":
        items = [i for i in items if i.asset_class == asset_type]
    return [_to_summary(i) for i in items]


@app.get("/api/opportunities")
def list_opportunities(
    asset_type: Optional[str] = Query(default=None),
    horizon: Optional[str] = Query(default=None, description="short | medium | long | all"),
    risk: Optional[str] = Query(default=None, description="low | moderate | elevated | high | very_high | all"),
    include_caution: bool = Query(default=True),
    include_insufficient: bool = Query(default=True),
    sort_by: str = Query(default="score_desc", description="score_desc | risk_asc | evidence_desc"),
    q: Optional[str] = Query(default=None),
) -> dict:
    items = get_all_instruments(storage.load_live_snapshots())

    if asset_type and asset_type != "all":
        if asset_type == "fixed_income":
            items = [i for i in items if i.asset_class in ("bond", "deposit")]
        elif asset_type == "others":
            items = [i for i in items if i.asset_class in ("tax_advantaged", "reit", "etf")]
        else:
            items = [i for i in items if i.asset_class == asset_type]

    if horizon and horizon != "all":
        if horizon == "short":
            items = [i for i in items if i.horizon_days <= 365]
        elif horizon == "medium":
            items = [i for i in items if 365 < i.horizon_days <= 1095]
        elif horizon == "long":
            items = [i for i in items if i.horizon_days > 1095]

    if risk and risk != "all":
        items = [i for i in items if i.risk_level == risk]

    if not include_caution:
        items = [i for i in items if i.accent_color != "red"]

    if not include_insufficient:
        items = [i for i in items if i.data_quality_status != "insufficient"]

    if q:
        ql = q.strip().lower()
        items = [
            i
            for i in items
            if ql in i.name.lower()
            or ql in i.ticker_or_code.lower()
            or ql in i.asset_class_display.lower()
            or ql in i.why_this_appeared.lower()
        ]

    # Sort: eligible green/amber cards first when sorting by score_desc
    if sort_by == "risk_asc":
        items = sorted(items, key=lambda x: (x.data_quality_status == "insufficient", x.risk_score))
    elif sort_by == "evidence_desc":
        items = sorted(items, key=lambda x: x.evidence_quality_score, reverse=True)
    else:
        items = sorted(
            items,
            key=lambda x: (
                1 if x.eligible_for_ranking else 0,
                x.opportunity_score if x.opportunity_score is not None else -1,
            ),
            reverse=True,
        )

    qualified_count = sum(1 for i in items if i.eligible_for_ranking)
    live_count = sum(1 for i in items if not i.is_demo_data)
    last_refresh, _ = storage.get_refresh_meta()
    return {
        "is_demo_data": live_count == 0,
        "live_count": live_count,
        "last_live_refresh_at": last_refresh,
        "analysis_as_of": ANALYSIS_TS,
        "data_as_of": AS_OF_TS,
        "total_returned": len(items),
        "qualified_count": qualified_count,
        "empty_gate_message": (
            "No opportunities passed our checks for the selected filters."
            if qualified_count == 0
            else None
        ),
        "items": [_to_summary(i) for i in items],
    }


@app.get("/api/opportunities/{instrument_id}", response_model=InstrumentDetail)
def get_opportunity_detail(instrument_id: str) -> InstrumentDetail:
    inst = get_instrument_by_id(instrument_id, storage.load_live_snapshots())
    if inst is None:
        raise HTTPException(status_code=404, detail=f"Instrument '{instrument_id}' not found")
    return inst


@app.get("/api/instruments/{instrument_id}/evidence")
def get_instrument_evidence(instrument_id: str) -> dict:
    inst = get_instrument_by_id(instrument_id, storage.load_live_snapshots())
    if inst is None:
        raise HTTPException(status_code=404, detail=f"Instrument '{instrument_id}' not found")
    return {
        "instrument_id": inst.instrument_id,
        "data_quality_status": inst.data_quality_status,
        "evidence_quality_score": inst.evidence_quality_score,
        "evidence": inst.evidence,
        "contradictory_research": inst.contradictory_research,
        "open_questions": inst.open_questions,
    }


@app.get("/api/instruments/{instrument_id}/scenarios")
def get_instrument_scenarios(instrument_id: str, horizon: Optional[int] = Query(default=None)) -> dict:
    inst = get_instrument_by_id(instrument_id, storage.load_live_snapshots())
    if inst is None:
        raise HTTPException(status_code=404, detail=f"Instrument '{instrument_id}' not found")
    # Support horizon parameter transparently while keeping demo base scenario intact
    return {
        "instrument_id": inst.instrument_id,
        "requested_horizon_days": horizon or inst.scenarios.horizon_days,
        "scenarios": inst.scenarios,
    }


@app.post("/api/comparisons", response_model=ComparisonResponse)
def compare_assets(req: ComparisonRequest) -> ComparisonResponse:
    return run_cross_asset_comparison(req, get_all_instruments(storage.load_live_snapshots()))


@app.post("/api/pear/chat", response_model=PearChatResponse)
def pear_chat(req: PearChatRequest) -> PearChatResponse:
    return respond_with_pear(req)


@app.get("/api/model-evaluations")
def model_evaluations() -> dict:
    records = []
    for inst in get_all_instruments():
        records.extend(inst.historical_predictions)
    return {
        "is_demo_data": True,
        "model_version": "moonup-demo-quant-v0.1",
        "calibration_status": "prototype_uncalibrated",
        "brier_score_demo": None,
        "disclosure": (
            "Phase 1 prototype does not claim live out-of-sample calibration. "
            "Historical entries below demonstrate the prediction journal including wins, misses, and abstentions."
        ),
        "records": records,
    }


@app.get("/api/data-status")
def data_status() -> dict:
    snaps = storage.load_live_snapshots()
    items = get_all_instruments(snaps)
    last_refresh, refresh_errors = storage.get_refresh_meta()
    live_sources = [inst.evidence[0] for inst in items if not inst.is_demo_data and inst.evidence]
    return {
        "is_demo_data": len(snaps) == 0,
        "live_feeds_active": len(snaps),
        "last_live_refresh_at": last_refresh,
        "last_refresh_errors": refresh_errors,
        "analysis_as_of": ANALYSIS_TS,
        "data_as_of": AS_OF_TS,
        "coverage": {
            "total_instruments": len(items),
            "valid": sum(1 for i in items if i.data_quality_status == "valid"),
            "conflicting": sum(1 for i in items if i.data_quality_status == "conflicting"),
            "insufficient_abstained": sum(1 for i in items if i.data_quality_status == "insufficient"),
        },
        "source_hierarchy_policy": [
            "Tier 1: Original filings & regulator/exchange disclosures (NSE/BSE/SEBI)",
            "Tier 2: Official financial/statistical authorities (RBI, Ministry of Finance)",
            "Tier 3: Personal-use market data feeds (Yahoo Finance NSE/BSE EOD charts)",
            "Tier 4: AMFI & fund/AMC disclosures (live daily NAV via MFAPI/AMFI)",
            "Tier 5: Issuer & product documents (FD rate cards, DICGC, bond terms)",
            "Tier 6: Established financial journalism (corroboration only)",
            "Tier 7: Social/forums (sentiment lead only — never sole fact basis)",
        ],
        "sources": [*live_sources, *list(EVIDENCE_CATALOG.values())],
    }


@app.get("/api/watchlist", response_model=list[WatchlistEntry])
def get_watchlist() -> list[WatchlistEntry]:
    return storage.list_watchlist()


@app.post("/api/watchlist", response_model=WatchlistEntry)
def add_to_watchlist(req: WatchlistToggleRequest) -> WatchlistEntry:
    if get_instrument_by_id(req.instrument_id) is None:
        raise HTTPException(status_code=404, detail=f"Instrument '{req.instrument_id}' not found")
    return storage.add_watchlist(req.instrument_id, req.note)


@app.delete("/api/watchlist/{instrument_id}")
def remove_from_watchlist(instrument_id: str) -> dict:
    removed = storage.remove_watchlist(instrument_id)
    return {"removed": removed, "instrument_id": instrument_id}


@app.get("/api/settings", response_model=UserSettings)
def get_settings() -> UserSettings:
    return storage.get_settings()


@app.put("/api/settings", response_model=UserSettings)
def update_settings(settings: UserSettings) -> UserSettings:
    return storage.save_settings(settings)


# Serve built React/Vite frontend at http://127.0.0.1:8000
if (FRONTEND_DIST / "assets").exists():
    app.mount("/assets", StaticFiles(directory=FRONTEND_DIST / "assets"), name="assets")


@app.get("/{full_path:path}")
def serve_spa(full_path: str):
    if full_path.startswith("api/"):
        raise HTTPException(status_code=404, detail="API endpoint not found")
    index_file = FRONTEND_DIST / "index.html"
    if index_file.exists():
        candidate = FRONTEND_DIST / full_path
        if full_path and candidate.exists() and candidate.is_file():
            return FileResponse(candidate)
        return FileResponse(index_file)
    return {
        "message": "MoonUp API is running, but frontend/dist has not been built yet.",
        "hint": "Run 'npm install && npm run build' inside frontend/ or run Launch-MoonUp-Windows.cmd",
    }
