import os
import sqlite3
from contextlib import contextmanager

DB_PATH = os.environ.get(
    "TRANSLATION_DB_PATH",
    os.path.join(os.path.dirname(__file__), "translations.db"),
)


def get_connection():
    conn = sqlite3.connect(DB_PATH)
    conn.row_factory = sqlite3.Row
    conn.execute("PRAGMA foreign_keys = ON;")
    return conn


@contextmanager
def db_session():
    conn = get_connection()
    try:
        yield conn
        conn.commit()
    except Exception:
        conn.rollback()
        raise
    finally:
        conn.close()


def init_db():
    with db_session() as conn:
        conn.execute(
            """
            CREATE TABLE IF NOT EXISTS translation_history (
                id INTEGER PRIMARY KEY AUTOINCREMENT,
                source_text TEXT NOT NULL,
                source_language TEXT NOT NULL,
                target_language TEXT NOT NULL,
                translated_text TEXT NOT NULL,
                created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
            )
            """
        )
        conn.execute(
            """
            CREATE TABLE IF NOT EXISTS favorites (
                id INTEGER PRIMARY KEY AUTOINCREMENT,
                translation_id INTEGER NOT NULL UNIQUE,
                created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
                FOREIGN KEY (translation_id) REFERENCES translation_history(id) ON DELETE CASCADE
            )
            """
        )


def save_translation(source_text, source_language, target_language, translated_text):
    with db_session() as conn:
        cursor = conn.execute(
            """
            INSERT INTO translation_history (
                source_text, source_language, target_language, translated_text
            ) VALUES (?, ?, ?, ?)
            """,
            (source_text, source_language, target_language, translated_text),
        )
        row_id = cursor.lastrowid
        row = conn.execute(
            """
            SELECT h.*, CASE WHEN f.id IS NOT NULL THEN 1 ELSE 0 END AS is_favorite
            FROM translation_history h
            LEFT JOIN favorites f ON f.translation_id = h.id
            WHERE h.id = ?
            """,
            (row_id,),
        ).fetchone()
        return dict(row)


def get_history(limit=100, search=""):
    with db_session() as conn:
        if search:
            like = f"%{search}%"
            rows = conn.execute(
                """
                SELECT h.*, CASE WHEN f.id IS NOT NULL THEN 1 ELSE 0 END AS is_favorite
                FROM translation_history h
                LEFT JOIN favorites f ON f.translation_id = h.id
                WHERE h.source_text LIKE ? OR h.translated_text LIKE ?
                   OR h.source_language LIKE ? OR h.target_language LIKE ?
                ORDER BY h.created_at DESC, h.id DESC
                LIMIT ?
                """,
                (like, like, like, like, limit),
            ).fetchall()
        else:
            rows = conn.execute(
                """
                SELECT h.*, CASE WHEN f.id IS NOT NULL THEN 1 ELSE 0 END AS is_favorite
                FROM translation_history h
                LEFT JOIN favorites f ON f.translation_id = h.id
                ORDER BY h.created_at DESC, h.id DESC
                LIMIT ?
                """,
                (limit,),
            ).fetchall()
        return [dict(r) for r in rows]


def clear_history():
    with db_session() as conn:
        conn.execute("DELETE FROM favorites")
        conn.execute("DELETE FROM translation_history")


def get_favorites():
    with db_session() as conn:
        rows = conn.execute(
            """
            SELECT h.*, 1 AS is_favorite, f.created_at AS favorited_at
            FROM favorites f
            JOIN translation_history h ON h.id = f.translation_id
            ORDER BY f.created_at DESC, f.id DESC
            """
        ).fetchall()
        return [dict(r) for r in rows]


def add_favorite(translation_id):
    with db_session() as conn:
        conn.execute(
            "INSERT OR IGNORE INTO favorites (translation_id) VALUES (?)",
            (translation_id,),
        )
        return {"translation_id": translation_id, "is_favorite": True}


def remove_favorite(translation_id):
    with db_session() as conn:
        conn.execute(
            "DELETE FROM favorites WHERE translation_id = ?",
            (translation_id,),
        )
        return {"translation_id": translation_id, "is_favorite": False}
