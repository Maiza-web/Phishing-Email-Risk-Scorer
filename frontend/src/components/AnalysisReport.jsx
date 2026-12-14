import React from "react";
import {
  AlertOctagon,
  BookOpenCheck,
  ShieldCheck,
  Link2Off,
  CheckCircle2,
  AlertTriangle,
  Info,
} from "lucide-react";

const SEVERITY_BADGE = {
  high: "border-rose-400/40 bg-rose-500/15 text-rose-300",
  medium: "border-amber-400/40 bg-amber-500/15 text-amber-300",
  low: "border-pg-cyan/40 bg-pg-cyan/15 text-pg-cyan",
};

const REC_STYLES = {
  critical: {
    border: "border-rose-400/35 bg-rose-500/10",
    iconColor: "text-rose-300",
    Icon: AlertOctagon,
  },
  high: {
    border: "border-amber-400/35 bg-amber-500/10",
    iconColor: "text-amber-300",
    Icon: AlertTriangle,
  },
  warn: {
    border: "border-amber-400/35 bg-amber-500/10",
    iconColor: "text-amber-300",
    Icon: AlertTriangle,
  },
  safe: {
    border: "border-emerald-400/35 bg-emerald-500/10",
    iconColor: "text-emerald-300",
    Icon: CheckCircle2,
  },
  info: {
    border: "border-pg-azure/35 bg-pg-slate/25",
    iconColor: "text-pg-cyan",
    Icon: Info,
  },
};

export default function AnalysisReport({ result }) {
  if (!result) return null;

  const { indicators = [], defanged_urls: defangedUrls = [], recommendations = [] } = result;

  return (
    <div className="mt-6 grid gap-6 lg:grid-cols-12">
      {/* Left 7 cols: Suspicious Indicators + Warning Sign Explanations */}
      <div className="space-y-6 lg:col-span-7">
        {/* Suspicious Indicators */}
        <div className="glass-panel rounded-2xl p-5 sm:p-6">
          <div className="mb-4 flex items-center justify-between gap-3 border-b border-pg-steel/25 pb-3.5">
            <div className="flex items-center gap-2.5">
              <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-pg-violet/40 text-pg-cyan">
                <AlertOctagon className="h-4 w-4" />
              </div>
              <div>
                <h3 className="text-base font-bold text-white">Suspicious Indicators</h3>
                <p className="text-xs text-slate-400">
                  Signals matched across headers, links, and message wording
                </p>
              </div>
            </div>
            <span className="rounded-full border border-pg-steel/35 bg-pg-canvas/70 px-3 py-1 font-mono text-xs font-semibold text-pg-cyan">
              {indicators.length} detected
            </span>
          </div>

          {indicators.length === 0 ? (
            <div className="flex items-center gap-3 rounded-xl border border-emerald-400/30 bg-emerald-500/10 p-4 text-sm text-emerald-200">
              <CheckCircle2 className="h-5 w-5 shrink-0 text-emerald-300" />
              <span>
                No suspicious phishing indicators matched our transparent rule set for this
                message.
              </span>
            </div>
          ) : (
            <div className="space-y-3">
              {indicators.map((item) => (
                <div
                  key={item.id}
                  className="rounded-xl border border-pg-steel/30 bg-pg-canvas/65 p-4 transition hover:border-pg-azure/60"
                >
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <div className="flex flex-wrap items-center gap-2">
                      <span
                        className={`rounded-md border px-2 py-0.5 text-[10px] font-bold uppercase tracking-wider ${
                          SEVERITY_BADGE[item.severity] || SEVERITY_BADGE.low
                        }`}
                      >
                        {item.severity}
                      </span>
                      <span className="text-xs font-medium text-pg-steel">
                        {item.category}
                      </span>
                    </div>
                    <span className="font-mono text-xs font-bold text-pg-cyan">
                      +{item.points} pts
                    </span>
                  </div>

                  <h4 className="mt-2 text-sm font-semibold text-white">{item.title}</h4>

                  {item.evidence && (
                    <div className="mt-2 rounded-lg border border-pg-steel/20 bg-pg-surface/80 px-3 py-2 font-mono text-xs text-slate-200 break-all">
                      <span className="mr-1.5 text-pg-cyan">Matched:</span>
                      {item.evidence}
                    </div>
                  )}
                </div>
              ))}
            </div>
          )}
        </div>

        {/* Explanation of Detected Warning Signs */}
        <div className="glass-panel rounded-2xl p-5 sm:p-6">
          <div className="mb-4 flex items-center gap-2.5 border-b border-pg-steel/25 pb-3.5">
            <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-pg-indigo/50 text-pg-cyan">
              <BookOpenCheck className="h-4 w-4" />
            </div>
            <div>
              <h3 className="text-base font-bold text-white">
                Explanation of Detected Warning Signs
              </h3>
              <p className="text-xs text-slate-400">
                Why each triggered rule matters and how attackers exploit these patterns
              </p>
            </div>
          </div>

          {indicators.length === 0 ? (
            <p className="text-sm leading-relaxed text-slate-300">
              This email did not exhibit common urgency coercion, credential harvesting,
              spoofed sender domains, or deceptive link patterns. Always verify unexpected
              requests independently before sharing sensitive information.
            </p>
          ) : (
            <ul className="space-y-3">
              {indicators.map((item) => (
                <li
                  key={`${item.id}-exp`}
                  className="rounded-xl border border-pg-steel/25 bg-pg-canvas/55 p-3.5"
                >
                  <p className="text-xs font-semibold text-pg-cyan">{item.title}</p>
                  <p className="mt-1 text-sm leading-relaxed text-slate-300">
                    {item.explanation}
                  </p>
                </li>
              ))}
            </ul>
          )}

          {defangedUrls.length > 0 && (
            <div className="mt-5 rounded-xl border border-pg-steel/30 bg-pg-canvas/75 p-4">
              <div className="mb-2 flex items-center gap-2 text-xs font-semibold uppercase tracking-wider text-pg-cyan">
                <Link2Off className="h-4 w-4" />
                <span>Defanged URLs Found (Non-Clickable for Safety)</span>
              </div>
              <ul className="space-y-1.5">
                {defangedUrls.map((safeUrl) => (
                  <li
                    key={safeUrl}
                    className="rounded-md bg-pg-surface/90 px-3 py-1.5 font-mono text-xs text-slate-200 break-all"
                  >
                    {safeUrl}
                  </li>
                ))}
              </ul>
            </div>
          )}
        </div>
      </div>

      {/* Right 5 cols: Recommendations for Staying Safe */}
      <div className="lg:col-span-5">
        <div className="glass-panel sticky top-24 rounded-2xl p-5 sm:p-6">
          <div className="mb-4 flex items-center gap-2.5 border-b border-pg-steel/25 pb-3.5">
            <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-pg-slate/45 text-pg-cyan">
              <ShieldCheck className="h-4 w-4" />
            </div>
            <div>
              <h3 className="text-base font-bold text-white">
                Recommendations for Staying Safe
              </h3>
              <p className="text-xs text-slate-400">
                Actionable steps tailored to this email&apos;s findings
              </p>
            </div>
          </div>

          <div className="space-y-3">
            {recommendations.map((rec, idx) => {
              const style = REC_STYLES[rec.priority] || REC_STYLES.info;
              const RecIcon = style.Icon;
              return (
                <div
                  key={`${rec.title}-${idx}`}
                  className={`rounded-xl border p-4 ${style.border}`}
                >
                  <div className="flex items-start gap-3">
                    <RecIcon className={`mt-0.5 h-4 w-4 shrink-0 ${style.iconColor}`} />
                    <div>
                      <h4 className="text-sm font-semibold text-white">{rec.title}</h4>
                      <p className="mt-1 text-xs leading-relaxed text-slate-200">
                        {rec.detail}
                      </p>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </div>
    </div>
  );
}
