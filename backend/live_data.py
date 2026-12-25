from __future__ import annotations

import math
from datetime import datetime, timedelta, timezone
from typing import Any, Optional

import httpx
from pydantic import BaseModel

IST = timezone(timedelta(hours=5, minutes=30))


class LiveInstrumentSnapshot(BaseModel):
    instrument_id: str
    source_kind: str  # "yahoo_chart" | "mfapi" | "curated_rbi_mof"
    source_symbol: str
    source_name: str
    source_url: str
    last_value: float
    last_value_unit: str
    data_as_of: str
    retrieved_at: str
    return_1y_pct: Optional[float] = None
    return_3y_cagr_pct: Optional[float] = None
    return_5y_cagr_pct: Optional[float] = None
    annualized_volatility_1y_pct: Optional[float] = None
    max_drawdown_1y_pct: Optional[float] = None
    week52_low: Optional[float] = None
    week52_high: Optional[float] = None
    is_live: bool = True
    error: Optional[str] = None


YAHOO_TARGETS: dict[str, tuple[str, str]] = {
    "eq-hdfcbank-nse": ("HDFCBANK.NS", "Yahoo Finance NSE Daily Chart"),
    "eq-tcs-nse": ("TCS.NS", "Yahoo Finance NSE Daily Chart"),
    "gold-nippon-etf": ("GOLDBEES.NS", "Yahoo Finance NSE Daily Chart"),
    "reit-embassy-nse": ("EMBASSY.BO", "Yahoo Finance BSE Daily Chart"),
}

MFAPI_TARGETS: dict[str, tuple[str, str]] = {
    "mf-nifty50-direct": ("120716", "AMFI / MFAPI.in Daily NAV History"),
}


def _compute_series_stats(closes: list[float]) -> dict[str, Optional[float]]:
    clean = [float(x) for x in closes if x is not None and x > 0]
    if len(clean) < 10:
        return {
            "return_1y_pct": None,
            "annualized_volatility_1y_pct": None,
            "max_drawdown_1y_pct": None,
            "week52_low": min(clean) if clean else None,
            "week52_high": max(clean) if clean else None,
        }
    first = clean[0]
    last = clean[-1]
    ret_1y = ((last / first) - 1.0) * 100.0

    daily_rets = [
        (clean[i] / clean[i - 1]) - 1.0
        for i in range(1, len(clean))
        if clean[i - 1] > 0
    ]
    if len(daily_rets) >= 5:
        mean_r = sum(daily_rets) / len(daily_rets)
        var = sum((r - mean_r) ** 2 for r in daily_rets) / max(1, len(daily_rets) - 1)
        vol_ann = math.sqrt(var) * math.sqrt(252.0) * 100.0
    else:
        vol_ann = None

    peak = clean[0]
    max_dd = 0.0
    for val in clean:
        if val > peak:
            peak = val
        dd = ((val - peak) / peak) * 100.0
        if dd < max_dd:
            max_dd = dd

    return {
        "return_1y_pct": round(ret_1y, 2),
        "annualized_volatility_1y_pct": round(vol_ann, 2) if vol_ann is not None else None,
        "max_drawdown_1y_pct": round(max_dd, 2),
        "week52_low": round(min(clean), 2),
        "week52_high": round(max(clean), 2),
    }


def fetch_yahoo_snapshot(
    instrument_id: str,
    symbol: str,
    source_name: str,
    client: httpx.Client,
) -> LiveInstrumentSnapshot:
    url = f"https://query1.finance.yahoo.com/v8/finance/chart/{symbol}?range=1y&interval=1d"
    now_ist = datetime.now(IST).isoformat()
    resp = client.get(url, headers={"User-Agent": "Mozilla/5.0 (MoonUp Personal Research)"})
    resp.raise_for_status()
    payload: dict[str, Any] = resp.json()
    result = payload["chart"]["result"][0]
    meta = result["meta"]
    closes_raw = result["indicators"]["quote"][0].get("close", [])
    closes = [float(c) for c in closes_raw if c is not None]
    price = float(meta.get("regularMarketPrice") or closes[-1])
    ts_epoch = int(meta.get("regularMarketTime") or datetime.now(timezone.utc).timestamp())
    data_as_of = datetime.fromtimestamp(ts_epoch, tz=IST).isoformat()
    stats = _compute_series_stats(closes)

    return LiveInstrumentSnapshot(
        instrument_id=instrument_id,
        source_kind="yahoo_chart",
        source_symbol=symbol,
        source_name=source_name,
        source_url=f"https://finance.yahoo.com/quote/{symbol}",
        last_value=round(price, 2),
        last_value_unit=str(meta.get("currency") or "INR"),
        data_as_of=data_as_of,
        retrieved_at=now_ist,
        return_1y_pct=stats["return_1y_pct"],
        annualized_volatility_1y_pct=stats["annualized_volatility_1y_pct"],
        max_drawdown_1y_pct=stats["max_drawdown_1y_pct"],
        week52_low=stats["week52_low"],
        week52_high=stats["week52_high"],
        is_live=True,
    )


def fetch_mfapi_snapshot(
    instrument_id: str,
    scheme_code: str,
    source_name: str,
    client: httpx.Client,
) -> LiveInstrumentSnapshot:
    url = f"https://api.mfapi.in/mf/{scheme_code}"
    now_ist = datetime.now(IST).isoformat()
    resp = client.get(url)
    resp.raise_for_status()
    payload: dict[str, Any] = resp.json()
    data = payload.get("data") or []
    if not data:
        raise ValueError(f"Empty NAV series for scheme {scheme_code}")

    # mfapi returns newest first: date format DD-MM-YYYY
    latest_row = data[0]
    latest_nav = float(latest_row["nav"])
    latest_dt = datetime.strptime(latest_row["date"], "%d-%m-%Y").replace(
        hour=21, minute=0, tzinfo=IST
    )

    # Extract chronological 1Y slice (~252 trading days)
    slice_1y = [float(r["nav"]) for r in reversed(data[:252])]
    stats = _compute_series_stats(slice_1y)

    def _cagr_years(years: int) -> Optional[float]:
        target_dt = latest_dt - timedelta(days=365 * years)
        for row in data:
            dt = datetime.strptime(row["date"], "%d-%m-%Y").replace(hour=21, minute=0, tzinfo=IST)
            if dt <= target_dt:
                old_nav = float(row["nav"])
                actual_years = max(0.5, (latest_dt - dt).days / 365.25)
                return round((((latest_nav / old_nav) ** (1.0 / actual_years)) - 1.0) * 100.0, 2)
        return None

    return LiveInstrumentSnapshot(
        instrument_id=instrument_id,
        source_kind="mfapi",
        source_symbol=f"AMFI:{scheme_code}",
        source_name=source_name,
        source_url="https://www.amfiindia.com/nav-history-download",
        last_value=round(latest_nav, 4),
        last_value_unit="INR",
        data_as_of=latest_dt.isoformat(),
        retrieved_at=now_ist,
        return_1y_pct=stats["return_1y_pct"],
        return_3y_cagr_pct=_cagr_years(3),
        return_5y_cagr_pct=_cagr_years(5),
        annualized_volatility_1y_pct=stats["annualized_volatility_1y_pct"],
        max_drawdown_1y_pct=stats["max_drawdown_1y_pct"],
        week52_low=stats["week52_low"],
        week52_high=stats["week52_high"],
        is_live=True,
    )


def fetch_all_live_snapshots(timeout_seconds: float = 10.0) -> tuple[list[LiveInstrumentSnapshot], list[str]]:
    """Fetch all configured free personal-use live feeds. Never crashes on partial failure."""
    snapshots: list[LiveInstrumentSnapshot] = []
    errors: list[str] = []

    with httpx.Client(timeout=timeout_seconds, follow_redirects=True) as client:
        for inst_id, (scheme_code, src_name) in MFAPI_TARGETS.items():
            try:
                snapshots.append(fetch_mfapi_snapshot(inst_id, scheme_code, src_name, client))
            except Exception as exc:
                errors.append(f"{inst_id} ({scheme_code}): {exc}")

        for inst_id, (sym, src_name) in YAHOO_TARGETS.items():
            try:
                snapshots.append(fetch_yahoo_snapshot(inst_id, sym, src_name, client))
            except Exception as exc:
                errors.append(f"{inst_id} ({sym}): {exc}")

    return snapshots, errors
