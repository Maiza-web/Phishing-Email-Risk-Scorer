import React from "react";
import { SlidersHorizontal, ShieldCheck } from "lucide-react";

export default function ScoringRulesSection({ rules }) {
  return (
    <section id="rules" className="mx-auto max-w-7xl px-4 pb-16 pt-14 sm:px-6 lg:px-8">
      <div className="glass-panel rounded-2xl p-6 sm:p-8">
        <div className="mb-6 flex flex-col justify-between gap-4 border-b border-pg-steel/25 pb-5 md:flex-row md:items-center">
          <div className="flex items-start gap-3">
            <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-pg-indigo/50 text-pg-cyan">
              <SlidersHorizontal className="h-5 w-5" />
            </div>
            <div>
              <span className="text-xs font-semibold uppercase tracking-wider text-pg-cyan">
                Transparent Rule Engine
              </span>
              <h2 className="mt-0.5 text-xl font-bold text-white sm:text-2xl">
                How PhishingGuard.ai Calculates Your 0–100 Score
              </h2>
            </div>
          </div>

          <div className="inline-flex items-center gap-2 rounded-xl border border-pg-cyan/30 bg-pg-canvas/60 px-3.5 py-2 text-xs text-slate-200">
            <ShieldCheck className="h-4 w-4 text-pg-cyan" />
            <span>Deterministic · Auditable · Offline-Capable</span>
          </div>
        </div>

        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {rules.map((rule) => (
            <div
              key={rule.category}
              className="rounded-xl border border-pg-steel/25 bg-pg-canvas/60 p-4"
            >
              <div className="flex items-center justify-between gap-2">
                <h3 className="text-sm font-semibold text-white">{rule.category}</h3>
                <span className="rounded-md bg-pg-slate/40 px-2 py-0.5 font-mono text-[11px] font-semibold text-pg-cyan">
                  {rule.maxImpact}
                </span>
              </div>
              <p className="mt-2 text-xs leading-relaxed text-slate-300">{rule.summary}</p>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
