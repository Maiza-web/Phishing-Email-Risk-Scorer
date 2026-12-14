export const SAMPLE_EMAILS = [
  {
    id: "high-risk-bank",
    label: "High Risk · Credential Harvest",
    badge: "High Risk",
    description:
      "Urgent account suspension lure with brand impersonation, Reply-To mismatch, and unsafe IP/lookalike link.",
    subject: "URGENT: Your Microsoft 365 Account Will Be Suspended in 24 Hours",
    sender: "Microsoft Security Team <security-alert@micros0ft-verify-login.xyz>",
    replyTo: "support-desk99@protonmail-help.tk",
    body: `From: Microsoft Security Team <security-alert@micros0ft-verify-login.xyz>
Reply-To: support-desk99@protonmail-help.tk
Subject: URGENT: Your Microsoft 365 Account Will Be Suspended in 24 Hours
Authentication-Results: spf=fail dmarc=fail

Dear Valued Customer,

We detected an unauthorized login attempt on your Microsoft account from an unrecognized device.
Your account has been temporarily restricted. Immediate action required: verify your identity within 24 hours or your account will be permanently closed.

Please confirm your password and one-time verification code at our secure portal:
http://198.51.100.42/microsoft-login/verify?session=84920

You may also review the attached security notice: security_update_form.docm

Thank you,
Microsoft Account Security`,
  },
  {
    id: "medium-risk-invoice",
    label: "Medium Risk · Suspicious Invoice",
    badge: "Medium Risk",
    description:
      "Unexpected overdue invoice notification using a generic greeting and shortened URL.",
    subject: "Reminder: Overdue Invoice #INV-88412 - Action Needed",
    sender: "Billing Department <billing@global-invoices-portal.com>",
    replyTo: "billing@global-invoices-portal.com",
    body: `From: Billing Department <billing@global-invoices-portal.com>
Subject: Reminder: Overdue Invoice #INV-88412 - Action Needed

Dear Customer,

Our records show an overdue invoice (#INV-88412) requiring your review before the end of the week.
Please download the statement or settle the balance using the link below:
https://bit.ly/inv-88412-portal

If you have already sent a wire transfer, please disregard this message.

Regards,
Accounts Receivable`,
  },
  {
    id: "low-risk-digest",
    label: "Low Risk · Legitimate Digest",
    badge: "Low Risk",
    description:
      "Routine monthly workspace update with consistent sender domain, HTTPS link, and zero urgency.",
    subject: "Your Monthly Cloud Workspace Summary - November",
    sender: "Acme Cloud Notifications <notifications@acmecloud.com>",
    replyTo: "notifications@acmecloud.com",
    body: `From: Acme Cloud Notifications <notifications@acmecloud.com>
Reply-To: notifications@acmecloud.com
Subject: Your Monthly Cloud Workspace Summary - November
Authentication-Results: spf=pass dkim=pass dmarc=pass

Hi Jordan,

Here is your monthly summary for November:
- 14 team members active
- 99.98% workspace uptime
- 2 new audit reports generated

You can view the full report anytime by signing in from your saved bookmark or visiting:
https://app.acmecloud.com/reports/november

Best regards,
The Acme Cloud Team`,
  },
];

export const TRANSPARENCY_RULES = [
  {
    category: "Urgency & Social Engineering",
    maxImpact: "+24 pts",
    summary:
      "Flags manufactured deadlines, suspension threats, and unauthorized login panic tactics.",
  },
  {
    category: "Credential Harvesting",
    maxImpact: "+28 pts",
    summary:
      "Detects requests for passwords, OTPs, PINs, SSNs, credit cards, or identity confirmation.",
  },
  {
    category: "Link & Domain Risks",
    maxImpact: "+25+ pts",
    summary:
      "Inspects IP links, URL shorteners, punycode, '@' masking, risky TLDs, plain HTTP, and anchor mismatches.",
  },
  {
    category: "Sender & Header Spoofing",
    maxImpact: "+24+ pts",
    summary:
      "Checks Reply-To mismatches, lookalike brand typos, display-name impersonation, and SPF/DKIM/DMARC failures.",
  },
  {
    category: "Payload & Financial Lures",
    maxImpact: "+20+ pts",
    summary:
      "Identifies macro-enabled or executable attachment references alongside wire/gift-card/prize lures.",
  },
  {
    category: "Structural Anomalies",
    maxImpact: "+13 pts",
    summary:
      "Scores generic greetings and aggressive all-caps or multi-exclamation formatting.",
  },
];
