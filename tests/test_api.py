from __future__ import annotations

from fastapi.testclient import TestClient

from backend.main import app


client = TestClient(app)


def test_health_endpoint() -> None:
    res = client.get("/api/health")
    assert res.status_code == 200
    body = res.json()
    assert body["status"] == "ok"
    assert body["app"] == "MoonUp"
    assert body["assistant"] == "Pear"
    assert body["currency"] == "INR"
    assert body["timezone"] == "Asia/Kolkata"


def test_opportunities_proactive_radar_and_abstention() -> None:
    res = client.get("/api/opportunities")
    assert res.status_code == 200
    data = res.json()
    assert isinstance(data["is_demo_data"], bool)
    assert data["qualified_count"] >= 4
    items = data["items"]
    ids = {item["instrument_id"]: item for item in items}

    # Verify green qualified item has distinct score and null uncalibrated probability
    nifty = ids["mf-nifty50-direct"]
    assert nifty["accent_color"] == "green"
    assert nifty["opportunity_score"] >= 80
    assert nifty["probability_positive_return"] is None
    assert nifty["eligible_for_ranking"] is True

    # Verify red caution example is flagged ineligible for ranking
    caution = ids["eq-caution-smallcap"]
    assert caution["accent_color"] == "red"
    assert caution["eligible_for_ranking"] is False

    # Verify gray abstention item has null score and insufficient status
    abstain = ids["eq-abstain-microcap"]
    assert abstain["accent_color"] == "gray"
    assert abstain["data_quality_status"] == "insufficient"
    assert abstain["opportunity_score"] is None
    assert abstain["eligible_for_ranking"] is False


def test_opportunities_empty_gate_message() -> None:
    res = client.get("/api/opportunities", params={"q": "nonexistent_xyz_ticker"})
    assert res.status_code == 200
    data = res.json()
    assert data["qualified_count"] == 0
    assert "No opportunities passed our checks" in data["empty_gate_message"]


def test_detail_evidence_and_scenarios_endpoints() -> None:
    detail_res = client.get("/api/opportunities/bond-rbi-gsec-10y")
    assert detail_res.status_code == 200
    detail = detail_res.json()
    assert detail["asset_class"] == "bond"
    assert detail["scenarios"]["scenarios_available"] is True
    assert detail["scenarios"]["best"]["accent"] == "green"
    assert detail["scenarios"]["worst"]["accent"] == "red"

    # Insufficient-evidence instrument must have scenarios_available == False
    abstain_detail = client.get("/api/opportunities/eq-abstain-microcap").json()
    assert abstain_detail["scenarios"]["scenarios_available"] is False
    assert abstain_detail["scenarios"]["best"] is None

    ev_res = client.get("/api/instruments/eq-hdfcbank-nse/evidence")
    assert ev_res.status_code == 200
    assert len(ev_res.json()["evidence"]) >= 1

    scen_res = client.get("/api/instruments/mf-nifty50-direct/scenarios")
    assert scen_res.status_code == 200
    assert scen_res.json()["scenarios"]["scenarios_available"] is True


def test_watchlist_and_secondary_endpoints() -> None:
    add_res = client.post("/api/watchlist", json={"instrument_id": "gold-nippon-etf"})
    assert add_res.status_code == 200
    listed = client.get("/api/watchlist").json()
    assert any(w["instrument_id"] == "gold-nippon-etf" for w in listed)

    del_res = client.delete("/api/watchlist/gold-nippon-etf")
    assert del_res.status_code == 200
    assert del_res.json()["removed"] is True

    eval_res = client.get("/api/model-evaluations")
    assert eval_res.status_code == 200
    assert len(eval_res.json()["records"]) >= 2

    status_res = client.get("/api/data-status")
    assert status_res.status_code == 200
    assert status_res.json()["coverage"]["insufficient_abstained"] >= 1
