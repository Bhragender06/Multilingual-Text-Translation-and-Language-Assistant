from flask import Blueprint, jsonify, request
from services.language_detection import detect_language
from services.translation_service import translate_text

translate_bp = Blueprint("translate", __name__)


@translate_bp.route("/api/translate", methods=["POST"])
def handle_translate():
    payload = request.get_json(silent=True) or {}
    text = (payload.get("text") or "").strip()
    source_language = payload.get("source_language", "auto")
    target_language = payload.get("target_language")
    save_history = payload.get("save_history", True)

    if not text:
        return jsonify({"error": "Input text is required."}), 400
    if not target_language:
        return jsonify({"error": "Target language is required."}), 400

    try:
        result = translate_text(
            text=text,
            target_language=target_language,
            source_language=source_language,
            save_history=bool(save_history),
        )
        return jsonify(result), 200
    except Exception as exc:
        return jsonify({"error": str(exc)}), 500


@translate_bp.route("/api/detect-language", methods=["POST"])
def handle_detect_language():
    payload = request.get_json(silent=True) or {}
    text = (payload.get("text") or "").strip()

    if not text:
        return jsonify({"error": "Input text is required."}), 400

    return jsonify(detect_language(text)), 200
