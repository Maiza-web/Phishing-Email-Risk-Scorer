import React from "react";
import { ShieldCheck, ShieldAlert, AlertTriangle } from "lucide-react";

function getTierConfig(classification) {
  if (classification === "High Risk") {
    return {
      stroke: "#FB7185",
      badgeClass: "border-rose-400/40 bg-rose-500/15 text-rose-300",
      textClass: "text-rose-300",
      barClass: "bg-rose-400",
      Icon: ShieldAlert,
    };
  }
  if (classification === "Medium Risk") {
    return {
      stroke: "#FBBF24",
      badgeClass: "border-amber-400/40 bg-amber-500/15 text-amber-300",
      textClass: "text-amber-300",
      barClass: "bg-amber-400",
      Icon: AlertTriangle,
    };
  }
  return {
    stroke: "#87DDDD",
    badgeClass: "border-emerald-400/40 bg-emerald-500/15 text-emerald-300",
    textClass: "text-emerald-300",
    barClass: "bg-pg-cyan",
    Icon: ShieldCheck,
  };
}

export default function RiskScoreGauge({ result }) {
  if (!result) {
    return (
      <div className="glass-panel flex h-full flex-col items-center justify-center rounded-2xl p-8 text-center">
        <div className="mb-4 flex h-16 w-16 items-center justify-center rounded-2xl border border-pg-steel/35 bg-pg-slate/25 text-pg-cyan">
          <ShieldCheck className="h-8 w-8" />
        </div>
        <h3 className="text-lg font-bold text-white">Ready to Analyze</h3>
        <p className="mt-2 max-w-sm text-sm leading-relaxed text-slate-300">
          Paste an email on the left or choose a demonstration sample above, then click{" "}
          <span className="font-semibold text-pg-cyan">Analyze Email</span> to compute a
          0–100 risk score.
        </p>
      </div>
    );
  }

  const { score, classification, summary, category_scores: categoryScores, stats } = result;
  const tier = getTierConfig(classification);
  const TierIcon = tier.Icon;

  const radius = 58;
  const circumference = 2 * Math.PI * radius;
  const clampedScore = Math.max(0, Math.min(100, score));
  const strokeDashoffset = circumference - (clampedScore / 100) * circumference;

  return (
    <div className="glass-panel flex flex-col justify-between rounded-2xl p-5 sm:p-6">
      <div>
        <div className="mb-4 flex flex-wrap items-center justify-between gap-2 border-b border-pg-steel/25 pb-4">
          <div>
            <span className="text-xs font-semibold uppercase tracking-wider text-pg-cyan">
              Threat Assessment
            </span>
            <h2 className="text-lg font-bold text-white">Phishing Risk Score</h2>
          </div>
          <span
            className={`inline-flex items-center gap-1.5 rounded-full border px-3 py-1 text-xs font-bold ${tier.badgeClass}`}
          >
            <TierIcon className="h-3.5 w-3.5" />
            <span>{classification}</span>
          </span>
        </div>

        <div className="grid items-center gap-6 sm:grid-cols-12">
          <div className="flex flex-col items-center justify-center sm:col-span-5">
            <div className="relative h-40 w-40">
              <svg className="h-full w-full -rotate-90" viewBox="0 0 140 140">
                <circle
                  cx="70"
                  cy="70"
                  r={radius}
                  fill="none"
                  stroke="rgba(101, 125, 170, 0.22)"
                  strokeWidth="12"
                />
                <circle
                  cx="70"
                  cy="70"
                  r={radius}
                  fill="none"
                  stroke={tier.stroke}
                  strokeWidth="12"
                  strokeLinecap="round"
                  strokeDasharray={circumference}
                  strokeDashoffset={strokeDashoffset}
                  className="transition-all duration-500 ease-out"
                />
              </svg>
              <div className="absolute inset-0 flex flex-col items-center justify-center">
                <span className="font-mono text-4xl font-extrabold text-white">
                  {clampedScore}
                </span>
                <span className="text-[11px] font-semibold uppercase tracking-wider text-slate-400">
                  out of 100
                </span>
              </div>
            </div>
          </div>

          <div className="space-y-3 sm:col-span-7">
            <p className="text-sm leading-relaxed text-slate-200">{summary}</p>

            <div className="grid grid-cols-2 gap-2 pt-1">
              <div className="rounded-xl border border-pg-steel/25 bg-pg-canvas/60 px-3 py-2">
                <p className="text-[11px] text-slate-400">Rules Triggered</p>
                <p className="font-mono text-base font-bold text-white">
                  {stats?.rules_triggered ?? 0}
                </p>
              </div>
              <div className="rounded-xl border border-pg-steel/25 bg-pg-canvas/60 px-3 py-2">
                <p className="text-[11px] text-slate-400">URLs Extracted</p>
                <p className="font-mono text-base font-bold text-pg-cyan">
                  {stats?.url_count ?? 0}
                </p>
              </div>
              <div className="rounded-xl border border-pg-steel/25 bg-pg-canvas/60 px-3 py-2">
                <p className="text-[11px] text-slate-400">Headers Parsed</p>
                <p className="font-mono text-base font-bold text-white">
                  {stats?.headers_detected ?? 0}
                </p>
              </div>
              <div className="rounded-xl border border-pg-steel/25 bg-pg-canvas/60 px-3 py-2">
                <p className="text-[11px] text-slate-400">Word Count</p>
                <p className="font-mono text-base font-bold text-white">
                  {stats?.word_count ?? 0}
                </p>
              </div>
            </div>
          </div>
        </div>
      </div>

      {categoryScores && (
        <div className="mt-6 border-t border-pg-steel/25 pt-4">
          <p className="mb-3 text-xs font-semibold uppercase tracking-wider text-slate-300">
            Score Breakdown by Category
          </p>
          <div className="space-y-2.5">
            {Object.entries(categoryScores).map(([category, pts]) => {
              const widthPct = Math.min(100, Math.round((pts / 35) * 100));
              return (
                <div key={category}>
                  <div className="mb-1 flex items-center justify-between text-xs">
                    <span className="text-slate-300">{category}</span>
                    <span className="font-mono font-semibold text-pg-cyan">+{pts} pts</span>
                  </div>
                  <div className="h-2 w-full overflow-hidden rounded-full bg-pg-canvas/80">
                    <div
                      className={`h-full rounded-full transition-all duration-500 ${
                        pts > 0 ? tier.barClass : "bg-transparent"
                      }`}
                      style={{ width: `${widthPct}%` }}
                    />
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      )}
    </div>
  );
}
