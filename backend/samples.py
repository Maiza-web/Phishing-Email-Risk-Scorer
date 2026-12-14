"""Sample demonstration emails for PhishingGuard.ai (purely synthetic examples)."""

SAMPLE_EMAILS = [
    {
        "id": "high-risk-bank",
        "label": "High Risk · Credential Harvest",
        "badge": "High Risk",
        "description": "Urgent account suspension lure with brand impersonation, Reply-To mismatch, and unsafe IP/lookalike link.",
        "subject": "URGENT: Your Microsoft 365 Account Will Be Suspended in 24 Hours",
        "sender": "Microsoft Security Team <security-alert@micros0ft-verify-login.xyz>",
        "reply_to": "support-desk99@protonmail-help.tk",
        "body": (
            "From: Microsoft Security Team <security-alert@micros0ft-verify-login.xyz>\n"
            "Reply-To: support-desk99@protonmail-help.tk\n"
            "Subject: URGENT: Your Microsoft 365 Account Will Be Suspended in 24 Hours\n"
            "Authentication-Results: spf=fail dmarc=fail\n\n"
            "Dear Valued Customer,\n\n"
            "We detected an unauthorized login attempt on your Microsoft account from an unrecognized device.\n"
            "Your account has been temporarily restricted. Immediate action required: verify your identity within 24 hours "
            "or your account will be permanently closed.\n\n"
            "Please confirm your password and one-time verification code at our secure portal:\n"
            "http://198.51.100.42/microsoft-login/verify?session=84920\n\n"
            "You may also review the attached security notice: security_update_form.docm\n\n"
            "Thank you,\n"
            "Microsoft Account Security"
        ),
    },
    {
        "id": "medium-risk-invoice",
        "label": "Medium Risk · Suspicious Invoice",
        "badge": "Medium Risk",
        "description": "Unexpected overdue invoice notification using a generic greeting and shortened URL.",
        "subject": "Reminder: Overdue Invoice #INV-88412 - Action Needed",
        "sender": "Billing Department <billing@global-invoices-portal.com>",
        "reply_to": "billing@global-invoices-portal.com",
        "body": (
            "From: Billing Department <billing@global-invoices-portal.com>\n"
            "Subject: Reminder: Overdue Invoice #INV-88412 - Action Needed\n\n"
            "Dear Customer,\n\n"
            "Our records show an overdue invoice (#INV-88412) requiring your review before the end of the week.\n"
            "Please download the statement or settle the balance using the link below:\n"
            "https://bit.ly/inv-88412-portal\n\n"
            "If you have already sent a wire transfer, please disregard this message.\n\n"
            "Regards,\n"
            "Accounts Receivable"
        ),
    },
    {
        "id": "low-risk-digest",
        "label": "Low Risk · Legitimate Digest",
        "badge": "Low Risk",
        "description": "Routine monthly workspace update with consistent sender domain, HTTPS link, and zero urgency.",
        "subject": "Your Monthly Cloud Workspace Summary - November",
        "sender": "Acme Cloud Notifications <notifications@acmecloud.com>",
        "reply_to": "notifications@acmecloud.com",
        "body": (
            "From: Acme Cloud Notifications <notifications@acmecloud.com>\n"
            "Reply-To: notifications@acmecloud.com\n"
            "Subject: Your Monthly Cloud Workspace Summary - November\n"
            "Authentication-Results: spf=pass dkim=pass dmarc=pass\n\n"
            "Hi Jordan,\n\n"
            "Here is your monthly summary for November:\n"
            "- 14 team members active\n"
            "- 99.98% workspace uptime\n"
            "- 2 new audit reports generated\n\n"
            "You can view the full report anytime by signing in from your saved bookmark or visiting:\n"
            "https://app.acmecloud.com/reports/november\n\n"
            "Best regards,\n"
            "The Acme Cloud Team"
        ),
    },
]
