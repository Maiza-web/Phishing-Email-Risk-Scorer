/**
 * Transparent local rule-based email analyzer (mirrors backend/analyzer.py).
 * Never sends emails, opens links, or transmits content externally.
 */

const URL_REGEX = /(https?:\/\/[^\s<>"'()]+|www\.[^\s<>"'()]+)/gi;
const HTML_ANCHOR_REGEX = /<a\b[^>]*href=["']([^"']+)["'][^>]*>(.*?)<\/a>/gis;
const EMAIL_ADDRESS_REGEX = /[a-zA-Z0-9._%+-]+@([a-zA-Z0-9.-]+\.[a-zA-Z]{2,})/;

const URL_SHORTENERS = new Set([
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
]);

const RISKY_TLDS = [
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
];

const FREE_WEBMAIL_DOMAINS = new Set([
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
]);

const IMPERSONATED_BRANDS = {
  microsoft: ["microsoft.com", "live.com", "office.com", "outlook.com"],
  paypal: ["paypal.com"],
  apple: ["apple.com", "icloud.com"],
  amazon: ["amazon.com", "amazon.co.uk"],
  google: ["google.com", "gmail.com"],
  chase: ["chase.com", "jpmorganchase.com"],
  "bank of america": ["bankofamerica.com"],
  "wells fargo": ["wellsfargo.com"],
  netflix: ["netflix.com"],
  docusign: ["docusign.com", "docusign.net"],
  fedex: ["fedex.com"],
  dhl: ["dhl.com"],
  irs: ["irs.gov"],
};

const LOOKALIKE_PATTERNS = [
  { regex: /micros[0o]ft|rnicrosoft/i, brand: "Microsoft" },
  { regex: /paypa[1l]|paypai/i, brand: "PayPal" },
  { regex: /arnazon|amaz[0o]n/i, brand: "Amazon" },
  { regex: /app[1l]e|ic[1l]oud/i, brand: "Apple" },
  { regex: /g[0o]{2}g[1l]e|go0gle/i, brand: "Google" },
];

const URGENCY_PHRASES = [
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
];

const CREDENTIAL_PHRASES = [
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
];

const FINANCIAL_LURE_PHRASES = [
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
];

const RISKY_ATTACHMENT_REGEX =
  /\b[\w.-]+\.(exe|scr|bat|cmd|js|vbs|ps1|iso|img|docm|xlsm|pptm|hta|zip|rar)\b/gi;
const GENERIC_GREETING_REGEX =
  /\bdear\s+(valued\s+)?(customer|user|member|client|account\s*holder|sir\/madam)\b/i;
const AUTH_FAILURE_REGEX =
  /\b(spf|dkim|dmarc)\s*=\s*(fail|softfail|permerror|temperror|none)\b/gi;

export function defangUrl(rawUrl) {
  const cleaned = rawUrl.trim().replace(/[.,;)>"']+$/, "");
  let defanged = cleaned
    .replace(/^https:\/\//i, "hxxps://")
    .replace(/^http:\/\//i, "hxxp://");
  if (/^www\./i.test(defanged)) {
    defanged = `hxxp://${defanged}`;
  }
  const parts = defanged.split("/");
  if (parts.length >= 3) {
    parts[2] = parts[2].replace(/\./g, "[.]");
    return parts.join("/");
  }
  return defanged.replace(/\./g, "[.]");
}

function extractHeaders(emailText) {
  const headers = {};
  const lines = emailText.split(/\r?\n/).slice(0, 35);
  for (const line of lines) {
    const trimmed = line.trim();
    if (!trimmed) {
      if (Object.keys(headers).length > 0) break;
      continue;
    }
    const match = trimmed.match(
      /^(From|Reply-To|Subject|Return-Path|Authentication-Results)\s*:\s*(.+)$/i
    );
    if (match) {
      headers[match[1].toLowerCase()] = match[2].trim();
    }
  }
  return headers;
}

function extractDomain(value) {
  if (!value) return "";
  const match = value.match(EMAIL_ADDRESS_REGEX);
  return match ? match[1].toLowerCase().replace(/\.+$/, "") : "";
}

function parseUrlHost(rawUrl) {
  let candidate = rawUrl.trim().replace(/[.,;)>"']+$/, "");
  if (/^www\./i.test(candidate)) {
    candidate = `http://${candidate}`;
  }
  try {
    const parsed = new URL(candidate);
    const scheme = parsed.protocol.replace(":", "").toLowerCase();
    const host = parsed.hostname.toLowerCase();
    const netloc = parsed.username
      ? `${parsed.username}@${parsed.host}`.toLowerCase()
      : parsed.host.toLowerCase();
    return { scheme, host, netloc };
  } catch {
    return { scheme: "", host: "", netloc: "" };
  }
}

function isIpHost(host) {
  if (!host) return false;
  const ipv4 = /^(25[0-5]|2[0-4]\d|1?\d?\d)(\.(25[0-5]|2[0-4]\d|1?\d?\d)){3}$/;
  return ipv4.test(host) || (host.startsWith("[") && host.endsWith("]") && host.includes(":"));
}

function domainMatchesBrand(domain, allowedDomains) {
  return allowedDomains.some((d) => domain === d || domain.endsWith(`.${d}`));
}

export function analyzeEmailLocal({
  emailText = "",
  subject = "",
  sender = "",
  replyTo = "",
}) {
  const rawText = (emailText || "").trim();
  const parsedHeaders = extractHeaders(rawText);

  const effectiveSubject = subject.trim() || parsedHeaders.subject || "";
  const effectiveSender = sender.trim() || parsedHeaders.from || "";
  const effectiveReplyTo = replyTo.trim() || parsedHeaders["reply-to"] || "";
  const authResults = parsedHeaders["authentication-results"] || "";

  const combinedText = [effectiveSubject, effectiveSender, rawText].filter(Boolean).join("\n");
  const loweredText = combinedText.toLowerCase();

  const indicators = [];
  const categoryScores = {
    "Urgency & Social Engineering": 0,
    "Credential Harvesting": 0,
    "Link & Domain Risks": 0,
    "Sender & Header Spoofing": 0,
    "Payload & Financial Lures": 0,
    "Structural Anomalies": 0,
  };

  const addIndicator = (id, title, category, severity, points, evidence, explanation) => {
    indicators.push({ id, title, category, severity, points, evidence, explanation });
    categoryScores[category] = (categoryScores[category] || 0) + points;
  };

  // 1. Urgency
  const matchedUrgency = URGENCY_PHRASES.filter((p) => loweredText.includes(p));
  if (matchedUrgency.length > 0) {
    const pts = Math.min(24, 10 + (matchedUrgency.length - 1) * 5);
    addIndicator(
      "urgency-language",
      "High-Pressure Urgency & Coercion",
      "Urgency & Social Engineering",
      pts >= 18 ? "high" : "medium",
      pts,
      matchedUrgency.slice(0, 4).map((m) => `"${m}"`).join(", "),
      "Attackers create artificial deadlines or threaten account closure to rush victims into acting before verifying."
    );
  }

  // 2. Credential Harvesting
  const matchedCreds = CREDENTIAL_PHRASES.filter((p) => loweredText.includes(p));
  if (matchedCreds.length > 0) {
    const pts = Math.min(28, 14 + (matchedCreds.length - 1) * 6);
    addIndicator(
      "credential-harvest",
      "Sensitive Credential or Identity Request",
      "Credential Harvesting",
      "high",
      pts,
      matchedCreds.slice(0, 4).map((m) => `"${m}"`).join(", "),
      "Legitimate organizations rarely ask you to confirm passwords, one-time codes, or financial identifiers via email links."
    );
  }

  // 3. URL extraction & inspection
  const rawUrls = [...(combinedText.match(URL_REGEX) || [])];
  const anchorMatches = [...rawText.matchAll(HTML_ANCHOR_REGEX)];
  for (const match of anchorMatches) {
    const href = match[1];
    if (/^(https?:\/\/|www\.)/i.test(href)) {
      rawUrls.push(href);
    }
  }

  const dedupedUrls = [];
  const seenUrls = new Set();
  for (const url of rawUrls) {
    const cleaned = url.trim().replace(/[.,;)>"']+$/, "");
    if (cleaned && !seenUrls.has(cleaned)) {
      seenUrls.add(cleaned);
      dedupedUrls.push(cleaned);
    }
  }
  const defangedUrls = dedupedUrls.map(defangUrl);

  const ipUrls = [];
  const shortenerUrls = [];
  const httpUrls = [];
  const atUrls = [];
  const punycodeUrls = [];
  const riskyTldUrls = [];
  const deepSubdomainUrls = [];
  const lookalikeUrlHits = [];

  for (const u of dedupedUrls) {
    const { scheme, host, netloc } = parseUrlHost(u);
    const safeU = defangUrl(u);
    if (isIpHost(host)) ipUrls.push(safeU);
    if (URL_SHORTENERS.has(host) || [...URL_SHORTENERS].some((s) => host.endsWith(`.${s}`))) {
      shortenerUrls.push(safeU);
    }
    if (scheme === "http" && host !== "localhost" && host !== "127.0.0.1") {
      httpUrls.push(safeU);
    }
    if (netloc.includes("@")) atUrls.push(safeU);
    if (host.includes("xn--")) punycodeUrls.push(safeU);
    if (RISKY_TLDS.some((tld) => host.endsWith(tld))) riskyTldUrls.push(safeU);
    if (host && !isIpHost(host) && host.split(".").length >= 4) {
      deepSubdomainUrls.push(safeU);
    }
    for (const { regex, brand } of LOOKALIKE_PATTERNS) {
      if (regex.test(host)) {
        lookalikeUrlHits.push(`${safeU} (resembles ${brand})`);
        break;
      }
    }
  }

  if (ipUrls.length) {
    addIndicator(
      "ip-address-url",
      "Direct IP Address URL Detected",
      "Link & Domain Risks",
      "high",
      25,
      ipUrls.slice(0, 2).join("; "),
      "Links pointing directly to raw IP addresses bypass recognizable domain names and are a common phishing infrastructure indicator."
    );
  }
  if (atUrls.length) {
    addIndicator(
      "url-at-obfuscation",
      "URL Credential-Masking '@' Trick",
      "Link & Domain Risks",
      "high",
      25,
      atUrls.slice(0, 2).join("; "),
      "An '@' symbol in a URL can disguise the true destination host by placing a trusted brand name before the '@'."
    );
  }
  if (punycodeUrls.length) {
    addIndicator(
      "punycode-homograph",
      "Punycode / Homograph Domain Detected",
      "Link & Domain Risks",
      "high",
      22,
      punycodeUrls.slice(0, 2).join("; "),
      "Punycode domains ('xn--') can render lookalike non-Latin characters to spoof legitimate brand websites."
    );
  }
  if (lookalikeUrlHits.length) {
    addIndicator(
      "lookalike-url-domain",
      "Lookalike Brand Domain in Link",
      "Link & Domain Risks",
      "high",
      22,
      lookalikeUrlHits.slice(0, 2).join("; "),
      "The link domain uses character substitutions (typosquatting) to mimic a well-known brand."
    );
  }
  if (shortenerUrls.length) {
    addIndicator(
      "url-shortener",
      "Shortened URL Obscures Destination",
      "Link & Domain Risks",
      "medium",
      15,
      shortenerUrls.slice(0, 2).join("; "),
      "URL shorteners hide the final landing domain until clicked, making them useful for masking malicious redirects."
    );
  }
  if (riskyTldUrls.length) {
    addIndicator(
      "risky-tld",
      "High-Risk or Commonly Abused TLD",
      "Link & Domain Risks",
      "medium",
      15,
      riskyTldUrls.slice(0, 2).join("; "),
      "The link uses a top-level domain frequently abused for disposable phishing campaigns."
    );
  }
  if (httpUrls.length) {
    addIndicator(
      "unencrypted-http",
      "Unencrypted HTTP Link",
      "Link & Domain Risks",
      "medium",
      12,
      httpUrls.slice(0, 2).join("; "),
      "Legitimate sign-in or billing portals use HTTPS encryption rather than plain HTTP."
    );
  }
  if (deepSubdomainUrls.length) {
    addIndicator(
      "excessive-subdomains",
      "Excessive Subdomain Nesting",
      "Link & Domain Risks",
      "low",
      10,
      deepSubdomainUrls.slice(0, 2).join("; "),
      "Phishing URLs often stack multiple brand-like subdomains before an unrelated root domain."
    );
  }

  const mismatchedAnchors = [];
  for (const match of anchorMatches) {
    const href = match[1];
    const cleanLabel = match[2].replace(/<[^>]+>/g, "").trim();
    const labelUrls = cleanLabel.match(URL_REGEX);
    if (labelUrls && labelUrls.length) {
      const { host: labelHost } = parseUrlHost(labelUrls[0]);
      const { host: hrefHost } = parseUrlHost(href);
      if (labelHost && hrefHost && labelHost !== hrefHost) {
        mismatchedAnchors.push(`Displayed "${defangUrl(labelUrls[0])}" -> Target "${defangUrl(href)}"`);
      }
    }
  }
  if (mismatchedAnchors.length) {
    addIndicator(
      "anchor-mismatch",
      "Deceptive Anchor Text vs. Target URL",
      "Link & Domain Risks",
      "high",
      25,
      mismatchedAnchors.slice(0, 2).join("; "),
      "The visible link text shows one domain while the underlying href points somewhere else."
    );
  }

  // 4. Sender & Header Spoofing
  const senderDomain = extractDomain(effectiveSender);
  const replyToDomain = extractDomain(effectiveReplyTo);

  if (senderDomain && replyToDomain && senderDomain !== replyToDomain) {
    addIndicator(
      "reply-to-mismatch",
      "Sender vs. Reply-To Domain Mismatch",
      "Sender & Header Spoofing",
      "high",
      20,
      `From: @${senderDomain} vs. Reply-To: @${replyToDomain}`,
      "Replies are routed to a different domain than the apparent sender, a classic technique to intercept victim responses."
    );
  }

  const senderLower = effectiveSender.toLowerCase();
  if (senderDomain) {
    const lookalikeSender = LOOKALIKE_PATTERNS.find((item) => item.regex.test(senderDomain));
    if (lookalikeSender) {
      addIndicator(
        "lookalike-sender",
        "Typosquatted Sender Domain",
        "Sender & Header Spoofing",
        "high",
        24,
        `@${senderDomain} mimics ${lookalikeSender.brand}`,
        "The sender domain substitutes characters to imitate an official brand domain."
      );
    } else {
      for (const [brand, officialDomains] of Object.entries(IMPERSONATED_BRANDS)) {
        if (senderLower.includes(brand) && !domainMatchesBrand(senderDomain, officialDomains)) {
          const reason = FREE_WEBMAIL_DOMAINS.has(senderDomain)
            ? "uses a free webmail provider"
            : "does not match the brand's official domain";
          const titleBrand = brand.replace(/\b\w/g, (c) => c.toUpperCase());
          addIndicator(
            "brand-sender-mismatch",
            "Display Name & Sender Domain Mismatch",
            "Sender & Header Spoofing",
            "high",
            22,
            `Sender references "${titleBrand}" from @${senderDomain}`,
            `The sender claims to represent ${titleBrand}, but the email domain (${senderDomain}) ${reason}.`
          );
          break;
        }
      }
    }

    if (RISKY_TLDS.some((tld) => senderDomain.endsWith(tld))) {
      addIndicator(
        "sender-risky-tld",
        "Sender Uses High-Risk Top-Level Domain",
        "Sender & Header Spoofing",
        "medium",
        14,
        `@${senderDomain}`,
        "The sender's domain ends in a TLD commonly associated with throwaway phishing infrastructure."
      );
    }
  }

  const authFailures = [...(authResults || combinedText).matchAll(AUTH_FAILURE_REGEX)];
  if (authFailures.length) {
    const formatted = authFailures
      .slice(0, 3)
      .map((m) => `${m[1].toUpperCase()}=${m[2].toLowerCase()}`)
      .join(", ");
    addIndicator(
      "auth-header-fail",
      "Email Authentication Check Failed",
      "Sender & Header Spoofing",
      "high",
      20,
      formatted,
      "SPF, DKIM, or DMARC failures in pasted headers indicate the message may not be authorized by the claimed domain."
    );
  }

  // 5. Financial & Attachment lures
  const matchedFinancial = FINANCIAL_LURE_PHRASES.filter((p) => loweredText.includes(p));
  if (matchedFinancial.length) {
    const pts = Math.min(20, 12 + (matchedFinancial.length - 1) * 4);
    addIndicator(
      "financial-lure",
      "Financial, Invoice, or Reward Lure",
      "Payload & Financial Lures",
      "medium",
      pts,
      matchedFinancial.slice(0, 3).map((m) => `"${m}"`).join(", "),
      "Unsolicited invoice, wire-transfer, crypto, or prize messages often aim to trigger financial fraud or credential theft."
    );
  }

  const riskyAttachments = [...new Set(combinedText.match(RISKY_ATTACHMENT_REGEX) || [])];
  if (riskyAttachments.length) {
    addIndicator(
      "risky-attachment",
      "Potentially Dangerous Attachment Reference",
      "Payload & Financial Lures",
      "high",
      20,
      riskyAttachments.slice(0, 3).join(", "),
      "Macro-enabled Office files, archives, scripts, or executables attached to emails are frequent malware delivery vectors."
    );
  }

  // 6. Structural Anomalies
  const genericGreeting = rawText.match(GENERIC_GREETING_REGEX);
  if (genericGreeting) {
    addIndicator(
      "generic-greeting",
      "Impersonal Generic Greeting",
      "Structural Anomalies",
      "low",
      6,
      `"${genericGreeting[0]}"`,
      "Bulk phishing campaigns commonly address recipients generically instead of using your registered name."
    );
  }

  const alphaChars = combinedText.match(/[a-zA-Z]/g) || [];
  const upperChars = combinedText.match(/[A-Z]/g) || [];
  const uppercaseRatio = alphaChars.length ? upperChars.length / alphaChars.length : 0;
  const exclamations = (combinedText.match(/!/g) || []).length;
  if (alphaChars.length >= 30 && (uppercaseRatio > 0.28 || exclamations >= 4)) {
    addIndicator(
      "excessive-emphasis",
      "Aggressive Capitalization or Punctuation",
      "Structural Anomalies",
      "low",
      7,
      `Uppercase ratio ${Math.round(uppercaseRatio * 100)}%, ${exclamations} exclamation marks`,
      "Heavy capitalization and repeated exclamation marks are commonly used to manufacture alarm."
    );
  }

  const score = Math.min(
    100,
    indicators.reduce((sum, item) => sum + item.points, 0)
  );

  let classification = "Low Risk";
  let summary =
    "Few or no phishing indicators matched our rule set. Still practice standard caution if the message was unexpected.";
  if (score >= 65) {
    classification = "High Risk";
    summary =
      "Multiple high-confidence phishing indicators were detected. Treat this message as malicious and do not interact with links or attachments.";
  } else if (score >= 30) {
    classification = "Medium Risk";
    summary =
      "Several suspicious patterns were identified. Verify the sender independently before clicking any link or fulfilling any request.";
  }

  return {
    score,
    classification,
    summary,
    category_scores: categoryScores,
    indicators,
    defanged_urls: defangedUrls,
    recommendations: buildRecommendations(classification, indicators, defangedUrls),
    stats: {
      word_count: rawText ? rawText.split(/\s+/).length : 0,
      url_count: defangedUrls.length,
      headers_detected: Object.keys(parsedHeaders).length,
      rules_triggered: indicators.length,
    },
    engine: {
      mode: "local-browser-engine",
      external_transmission: false,
    },
  };
}

function buildRecommendations(classification, indicators, defangedUrls) {
  const triggeredIds = new Set(indicators.map((i) => i.id));
  const recs = [];

  if (classification === "High Risk") {
    recs.push({
      priority: "critical",
      title: "Do Not Click Links or Reply",
      detail:
        "Do not interact with any buttons, links, or reply addresses in this email. Mark it as phishing and delete or quarantine it.",
    });
  } else if (classification === "Medium Risk") {
    recs.push({
      priority: "warn",
      title: "Verify via an Independent Channel",
      detail:
        "Contact the organization using a phone number or website you already trust rather than replying to this message.",
    });
  } else {
    recs.push({
      priority: "safe",
      title: "Maintain Standard Email Hygiene",
      detail:
        "No strong phishing signals were flagged, but always double-check unexpected requests for files, money, or logins.",
    });
  }

  if (defangedUrls.length > 0) {
    recs.push({
      priority: classification !== "Low Risk" ? "high" : "info",
      title: "Navigate via Official Bookmarks Instead",
      detail:
        "If you need to check an account mentioned in this email, open a new browser tab and visit the official website directly.",
    });
  }

  if (triggeredIds.has("credential-harvest")) {
    recs.push({
      priority: "critical",
      title: "Protect Passwords & Multi-Factor Codes",
      detail:
        "Never enter passwords or one-time codes from an email prompt. If you already submitted credentials, change your password immediately and revoke active sessions.",
    });
  }

  if (triggeredIds.has("risky-attachment")) {
    recs.push({
      priority: "critical",
      title: "Do Not Open or Enable Macros on Attachments",
      detail:
        "Avoid downloading or opening macro-enabled documents (.docm, .xlsm), archives, or executables from unverified senders.",
    });
  }

  if (
    ["reply-to-mismatch", "brand-sender-mismatch", "lookalike-sender", "auth-header-fail"].some(
      (id) => triggeredIds.has(id)
    )
  ) {
    recs.push({
      priority: "high",
      title: "Inspect the Full Sender Domain & Headers",
      detail:
        "Look closely past the display name to the actual domain after '@' and verify SPF/DKIM/DMARC alignment when possible.",
    });
  }

  if (classification === "High Risk" || classification === "Medium Risk") {
    recs.push({
      priority: "info",
      title: "Report to Your Security Team",
      detail:
        "Forward suspicious messages as an attachment to your IT/security desk (or use your mail provider's Report Phishing option) so others are protected.",
    });
  }

  return recs;
}

/**
 * Analyze email using the local Python Flask API if reachable,
 * transparently falling back to the local in-browser JS engine.
 */
export async function analyzeEmail({ emailText, subject, sender, replyTo }) {
  try {
    const controller = new AbortController();
    const timeoutId = setTimeout(() => controller.abort(), 1800);
    const response = await fetch("/api/analyze", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        email_text: emailText,
        subject,
        sender,
        reply_to: replyTo,
      }),
      signal: controller.signal,
    });
    clearTimeout(timeoutId);

    if (response.ok) {
      return await response.json();
    }
  } catch {
    // Flask API offline or running standalone frontend; use parity local engine.
  }

  return analyzeEmailLocal({ emailText, subject, sender, replyTo });
}
