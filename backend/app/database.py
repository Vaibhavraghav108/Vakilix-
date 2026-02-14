"""
Vakilix++ Database
SQLite database for storing analysis sessions and chat history.
"""

import sqlite3
import json
import uuid
from datetime import datetime
from pathlib import Path
from typing import Optional


DATABASE_PATH = Path(__file__).parent.parent / "legal_saathi.db"


def get_connection() -> sqlite3.Connection:
    """Get a database connection with row factory."""
    conn = sqlite3.connect(str(DATABASE_PATH))
    conn.row_factory = sqlite3.Row
    return conn


def init_db():
    """Initialize database tables."""
    conn = get_connection()
    cursor = conn.cursor()

    cursor.executescript("""
        CREATE TABLE IF NOT EXISTS sessions (
            id TEXT PRIMARY KEY,
            filename TEXT,
            language TEXT DEFAULT 'en',
            document_type TEXT DEFAULT 'other',
            analysis_json TEXT,
            created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
            updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
        );

        CREATE TABLE IF NOT EXISTS chat_history (
            id INTEGER PRIMARY KEY AUTOINCREMENT,
            session_id TEXT NOT NULL,
            role TEXT NOT NULL,
            content TEXT NOT NULL,
            language TEXT DEFAULT 'en',
            created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
            FOREIGN KEY (session_id) REFERENCES sessions(id)
        );

        CREATE TABLE IF NOT EXISTS negotiations (
            id INTEGER PRIMARY KEY AUTOINCREMENT,
            session_id TEXT NOT NULL,
            clause_id TEXT NOT NULL,
            negotiation_json TEXT,
            created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
            FOREIGN KEY (session_id) REFERENCES sessions(id)
        );
    """)

    conn.commit()
    conn.close()


def create_session(filename: str, language: str = "en") -> str:
    """Create a new session and return its ID."""
    session_id = str(uuid.uuid4())[:8]
    conn = get_connection()
    conn.execute(
        "INSERT INTO sessions (id, filename, language) VALUES (?, ?, ?)",
        (session_id, filename, language),
    )
    conn.commit()
    conn.close()
    return session_id


def save_analysis(session_id: str, analysis: dict):
    """Save analysis results to session."""
    conn = get_connection()
    conn.execute(
        "UPDATE sessions SET analysis_json = ?, document_type = ?, updated_at = ? WHERE id = ?",
        (
            json.dumps(analysis, ensure_ascii=False),
            analysis.get("document_type", "other"),
            datetime.utcnow().isoformat(),
            session_id,
        ),
    )
    conn.commit()
    conn.close()


def get_session(session_id: str) -> Optional[dict]:
    """Retrieve a session by ID."""
    conn = get_connection()
    row = conn.execute("SELECT * FROM sessions WHERE id = ?", (session_id,)).fetchone()
    conn.close()
    if row:
        result = dict(row)
        if result.get("analysis_json"):
            result["analysis"] = json.loads(result["analysis_json"])
        return result
    return None


def save_chat_message(session_id: str, role: str, content: str, language: str = "en"):
    """Save a chat message."""
    conn = get_connection()
    conn.execute(
        "INSERT INTO chat_history (session_id, role, content, language) VALUES (?, ?, ?, ?)",
        (session_id, role, content, language),
    )
    conn.commit()
    conn.close()


def get_chat_history(session_id: str, limit: int = 20) -> list[dict]:
    """Get chat history for a session."""
    conn = get_connection()
    rows = conn.execute(
        "SELECT role, content, language FROM chat_history WHERE session_id = ? ORDER BY created_at DESC LIMIT ?",
        (session_id, limit),
    ).fetchall()
    conn.close()
    return [dict(r) for r in reversed(rows)]


def save_negotiation(session_id: str, clause_id: str, negotiation: dict):
    """Save negotiation results."""
    conn = get_connection()
    conn.execute(
        "INSERT INTO negotiations (session_id, clause_id, negotiation_json) VALUES (?, ?, ?)",
        (session_id, clause_id, json.dumps(negotiation, ensure_ascii=False)),
    )
    conn.commit()
    conn.close()
