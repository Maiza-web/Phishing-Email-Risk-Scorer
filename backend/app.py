"""Local Flask API for PhishingGuard.ai.

Runs strictly locally: accepts pasted email text via POST /api/analyze,
evaluates it with the rule-based analyzer, and returns structured JSON.
"""

from __future__ import annotations

from flask import Flask, jsonify, request
from flask_cors import CORS

from analyzer import analyze_email
from samples import SAMPLE_EMAILS

app = Flask(__name__)
CORS(app, resources={r"/api/*": {"origins": ["http://localhost:5173", "http://127.0.0.1:5173"]}})


@app.get("/api/health")
def health_check():
    """Return local API status and privacy guarantee metadata."""
    return jsonify(
        {
            "status": "ok",
            "service": "PhishingGuard.ai Local API",
            "external_transmission": False,
        }
    )


@app.get("/api/samples")
def list_samples():
    """Return built-in synthetic sample emails for demonstration."""
    return jsonify({"samples": SAMPLE_EMAILS})


@app.post("/api/analyze")
def analyze_endpoint():
    """Analyze email content locally using the rule-based scoring engine."""
    payload = request.get_json(silent=True) or {}
    email_text = str(payload.get("email_text", "") or "")
    subject = str(payload.get("subject", "") or "")
    sender = str(payload.get("sender", "") or "")
    reply_to = str(payload.get("reply_to", "") or "")

    if not any([email_text.strip(), subject.strip(), sender.strip(), reply_to.strip()]):
        return (
            jsonify(
                {
                    "error": "Please paste email content or enter header fields before analyzing."
                }
            ),
            400,
        )

    result = analyze_email(
        email_text=email_text,
        subject=subject,
        sender=sender,
        reply_to=reply_to,
    )
    return jsonify(result)


if __name__ == "__main__":
    app.run(host="127.0.0.1", port=5000, debug=False)
