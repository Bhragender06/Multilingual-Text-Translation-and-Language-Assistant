import time
from models.translation_model import run_marian_inference
from services.language_detection import detect_language
from database.db import save_translation


def translate_text(
    text: str,
    target_language: str,
    source_language: str = "auto",
    save_history: bool = True,
) -> dict:
    started = time.perf_counter()
    detected = None

    if not source_language or source_language == "auto":
        detected = detect_language(text)
        resolved_source = detected["language"]
    else:
        resolved_source = source_language

    translated_text, model_name = run_marian_inference(
        text, resolved_source, target_language
    )
    latency_ms = round((time.perf_counter() - started) * 1000, 1)

    record = None
    if save_history:
        record = save_translation(
            source_text=text,
            source_language=resolved_source,
            target_language=target_language,
            translated_text=translated_text,
        )

    return {
        "id": record["id"] if record else None,
        "source_language": resolved_source,
        "target_language": target_language,
        "original_text": text,
        "translated_text": translated_text,
        "model": model_name,
        "latency_ms": latency_ms,
        "detected": detected,
        "created_at": record["created_at"] if record else None,
    }
