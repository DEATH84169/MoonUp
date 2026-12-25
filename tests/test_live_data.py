from __future__ import annotations

from fastapi.testclient import TestClient

from backend.data_catalog import get_all_instruments
from backend.live_data import LiveInstrumentSnapshot, _compute_series_stats
from backend.main import app
from backend.storage import LocalStorage


def test_series_stats_computation() -> None:
    stats = _compute_series_stats([100.0, 105.0, 102.0, 110.0, 108.0, 115.0, 112.0, 118.0, 116.0, 120.0])
    assert stats["return_1y_pct"] == 20.0
    assert stats["week52_low"] == 100.0
    assert stats["week52_high"] == 120.0
    assert stats["max_drawdown_1y_pct"] < 0.0
    assert stats["annualized_volatility_1y_pct"] is not None


def test_live_snapshot_overlay_marks_live_and_preserves_abstention() -> None:
    snap = LiveInstrumentSnapshot(
        instrument_id="eq-hdfcbank-nse",
        source_kind="yahoo_chart",
        source_symbol="HDFCBANK.NS",
        source_name="Yahoo Finance NSE Daily Chart",
        source_url="https://finance.yahoo.com/quote/HDFCBANK.NS",
        last_value=859.8,
        last_value_unit="INR",
        data_as_of="2026-12-24T15:38:00+05:30",
        retrieved_at="2026-12-25T12:55:00+05:30",
        return_1y_pct=11.4,
        annualized_volatility_1y_pct=18.2,
        max_drawdown_1y_pct=-9.5,
        week52_low=740.0,
        week52_high=910.0,
    )
    items = get_all_instruments({"eq-hdfcbank-nse": snap})
    by_id = {i.instrument_id: i for i in items}

    hdfc = by_id["eq-hdfcbank-nse"]
    assert hdfc.is_demo_data is False
    assert hdfc.last_value == 859.8
    assert hdfc.last_value_label == "Live Market Price"
    assert hdfc.scenarios.entry_reference_value == 859.8
    assert any(m.key == "live_1y_ret" for m in hdfc.instrument_metrics)

    # Abstention card remains gray/demo/insufficient
    abstain = by_id["eq-abstain-microcap"]
    assert abstain.is_demo_data is True
    assert abstain.opportunity_score is None


def test_data_refresh_endpoint_with_mocked_fetch(monkeypatch, tmp_path) -> None:
    test_storage = LocalStorage(db_path=tmp_path / "test_moonup.db")
    monkeypatch.setattr("backend.main.storage", test_storage)

    fake_snap = LiveInstrumentSnapshot(
        instrument_id="mf-nifty50-direct",
        source_kind="mfapi",
        source_symbol="AMFI:120716",
        source_name="AMFI / MFAPI.in Daily NAV History",
        source_url="https://www.amfiindia.com/nav-history-download",
        last_value=178.0805,
        last_value_unit="INR",
        data_as_of="2026-12-24T21:00:00+05:30",
        retrieved_at="2026-12-25T12:55:00+05:30",
        return_1y_pct=9.2,
        return_3y_cagr_pct=14.1,
        return_5y_cagr_pct=13.5,
    )

    monkeypatch.setattr("backend.main.fetch_all_live_snapshots", lambda: ([fake_snap], []))
    client = TestClient(app)
    res = client.post("/api/data-refresh")
    assert res.status_code == 200
    body = res.json()
    assert body["refreshed_count"] == 1
    assert "mf-nifty50-direct" in body["updated_instruments"]

    detail = client.get("/api/opportunities/mf-nifty50-direct").json()
    assert detail["is_demo_data"] is False
    assert detail["last_value"] == 178.0805
