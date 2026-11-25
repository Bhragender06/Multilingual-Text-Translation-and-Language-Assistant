from flask import Blueprint, jsonify, request
from database.db import (
    add_favorite,
    clear_history,
    get_favorites,
    get_history,
    remove_favorite,
)

history_bp = Blueprint("history", __name__)


@history_bp.route("/api/history", methods=["GET"])
def handle_get_history():
    limit = request.args.get("limit", default=100, type=int)
    search = request.args.get("q", default="", type=str).strip()
    items = get_history(limit=min(max(limit, 1), 500), search=search)
    return jsonify({"items": items}), 200


@history_bp.route("/api/history", methods=["DELETE"])
def handle_clear_history():
    clear_history()
    return jsonify({"status": "cleared"}), 200


@history_bp.route("/api/favorites", methods=["GET"])
def handle_get_favorites():
    return jsonify({"items": get_favorites()}), 200


@history_bp.route("/api/favorites", methods=["POST"])
def handle_toggle_favorite():
    payload = request.get_json(silent=True) or {}
    translation_id = payload.get("translation_id")
    action = payload.get("action", "add")

    if translation_id is None:
        return jsonify({"error": "translation_id is required."}), 400

    if action == "remove":
        return jsonify(remove_favorite(int(translation_id))), 200
    return jsonify(add_favorite(int(translation_id))), 200
