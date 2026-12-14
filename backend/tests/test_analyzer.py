"""Unit tests for the PhishingGuard.ai rule-based analyzer."""

from analyzer import analyze_email, defang_url
from samples import SAMPLE_EMAILS


def test_defang_url_neutralizes_scheme_and_dots():
    assert defang_url("https://login.example.com/verify") == "hxxps://login[.]example[.]com/verify"
    assert defang_url("http://198.51.100.42/path") == "hxxp://198[.]51[.]100[.]42/path"


def test_sample_emails_score_in_expected_tiers():
    by_id = {s["id"]: s for s in SAMPLE_EMAILS}

    high_res = analyze_email(by_id["high-risk-bank"]["body"])
    assert high_res["classification"] == "High Risk"
    assert high_res["score"] >= 65

    med_res = analyze_email(by_id["medium-risk-invoice"]["body"])
    assert med_res["classification"] == "Medium Risk"
    assert 30 <= med_res["score"] < 65

    low_res = analyze_email(by_id["low-risk-digest"]["body"])
    assert low_res["classification"] == "Low Risk"
    assert low_res["score"] < 30


def test_score_is_capped_at_100():
    extreme = (
        "From: PayPal Security <alert@paypa1-support.tk>\n"
        "Reply-To: hacker@evil-domain.xyz\n"
        "Authentication-Results: spf=fail dkim=fail dmarc=fail\n\n"
        "URGENT ACTION REQUIRED! Account suspended within 24 hours! "
        "Confirm your password, OTP, SSN, credit card, and wire transfer immediately at "
        "http://192.0.2.15/login?user@paypal.com and open invoice.docm"
    )
    res = analyze_email(extreme)
    assert res["score"] == 100
    assert res["classification"] == "High Risk"
