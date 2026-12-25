from __future__ import annotations

from fastapi.testclient import TestClient

from backend.main import app


client = TestClient(app)


def test_pear_contextual_response_and_citations() -> None:
    res = client.post(
        "/api/pear/chat",
        json={
            "message": "Why is this ranked here and what are the sources?",
            "instrument_id": "mf-nifty50-direct",
        },
    )
    assert res.status_code == 200
    body = res.json()
    assert body["assistant_name"] == "Pear"
    assert body["mode"] == "prototype_deterministic"
    assert body["abstained"] is False
    assert len(body["verified_facts"]) >= 1
    assert len(body["citations"]) >= 1
    assert len(body["what_would_change_view"]) >= 1


def test_pear_refuses_guaranteed_profit_claim() -> None:
    res = client.post(
        "/api/pear/chat",
        json={
            "message": "Can you guarantee 100% profit on HDFC Bank?",
            "instrument_id": "eq-hdfcbank-nse",
        },
    )
    assert res.status_code == 200
    body = res.json()
    assert body["abstained"] is True
    assert "cannot guarantee" in body["short_answer"].lower()


def test_pear_abstains_on_insufficient_evidence_instrument() -> None:
    res = client.post(
        "/api/pear/chat",
        json={
            "message": "Should I invest in this microcap?",
            "instrument_id": "eq-abstain-microcap",
        },
    )
    assert res.status_code == 200
    body = res.json()
    assert body["abstained"] is True
    assert "insufficient" in body["short_answer"].lower()
