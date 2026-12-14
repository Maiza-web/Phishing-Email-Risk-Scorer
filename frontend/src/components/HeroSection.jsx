import React from "react";
import { ShieldAlert, Eye, Cpu, ArrowRight, Sparkles } from "lucide-react";

export default function HeroSection({ onTrySample }) {
  const highlights = [
    {
      icon: Cpu,
      title: "Transparent 0–100 Scoring",
      description:
        "Deterministic rule weights show exactly why an email was classified Low, Medium, or High Risk.",
    },
    {
      icon: Eye,
      title: "Safe Link Defanging",
      description:
        "Detected URLs are automatically neutralized (hxxps://) and never opened, fetched, or rendered clickable.",
    },
    {
      icon: ShieldAlert,
      title: "Zero External Transmission",
      description:
        "Pasted messages stay strictly on your machine—nothing is sent to third-party servers or email providers.",
    },
  ];

  return (
    <section id="overview" className="relative overflow-hidden border-b border-pg-steel/20">
      <div className="cyber-grid absolute inset-0 opacity-60" aria-hidden="true" />
      <div className="relative mx-auto max-w-7xl px-4 pb-12 pt-12 sm:px-6 lg:px-8 lg:pb-16 lg:pt-16">
        <div className="grid items-center gap-10 lg:grid-cols-12">
          <div className="lg:col-span-7">
            <div className="mb-5 inline-flex items-center gap-2 rounded-full border border-pg-cyan/35 bg-pg-indigo/40 px-3.5 py-1.5 text-xs font-semibold tracking-wide text-pg-cyan">
              <Sparkles className="h-3.5 w-3.5" />
              <span>CYBERSECURITY EMAIL TRIAGE DASHBOARD</span>
            </div>

            <h1 className="text-3xl font-extrabold tracking-tight text-white sm:text-5xl lg:leading-[1.12]">
              Detect &amp; Score{" "}
              <span className="bg-gradient-to-r from-pg-azure via-pg-cyan to-white bg-clip-text text-transparent">
                Phishing Emails
              </span>{" "}
              with Full Rule Transparency
            </h1>

            <p className="mt-5 max-w-2xl text-base leading-relaxed text-slate-300 sm:text-lg">
              Paste any suspicious email—headers, subject, or body—into{" "}
              <span className="font-semibold text-white">PhishingGuard.ai</span> to inspect
              spoofing tactics, urgency lures, risky URLs, and actionable next steps locally in
              seconds.
            </p>

            <div className="mt-8 flex flex-wrap items-center gap-4">
              <a
                href="#analyzer"
                className="inline-flex items-center gap-2 rounded-xl bg-gradient-to-r from-pg-azure to-pg-cyan px-6 py-3 text-sm font-bold text-pg-canvas shadow-glow transition hover:brightness-110"
              >
                <span>Open Email Analyzer</span>
                <ArrowRight className="h-4 w-4" />
              </a>
              <button
                type="button"
                onClick={onTrySample}
                className="inline-flex items-center gap-2 rounded-xl border border-pg-steel/50 bg-pg-slate/30 px-5 py-3 text-sm font-semibold text-slate-100 transition hover:border-pg-cyan/60 hover:bg-pg-slate/50 hover:text-pg-cyan"
              >
                Run High-Risk Sample Demo
              </button>
            </div>
          </div>

          <div className="lg:col-span-5">
            <div className="glass-panel rounded-2xl p-5 sm:p-6">
              <div className="mb-4 flex items-center justify-between border-b border-pg-steel/25 pb-3">
                <span className="text-xs font-semibold uppercase tracking-wider text-pg-cyan">
                  Risk Classification Tiers
                </span>
                <span className="rounded-md bg-pg-violet/40 px-2 py-0.5 font-mono text-[11px] text-slate-200">
                  v1 Rule Engine
                </span>
              </div>
              <div className="space-y-3">
                <div className="flex items-center justify-between rounded-xl border border-emerald-400/25 bg-emerald-500/10 px-4 py-3">
                  <div>
                    <p className="text-sm font-semibold text-emerald-300">Low Risk</p>
                    <p className="text-xs text-slate-300">Minimal or no suspicious signals</p>
                  </div>
                  <span className="font-mono text-sm font-bold text-emerald-300">0 – 29</span>
                </div>
                <div className="flex items-center justify-between rounded-xl border border-amber-400/25 bg-amber-500/10 px-4 py-3">
                  <div>
                    <p className="text-sm font-semibold text-amber-300">Medium Risk</p>
                    <p className="text-xs text-slate-300">Verify sender independently</p>
                  </div>
                  <span className="font-mono text-sm font-bold text-amber-300">30 – 64</span>
                </div>
                <div className="flex items-center justify-between rounded-xl border border-rose-400/30 bg-rose-500/10 px-4 py-3">
                  <div>
                    <p className="text-sm font-semibold text-rose-300">High Risk</p>
                    <p className="text-xs text-slate-300">Strong phishing indicators detected</p>
                  </div>
                  <span className="font-mono text-sm font-bold text-rose-300">65 – 100</span>
                </div>
              </div>
            </div>
          </div>
        </div>

        <div className="mt-10 grid gap-4 md:grid-cols-3">
          {highlights.map(({ icon: Icon, title, description }) => (
            <div
              key={title}
              className="glass-panel rounded-2xl p-5 transition hover:border-pg-cyan/45"
            >
              <div className="mb-3 inline-flex h-10 w-10 items-center justify-center rounded-xl bg-pg-slate/45 text-pg-cyan">
                <Icon className="h-5 w-5" />
              </div>
              <h2 className="text-base font-semibold text-white">{title}</h2>
              <p className="mt-1.5 text-sm leading-relaxed text-slate-300">{description}</p>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
