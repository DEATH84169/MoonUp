from __future__ import annotations

from fastapi.testclient import TestClient

from backend.calculators import adjust_for_inflation, project_lump_sum, project_monthly_sip
from backend.main import app


client = TestClient(app)


def test_lump_sum_and_sip_math() -> None:
    # 12% nominal annual over 12 months on ₹1,00,000 => ₹1,12,000
    fv = project_lump_sum(100_000.0, 12.0, 12)
    assert abs(fv - 112_000.0) < 1.0

    # Monthly SIP of ₹10,000 for 60 months = ₹6,00,000 invested; at 12% p.a. should exceed ₹8,00,000
    sip_fv = project_monthly_sip(10_000.0, 12.0, 60)
    assert 800_000.0 < sip_fv < 850_000.0

    # Inflation adjustment strictly reduces nominal value when inflation > 0
    real_val = adjust_for_inflation(sip_fv, 5.5, 60)
    assert real_val < sip_fv


def test_comparison_endpoint_consistency() -> None:
    res = client.post(
        "/api/comparisons",
        json={
            "amount_inr": 10000,
            "cadence": "monthly_sip",
            "horizon_months": 60,
            "risk_preference": "moderate",
            "liquidity_need": "medium",
            "inflation_rate_pct": 5.5,
            "tax_slab_pct": 20.0,
        },
    )
    assert res.status_code == 200
    body = res.json()
    assert body["is_demo_data"] is True
    assert len(body["results"]) >= 5

    for row in body["results"]:
        assert row["total_invested_inr"] == 600_000.0
        assert row["worst_corpus_inr"] <= row["base_corpus_inr"] <= row["best_corpus_inr"]
        assert row["base_real_inflation_adj_corpus_inr"] <= row["base_corpus_inr"]
