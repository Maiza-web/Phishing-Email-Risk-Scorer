"""Transparent, rule-based phishing email analysis engine for PhishingGuard.ai.

All analysis runs strictly in-memory on local input text.
This module never sends emails, opens links, performs DNS/HTTP lookups,
or transmits data to external services.
"""

from __future__ import annotations

import ipaddress
import re
from typing import Any
from urllib.parse import urlparse

URL_REGEX = re.compile(r"(https?://[^\s<>\"'()]+|www\.[^\s<>\"'()]+)", re.IGNORECASE)
HTML_ANCHOR_REGEX = re.compile(
    r'<a\b[^>]*href=["\']([^"\']+)["\'][^>]*>(.*?)</a>',
    re.IGNORECASE | re.DOTALL,
)
EMAIL_ADDRESS_REGEX = re.compile(r"[a-zA-Z0-9._%+-]+@([a-zA-Z0-9.-]+\.[a-zA-Z]{2,})")

URL_SHORTENERS = {
    "bit.ly",
    "tinyurl.com",
    "t.co",
    "goo.gl",
    "ow.ly",
    "is.gd",
    "buff.ly",
    "cutt.ly",
    "rb.gy",
    "shorturl.at",
    "tiny.cc",
}

RISKY_TLDS = {
    ".tk",
    ".ml",
    ".ga",
    ".cf",
    ".gq",
    ".top",
    ".xyz",
    ".click",
    ".work",
    ".support",
    ".rest",
    ".zip",
    ".mov",
}

FREE_WEBMAIL_DOMAINS = {
    "gmail.com",
    "yahoo.com",
    "outlook.com",
    "hotmail.com",
    "aol.com",
    "proton.me",
    "protonmail.com",
    "icloud.com",
    "mail.com",
    "yandex.com",
}

IMPERSONATED_BRANDS = {
    "microsoft": ("microsoft.com", "live.com", "office.com", "outlook.com"),
    "paypal": ("paypal.com",),
    "apple": ("apple.com", "icloud.com"),
    "amazon": ("amazon.com", "amazon.co.uk"),
    "google": ("google.com", "gmail.com"),
    "chase": ("chase.com", "jpmorganchase.com"),
    "bank of america": ("bankofamerica.com",),
    "wells fargo": ("wellsfargo.com",),
    "netflix": ("netflix.com",),
    "docusign": ("docusign.com", "docusign.net"),
    "fedex": ("fedex.com",),
    "dhl": ("dhl.com",),
    "irs": ("irs.gov",),
}

LOOKALIKE_PATTERNS = [
    (re.compile(r"micros[0o]ft|rnicrosoft", re.IGNORECASE), "Microsoft"),
    (re.compile(r"paypa[1l]|paypai", re.IGNORECASE), "PayPal"),
    (re.compile(r"arnazon|amaz[0o]n", re.IGNORECASE), "Amazon"),
    (re.compile(r"app[1l]e|ic[1l]oud", re.IGNORECASE), "Apple"),
    (re.compile(r"g[0o]{2}g[1l]e|go0gle", re.IGNORECASE), "Google"),
]

URGENCY_PHRASES = [
    "urgent action required",
    "immediate action required",
    "immediately",
    "within 24 hours",
    "within 48 hours",
    "account suspended",
    "account will be suspended",
    "temporarily restricted",
    "permanently closed",
    "unauthorized login",
    "unusual sign-in",
    "final notice",
    "legal action",
    "expires today",
    "act now",
    "failure to respond",
]

CREDENTIAL_PHRASES = [
    "confirm your password",
    "verify your password",
    "enter your password",
    "reset your password",
    "one-time verification code",
    "one-time passcode",
    "verification code",
    "otp",
    "pin number",
    "social security",
    "ssn",
    "credit card",
    "bank account",
    "confirm your identity",
    "verify your identity",
    "verify your account",
    "update payment",
    "billing information",
]

FINANCIAL_LURE_PHRASES = [
    "wire transfer",
    "gift card",
    "bitcoin",
    "crypto wallet",
    "overdue invoice",
    "refund pending",
    "tax refund",
    "won a prize",
    "lottery",
    "inheritance",
    "unclaimed funds",
    "claim your reward",
]

RISKY_ATTACHMENT_REGEX = re.compile(
    r"\b[\w.-]+\.(exe|scr|bat|cmd|js|vbs|ps1|iso|img|docm|xlsm|pptm|hta|zip|rar)\b",
    re.IGNORECASE,
)

GENERIC_GREETING_REGEX = re.compile(
    r"\bdear\s+(valued\s+)?(customer|user|member|client|account\s*holder|sir/madam)\b",
    re.IGNORECASE,
)

AUTH_FAILURE_REGEX = re.compile(
    r"\b(spf|dkim|dmarc)\s*=\s*(fail|softfail|permerror|temperror|none)\b",
    re.IGNORECASE,
)


def defang_url(raw_url: str) -> str:
    """Return a non-clickable defanged representation of a URL."""
    cleaned = raw_url.strip().rstrip(".,;)>\"'")
    defanged = re.sub(r"^https://", "hxxps://", cleaned, flags=re.IGNORECASE)
    defanged = re.sub(r"^http://", "hxxp://", defanged, flags=re.IGNORECASE)
    if defanged.lower().startswith("www."):
        defanged = "hxxp://" + defanged
    parts = defanged.split("/", 3)
    if len(parts) >= 3:
        parts[2] = parts[2].replace(".", "[.]")
        return "/".join(parts)
    return defanged.replace(".", "[.]")


def extract_headers(email_text: str) -> dict[str, str]:
    """Parse common email header lines if present at the top of pasted text."""
    headers: dict[str, str] = {}
    for line in email_text.splitlines()[:35]:
        stripped = line.strip()
        if not stripped:
            if headers:
                break
            continue
        match = re.match(
            r"^(From|Reply-To|Subject|Return-Path|Authentication-Results)\s*:\s*(.+)$",
            stripped,
            re.IGNORECASE,
        )
        if match:
            headers[match.group(1).lower()] = match.group(2).strip()
    return headers


def extract_domain(value: str) -> str:
    """Extract lowercase domain from an email header or address string."""
    if not value:
        return ""
    match = EMAIL_ADDRESS_REGEX.search(value)
    if match:
        return match.group(1).lower().strip(".")
    return ""


def _parse_url_host(raw_url: str) -> tuple[str, str, str]:
    """Return (scheme, hostname, full_netloc) safely without network access."""
    candidate = raw_url.strip().rstrip(".,;)>\"'")
    if candidate.lower().startswith("www."):
        candidate = "http://" + candidate
    parsed = urlparse(candidate)
    return parsed.scheme.lower(), (parsed.hostname or "").lower(), parsed.netloc.lower()


def _is_ip_host(hostname: str) -> bool:
    """Check whether hostname is a literal IPv4 or IPv6 address."""
    if not hostname:
        return False
    try:
        ipaddress.ip_address(hostname.strip("[]"))
        return True
    except ValueError:
        return False


def _domain_matches_brand(domain: str, allowed_domains: tuple[str, ...]) -> bool:
    return any(domain == d or domain.endswith("." + d) for d in allowed_domains)


def analyze_email(
    email_text: str,
    subject: str = "",
    sender: str = "",
    reply_to: str = "",
) -> dict[str, Any]:
    """Analyze pasted email content with deterministic, transparent rules."""
    raw_text = (email_text or "").strip()
    parsed_headers = extract_headers(raw_text)

    effective_subject = subject.strip() or parsed_headers.get("subject", "")
    effective_sender = sender.strip() or parsed_headers.get("from", "")
    effective_reply_to = reply_to.strip() or parsed_headers.get("reply-to", "")
    auth_results = parsed_headers.get("authentication-results", "")

    combined_text = "\n".join(
        part for part in [effective_subject, effective_sender, raw_text] if part
    )
    lowered_text = combined_text.lower()

    indicators: list[dict[str, Any]] = []
    category_points = {
        "Urgency & Social Engineering": 0,
        "Credential Harvesting": 0,
        "Link & Domain Risks": 0,
        "Sender & Header Spoofing": 0,
        "Payload & Financial Lures": 0,
        "Structural Anomalies": 0,
    }

    def add_indicator(
        rule_id: str,
        title: str,
        category: str,
        severity: str,
        points: int,
        evidence: str,
        explanation: str,
    ) -> None:
        indicators.append(
            {
                "id": rule_id,
                "title": title,
                "category": category,
                "severity": severity,
                "points": points,
                "evidence": evidence,
                "explanation": explanation,
            }
        )
        category_points[category] = category_points.get(category, 0) + points

    # 1. Urgency & Coercion
    matched_urgency = [p for p in URGENCY_PHRASES if p in lowered_text]
    if matched_urgency:
        pts = min(24, 10 + (len(matched_urgency) - 1) * 5)
        add_indicator(
            "urgency-language",
            "High-Pressure Urgency & Coercion",
            "Urgency & Social Engineering",
            "high" if pts >= 18 else "medium",
            pts,
            ", ".join(f'"{m}"' for m in matched_urgency[:4]),
            "Attackers create artificial deadlines or threaten account closure to rush victims into acting before verifying.",
        )

    # 2. Credential & Sensitive Data Requests
    matched_creds = [p for p in CREDENTIAL_PHRASES if p in lowered_text]
    if matched_creds:
        pts = min(28, 14 + (len(matched_creds) - 1) * 6)
        add_indicator(
            "credential-harvest",
            "Sensitive Credential or Identity Request",
            "Credential Harvesting",
            "high",
            pts,
            ", ".join(f'"{m}"' for m in matched_creds[:4]),
            "Legitimate organizations rarely ask you to confirm passwords, one-time codes, or financial identifiers via email links.",
        )

    # 3. Extract & Inspect URLs safely (never fetched or rendered live)
    raw_urls = URL_REGEX.findall(combined_text)
    anchor_matches = HTML_ANCHOR_REGEX.findall(raw_text)
    for href, _ in anchor_matches:
        if href.lower().startswith(("http://", "https://", "www.")):
            raw_urls.append(href)

    deduped_urls: list[str] = []
    seen_urls: set[str] = set()
    for url in raw_urls:
        cleaned = url.strip().rstrip(".,;)>\"'")
        if cleaned and cleaned not in seen_urls:
            seen_urls.add(cleaned)
            deduped_urls.append(cleaned)

    defanged_urls = [defang_url(u) for u in deduped_urls]

    ip_urls: list[str] = []
    shortener_urls: list[str] = []
    http_urls: list[str] = []
    at_urls: list[str] = []
    punycode_urls: list[str] = []
    risky_tld_urls: list[str] = []
    deep_subdomain_urls: list[str] = []
    lookalike_url_hits: list[str] = []

    for u in deduped_urls:
        scheme, host, netloc = _parse_url_host(u)
        safe_u = defang_url(u)
        if _is_ip_host(host):
            ip_urls.append(safe_u)
        if host in URL_SHORTENERS or any(host.endswith("." + s) for s in URL_SHORTENERS):
            shortener_urls.append(safe_u)
        if scheme == "http" and host not in {"localhost", "127.0.0.1"}:
            http_urls.append(safe_u)
        if "@" in netloc:
            at_urls.append(safe_u)
        if "xn--" in host:
            punycode_urls.append(safe_u)
        if any(host.endswith(tld) for tld in RISKY_TLDS):
            risky_tld_urls.append(safe_u)
        if host and not _is_ip_host(host) and len(host.split(".")) >= 4:
            deep_subdomain_urls.append(safe_u)
        for pattern, brand in LOOKALIKE_PATTERNS:
            if pattern.search(host):
                lookalike_url_hits.append(f"{safe_u} (resembles {brand})")
                break

    if ip_urls:
        add_indicator(
            "ip-address-url",
            "Direct IP Address URL Detected",
            "Link & Domain Risks",
            "high",
            25,
            "; ".join(ip_urls[:2]),
            "Links pointing directly to raw IP addresses bypass recognizable domain names and are a common phishing infrastructure indicator.",
        )

    if at_urls:
        add_indicator(
            "url-at-obfuscation",
            "URL Credential-Masking '@' Trick",
            "Link & Domain Risks",
            "high",
            25,
            "; ".join(at_urls[:2]),
            "An '@' symbol in a URL can disguise the true destination host by placing a trusted brand name before the '@'.",
        )

    if punycode_urls:
        add_indicator(
            "punycode-homograph",
            "Punycode / Homograph Domain Detected",
            "Link & Domain Risks",
            "high",
            22,
            "; ".join(punycode_urls[:2]),
            "Punycode domains ('xn--') can render lookalike non-Latin characters to spoof legitimate brand websites.",
        )

    if lookalike_url_hits:
        add_indicator(
            "lookalike-url-domain",
            "Lookalike Brand Domain in Link",
            "Link & Domain Risks",
            "high",
            22,
            "; ".join(lookalike_url_hits[:2]),
            "The link domain uses character substitutions (typosquatting) to mimic a well-known brand.",
        )

    if shortener_urls:
        add_indicator(
            "url-shortener",
            "Shortened URL Obscures Destination",
            "Link & Domain Risks",
            "medium",
            15,
            "; ".join(shortener_urls[:2]),
            "URL shorteners hide the final landing domain until clicked, making them useful for masking malicious redirects.",
        )

    if risky_tld_urls:
        add_indicator(
            "risky-tld",
            "High-Risk or Commonly Abused TLD",
            "Link & Domain Risks",
            "medium",
            15,
            "; ".join(risky_tld_urls[:2]),
            "The link uses a top-level domain frequently abused for disposable phishing campaigns.",
        )

    if http_urls:
        add_indicator(
            "unencrypted-http",
            "Unencrypted HTTP Link",
            "Link & Domain Risks",
            "medium",
            12,
            "; ".join(http_urls[:2]),
            "Legitimate sign-in or billing portals use HTTPS encryption rather than plain HTTP.",
        )

    if deep_subdomain_urls:
        add_indicator(
            "excessive-subdomains",
            "Excessive Subdomain Nesting",
            "Link & Domain Risks",
            "low",
            10,
            "; ".join(deep_subdomain_urls[:2]),
            "Phishing URLs often stack multiple brand-like subdomains before an unrelated root domain.",
        )

    # HTML anchor text vs href mismatch
    mismatched_anchors: list[str] = []
    for href, label in anchor_matches:
        clean_label = re.sub(r"<[^>]+>", "", label).strip()
        label_urls = URL_REGEX.findall(clean_label)
        if label_urls:
            _, label_host, _ = _parse_url_host(label_urls[0])
            _, href_host, _ = _parse_url_host(href)
            if label_host and href_host and label_host != href_host:
                mismatched_anchors.append(
                    f'Displayed "{defang_url(label_urls[0])}" -> Target "{defang_url(href)}"'
                )
    if mismatched_anchors:
        add_indicator(
            "anchor-mismatch",
            "Deceptive Anchor Text vs. Target URL",
            "Link & Domain Risks",
            "high",
            25,
            "; ".join(mismatched_anchors[:2]),
            "The visible link text shows one domain while the underlying href points somewhere else.",
        )

    # 4. Sender & Header Spoofing
    sender_domain = extract_domain(effective_sender)
    reply_to_domain = extract_domain(effective_reply_to)

    if sender_domain and reply_to_domain and sender_domain != reply_to_domain:
        add_indicator(
            "reply-to-mismatch",
            "Sender vs. Reply-To Domain Mismatch",
            "Sender & Header Spoofing",
            "high",
            20,
            f"From: @{sender_domain} vs. Reply-To: @{reply_to_domain}",
            "Replies are routed to a different domain than the apparent sender, a classic technique to intercept victim responses.",
        )

    sender_lower = effective_sender.lower()
    if sender_domain:
        # Lookalike sender domain
        sender_lookalike = next(
            (brand for pat, brand in LOOKALIKE_PATTERNS if pat.search(sender_domain)),
            None,
        )
        if sender_lookalike:
            add_indicator(
                "lookalike-sender",
                "Typosquatted Sender Domain",
                "Sender & Header Spoofing",
                "high",
                24,
                f"@{sender_domain} mimics {sender_lookalike}",
                "The sender domain substitutes characters to imitate an official brand domain.",
            )
        else:
            for brand, official_domains in IMPERSONATED_BRANDS.items():
                if brand in sender_lower and not _domain_matches_brand(sender_domain, official_domains):
                    reason = (
                        "uses a free webmail provider"
                        if sender_domain in FREE_WEBMAIL_DOMAINS
                        else "does not match the brand's official domain"
                    )
                    add_indicator(
                        "brand-sender-mismatch",
                        "Display Name & Sender Domain Mismatch",
                        "Sender & Header Spoofing",
                        "high",
                        22,
                        f'Sender references "{brand.title()}" from @{sender_domain}',
                        f"The sender claims to represent {brand.title()}, but the email domain ({sender_domain}) {reason}.",
                    )
                    break

        if any(sender_domain.endswith(tld) for tld in RISKY_TLDS):
            add_indicator(
                "sender-risky-tld",
                "Sender Uses High-Risk Top-Level Domain",
                "Sender & Header Spoofing",
                "medium",
                14,
                f"@{sender_domain}",
                "The sender's domain ends in a TLD commonly associated with throwaway phishing infrastructure.",
            )

    auth_failures = AUTH_FAILURE_REGEX.findall(auth_results or combined_text)
    if auth_failures:
        formatted = ", ".join(f"{proto.upper()}={status.lower()}" for proto, status in auth_failures[:3])
        add_indicator(
            "auth-header-fail",
            "Email Authentication Check Failed",
            "Sender & Header Spoofing",
            "high",
            20,
            formatted,
            "SPF, DKIM, or DMARC failures in pasted headers indicate the message may not be authorized by the claimed domain.",
        )

    # 5. Financial, Prize & Attachment Lures
    matched_financial = [p for p in FINANCIAL_LURE_PHRASES if p in lowered_text]
    if matched_financial:
        pts = min(20, 12 + (len(matched_financial) - 1) * 4)
        add_indicator(
            "financial-lure",
            "Financial, Invoice, or Reward Lure",
            "Payload & Financial Lures",
            "medium",
            pts,
            ", ".join(f'"{m}"' for m in matched_financial[:3]),
            "Unsolicited invoice, wire-transfer, crypto, or prize messages often aim to trigger financial fraud or credential theft.",
        )

    risky_attachments = sorted(set(m.group(0) for m in RISKY_ATTACHMENT_REGEX.finditer(combined_text)))
    if risky_attachments:
        add_indicator(
            "risky-attachment",
            "Potentially Dangerous Attachment Reference",
            "Payload & Financial Lures",
            "high",
            20,
            ", ".join(risky_attachments[:3]),
            "Macro-enabled Office files, archives, scripts, or executables attached to emails are frequent malware delivery vectors.",
        )

    # 6. Structural Anomalies
    generic_greeting = GENERIC_GREETING_REGEX.search(raw_text)
    if generic_greeting:
        add_indicator(
            "generic-greeting",
            "Impersonal Generic Greeting",
            "Structural Anomalies",
            "low",
            6,
            f'"{generic_greeting.group(0)}"',
            "Bulk phishing campaigns commonly address recipients generically instead of using your registered name.",
        )

    alpha_chars = [c for c in combined_text if c.isalpha()]
    uppercase_ratio = (
        sum(1 for c in alpha_chars if c.isupper()) / len(alpha_chars)
        if alpha_chars
        else 0.0
    )
    if len(alpha_chars) >= 30 and (uppercase_ratio > 0.28 or combined_text.count("!") >= 4):
        add_indicator(
            "excessive-emphasis",
            "Aggressive Capitalization or Punctuation",
            "Structural Anomalies",
            "low",
            7,
            f"Uppercase ratio {int(uppercase_ratio * 100)}%, {combined_text.count('!')} exclamation marks",
            "Heavy capitalization and repeated exclamation marks are commonly used to manufacture alarm.",
        )

    score = min(100, sum(item["points"] for item in indicators))

    if score >= 65:
        classification = "High Risk"
        summary = (
            "Multiple high-confidence phishing indicators were detected. "
            "Treat this message as malicious and do not interact with links or attachments."
        )
    elif score >= 30:
        classification = "Medium Risk"
        summary = (
            "Several suspicious patterns were identified. "
            "Verify the sender independently before clicking any link or fulfilling any request."
        )
    else:
        classification = "Low Risk"
        summary = (
            "Few or no phishing indicators matched our rule set. "
            "Still practice standard caution if the message was unexpected."
        )

    recommendations = _build_recommendations(classification, indicators, defanged_urls)

    return {
        "score": score,
        "classification": classification,
        "summary": summary,
        "category_scores": category_points,
        "indicators": indicators,
        "defanged_urls": defanged_urls,
        "recommendations": recommendations,
        "stats": {
            "word_count": len(raw_text.split()),
            "url_count": len(defanged_urls),
            "headers_detected": len(parsed_headers),
            "rules_triggered": len(indicators),
        },
        "engine": {
            "mode": "local-python-flask",
            "external_transmission": False,
        },
    }


def _build_recommendations(
    classification: str,
    indicators: list[dict[str, Any]],
    defanged_urls: list[str],
) -> list[dict[str, str]]:
    """Generate prioritized, context-aware recommendations based on findings."""
    triggered_ids = {item["id"] for item in indicators}
    recs: list[dict[str, str]] = []

    if classification == "High Risk":
        recs.append(
            {
                "priority": "critical",
                "title": "Do Not Click Links or Reply",
                "detail": "Do not interact with any buttons, links, or reply addresses in this email. Mark it as phishing and delete or quarantine it.",
            }
        )
    elif classification == "Medium Risk":
        recs.append(
            {
                "priority": "warn",
                "title": "Verify via an Independent Channel",
                "detail": "Contact the organization using a phone number or website you already trust rather than replying to this message.",
            }
        )
    else:
        recs.append(
            {
                "priority": "safe",
                "title": "Maintain Standard Email Hygiene",
                "detail": "No strong phishing signals were flagged, but always double-check unexpected requests for files, money, or logins.",
            }
        )

    if defanged_urls:
        recs.append(
            {
                "priority": "high" if classification != "Low Risk" else "info",
                "title": "Navigate via Official Bookmarks Instead",
                "detail": "If you need to check an account mentioned in this email, open a new browser tab and visit the official website directly.",
            }
        )

    if "credential-harvest" in triggered_ids:
        recs.append(
            {
                "priority": "critical",
                "title": "Protect Passwords & Multi-Factor Codes",
                "detail": "Never enter passwords or one-time codes from an email prompt. If you already submitted credentials, change your password immediately and revoke active sessions.",
            }
        )

    if "risky-attachment" in triggered_ids:
        recs.append(
            {
                "priority": "critical",
                "title": "Do Not Open or Enable Macros on Attachments",
                "detail": "Avoid downloading or opening macro-enabled documents (.docm, .xlsm), archives, or executables from unverified senders.",
            }
        )

    if {"reply-to-mismatch", "brand-sender-mismatch", "lookalike-sender", "auth-header-fail"} & triggered_ids:
        recs.append(
            {
                "priority": "high",
                "title": "Inspect the Full Sender Domain & Headers",
                "detail": "Look closely past the display name to the actual domain after '@' and verify SPF/DKIM/DMARC alignment when possible.",
            }
        )

    if classification in {"High Risk", "Medium Risk"}:
        recs.append(
            {
                "priority": "info",
                "title": "Report to Your Security Team",
                "detail": "Forward suspicious messages as an attachment to your IT/security desk (or use your mail provider's Report Phishing option) so others are protected.",
            }
        )

    return recs
