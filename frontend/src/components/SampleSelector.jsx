import React from "react";
import { FileWarning, FileCheck2, FileSearch, Play } from "lucide-react";

const BADGE_STYLES = {
  "High Risk": "border-rose-400/35 bg-rose-500/15 text-rose-300",
  "Medium Risk": "border-amber-400/35 bg-amber-500/15 text-amber-300",
  "Low Risk": "border-emerald-400/35 bg-emerald-500/15 text-emerald-300",
};

const ICON_MAP = {
  "High Risk": FileWarning,
  "Medium Risk": FileSearch,
  "Low Risk": FileCheck2,
};

export default function SampleSelector({ samples, activeSampleId, onSelectSample }) {
  return (
    <section id="samples" className="mx-auto max-w-7xl px-4 pt-10 sm:px-6 lg:px-8">
      <div className="mb-4 flex flex-col justify-between gap-2 sm:flex-row sm:items-end">
        <div>
          <span className="text-xs font-semibold uppercase tracking-wider text-pg-cyan">
            Sample Email Analysis
          </span>
          <h2 className="mt-1 text-xl font-bold text-white sm:text-2xl">
            Test with Built-In Demonstration Emails
          </h2>
        </div>
        <p className="text-xs text-slate-400">
          Click any sample below to populate the analyzer and run a local scan.
        </p>
      </div>

      <div className="grid gap-4 md:grid-cols-3">
        {samples.map((sample) => {
          const Icon = ICON_MAP[sample.badge] || FileSearch;
          const isActive = activeSampleId === sample.id;

          return (
            <button
              key={sample.id}
              type="button"
              onClick={() => onSelectSample(sample)}
              className={`glass-panel group flex flex-col justify-between rounded-2xl p-5 text-left transition ${
                isActive
                  ? "border-pg-cyan/70 ring-1 ring-pg-cyan/40"
                  : "hover:border-pg-azure/60"
              }`}
            >
              <div>
                <div className="mb-3 flex items-center justify-between gap-2">
                  <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-pg-slate/45 text-pg-cyan">
                    <Icon className="h-4 w-4" />
                  </div>
                  <span
                    className={`rounded-full border px-2.5 py-0.5 text-[11px] font-semibold ${
                      BADGE_STYLES[sample.badge] || ""
                    }`}
                  >
                    {sample.badge}
                  </span>
                </div>
                <h3 className="text-sm font-semibold text-white group-hover:text-pg-cyan">
                  {sample.label}
                </h3>
                <p className="mt-1.5 text-xs leading-relaxed text-slate-300">
                  {sample.description}
                </p>
              </div>

              <div className="mt-4 flex items-center gap-1.5 text-xs font-semibold text-pg-cyan">
                <Play className="h-3.5 w-3.5" />
                <span>Load &amp; Analyze Sample</span>
              </div>
            </button>
          );
        })}
      </div>
    </section>
  );
}
