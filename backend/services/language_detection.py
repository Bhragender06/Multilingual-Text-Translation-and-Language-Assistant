import re
from langdetect import detect_langs, DetectorFactory

DetectorFactory.seed = 0

SUPPORTED_LANGUAGES = {"en", "hi", "fr", "es", "de", "it", "pt", "ar", "zh", "ja"}

SCRIPT_PATTERNS = [
    ("hi", re.compile(r"[\u0900-\u097F]")),
    ("ar", re.compile(r"[\u0600-\u06FF]")),
    ("ja", re.compile(r"[\u3040-\u309F\u30A0-\u30FF]")),
    ("zh", re.compile(r"[\u4E00-\u9FFF]")),
]


def detect_language(text: str) -> dict:
    """Detect source language using script heuristics and langdetect."""
    cleaned = (text or "").strip()
    if not cleaned:
        return {"language": "en", "confidence": 0.0, "method": "default"}

    for code, pattern in SCRIPT_PATTERNS:
        if pattern.search(cleaned):
            return {"language": code, "confidence": 0.98, "method": "unicode-script"}

    try:
        candidates = detect_langs(cleaned)
        for item in candidates:
            code = item.lang.split("-")[0]
            if code in SUPPORTED_LANGUAGES:
                return {
                    "language": code,
                    "confidence": round(float(item.prob), 3),
                    "method": "langdetect",
                }
        top = candidates[0]
        return {
            "language": top.lang.split("-")[0],
            "confidence": round(float(top.prob), 3),
            "method": "langdetect",
        }
    except Exception:
        return {"language": "en", "confidence": 0.5, "method": "fallback"}
