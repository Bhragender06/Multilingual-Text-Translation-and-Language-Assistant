import os
from flask import Flask, jsonify
from flask_cors import CORS
from database.db import init_db
from routes.history import history_bp
from routes.translate import translate_bp


def create_app():
    app = Flask(__name__)
    CORS(app)

    init_db()

    app.register_blueprint(translate_bp)
    app.register_blueprint(history_bp)

    @app.route("/api/health", methods=["GET"])
    def health():
        return jsonify(
            {
                "status": "ok",
                "engine": "MarianMT (Helsinki-NLP / PyTorch)",
                "database": "SQLite",
            }
        ), 200

    return app


if __name__ == "__main__":
    port = int(os.environ.get("PORT", 5000))
    application = create_app()
    application.run(host="0.0.0.0", port=port, debug=True)
