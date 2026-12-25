from __future__ import annotations

import json
import sqlite3
from datetime import datetime, timezone
from pathlib import Path
from typing import Optional

from backend.live_data import LiveInstrumentSnapshot
from backend.models import UserSettings, WatchlistEntry


DEFAULT_DB_PATH = Path(__file__).resolve().parent.parent / "data" / "moonup_local.db"


class LocalStorage:
    """Lightweight SQLite store for local watchlist and user preferences."""

    def __init__(self, db_path: Path = DEFAULT_DB_PATH) -> None:
        self.db_path = db_path
        self.db_path.parent.mkdir(parents=True, exist_ok=True)
        self._init_db()

    def _connect(self) -> sqlite3.Connection:
        conn = sqlite3.connect(self.db_path)
        conn.row_factory = sqlite3.Row
        return conn

    def _init_db(self) -> None:
        with self._connect() as conn:
            conn.execute(
                """
                CREATE TABLE IF NOT EXISTS watchlist (
                    instrument_id TEXT PRIMARY KEY,
                    added_at TEXT NOT NULL,
                    note TEXT
                )
                """
            )
            conn.execute(
                """
                CREATE TABLE IF NOT EXISTS settings (
                    id INTEGER PRIMARY KEY CHECK (id = 1),
                    payload TEXT NOT NULL
                )
                """
            )
            conn.execute(
                """
                CREATE TABLE IF NOT EXISTS live_snapshots (
                    instrument_id TEXT PRIMARY KEY,
                    retrieved_at TEXT NOT NULL,
                    payload TEXT NOT NULL
                )
                """
            )
            conn.execute(
                """
                CREATE TABLE IF NOT EXISTS refresh_meta (
                    id INTEGER PRIMARY KEY CHECK (id = 1),
                    last_refresh_at TEXT NOT NULL,
                    errors_json TEXT NOT NULL
                )
                """
            )
            conn.commit()

    def list_watchlist(self) -> list[WatchlistEntry]:
        with self._connect() as conn:
            rows = conn.execute(
                "SELECT instrument_id, added_at, note FROM watchlist ORDER BY added_at DESC"
            ).fetchall()
        return [
            WatchlistEntry(
                instrument_id=row["instrument_id"],
                added_at=row["added_at"],
                note=row["note"],
            )
            for row in rows
        ]

    def add_watchlist(self, instrument_id: str, note: Optional[str] = None) -> WatchlistEntry:
        now = datetime.now(timezone.utc).isoformat()
        with self._connect() as conn:
            conn.execute(
                """
                INSERT INTO watchlist (instrument_id, added_at, note)
                VALUES (?, ?, ?)
                ON CONFLICT(instrument_id) DO UPDATE SET note = COALESCE(excluded.note, watchlist.note)
                """,
                (instrument_id, now, note),
            )
            conn.commit()
        return WatchlistEntry(instrument_id=instrument_id, added_at=now, note=note)

    def remove_watchlist(self, instrument_id: str) -> bool:
        with self._connect() as conn:
            cur = conn.execute("DELETE FROM watchlist WHERE instrument_id = ?", (instrument_id,))
            conn.commit()
            return cur.rowcount > 0

    def get_settings(self) -> UserSettings:
        with self._connect() as conn:
            row = conn.execute("SELECT payload FROM settings WHERE id = 1").fetchone()
        if not row:
            return UserSettings()
        return UserSettings(**json.loads(row["payload"]))

    def save_settings(self, settings: UserSettings) -> UserSettings:
        payload = settings.model_dump_json()
        with self._connect() as conn:
            conn.execute(
                """
                INSERT INTO settings (id, payload) VALUES (1, ?)
                ON CONFLICT(id) DO UPDATE SET payload = excluded.payload
                """,
                (payload,),
            )
            conn.commit()
        return settings

    def save_live_snapshots(
        self, snapshots: list[LiveInstrumentSnapshot], errors: list[str]
    ) -> None:
        now = datetime.now(timezone.utc).isoformat()
        with self._connect() as conn:
            for snap in snapshots:
                conn.execute(
                    """
                    INSERT INTO live_snapshots (instrument_id, retrieved_at, payload)
                    VALUES (?, ?, ?)
                    ON CONFLICT(instrument_id) DO UPDATE SET
                        retrieved_at = excluded.retrieved_at,
                        payload = excluded.payload
                    """,
                    (snap.instrument_id, snap.retrieved_at, snap.model_dump_json()),
                )
            conn.execute(
                """
                INSERT INTO refresh_meta (id, last_refresh_at, errors_json)
                VALUES (1, ?, ?)
                ON CONFLICT(id) DO UPDATE SET
                    last_refresh_at = excluded.last_refresh_at,
                    errors_json = excluded.errors_json
                """,
                (now, json.dumps(errors)),
            )
            conn.commit()

    def load_live_snapshots(self) -> dict[str, LiveInstrumentSnapshot]:
        with self._connect() as conn:
            rows = conn.execute("SELECT instrument_id, payload FROM live_snapshots").fetchall()
        out: dict[str, LiveInstrumentSnapshot] = {}
        for row in rows:
            out[row["instrument_id"]] = LiveInstrumentSnapshot(**json.loads(row["payload"]))
        return out

    def get_refresh_meta(self) -> tuple[Optional[str], list[str]]:
        with self._connect() as conn:
            row = conn.execute(
                "SELECT last_refresh_at, errors_json FROM refresh_meta WHERE id = 1"
            ).fetchone()
        if not row:
            return None, []
        return row["last_refresh_at"], json.loads(row["errors_json"])
