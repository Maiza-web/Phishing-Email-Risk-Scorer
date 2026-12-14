import React, { useState } from "react";
import { ShieldCheck, Lock, Menu, X } from "lucide-react";

export default function Navbar({ engineMode }) {
  const [mobileOpen, setMobileOpen] = useState(false);

  const navLinks = [
    { label: "Overview", href: "#overview" },
    { label: "Email Analyzer", href: "#analyzer" },
    { label: "Sample Demos", href: "#samples" },
    { label: "Scoring Rules", href: "#rules" },
  ];

  return (
    <header className="sticky top-0 z-40 border-b border-pg-steel/25 bg-pg-canvas/85 backdrop-blur-xl">
      <div className="mx-auto flex max-w-7xl items-center justify-between px-4 py-3.5 sm:px-6 lg:px-8">
        <a href="#overview" className="flex items-center gap-3 group">
          <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-gradient-to-br from-pg-azure via-pg-violet to-pg-cyan p-[1px] shadow-glow">
            <div className="flex h-full w-full items-center justify-center rounded-[11px] bg-pg-canvas">
              <ShieldCheck className="h-5 w-5 text-pg-cyan transition-transform duration-200 group-hover:scale-110" />
            </div>
          </div>
          <div>
            <div className="flex items-center gap-1.5 text-lg font-bold tracking-tight text-white">
              <span>PhishingGuard</span>
              <span className="text-pg-cyan">.ai</span>
            </div>
            <p className="text-[11px] font-medium tracking-wide text-pg-steel">
              Rule-Based Threat Scoring
            </p>
          </div>
        </a>

        <nav className="hidden items-center gap-7 md:flex">
          {navLinks.map((link) => (
            <a
              key={link.href}
              href={link.href}
              className="text-sm font-medium text-slate-300 transition-colors hover:text-pg-cyan"
            >
              {link.label}
            </a>
          ))}
        </nav>

        <div className="hidden items-center gap-3 md:flex">
          <span className="inline-flex items-center gap-1.5 rounded-full border border-pg-cyan/30 bg-pg-slate/25 px-3 py-1.5 text-xs font-medium text-pg-cyan">
            <Lock className="h-3.5 w-3.5" />
            {engineMode === "local-python-flask"
              ? "Local Flask Engine"
              : "100% Local · Zero Upload"}
          </span>
          <a
            href="#analyzer"
            className="rounded-lg bg-gradient-to-r from-pg-azure to-pg-cyan px-4 py-2 text-xs font-semibold text-pg-canvas shadow-glow transition hover:brightness-110"
          >
            Scan Email
          </a>
        </div>

        <button
          type="button"
          onClick={() => setMobileOpen((prev) => !prev)}
          className="inline-flex items-center justify-center rounded-lg border border-pg-steel/30 p-2 text-slate-200 hover:border-pg-cyan/50 hover:text-pg-cyan md:hidden"
          aria-label="Toggle navigation menu"
        >
          {mobileOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
        </button>
      </div>

      {mobileOpen && (
        <div className="border-t border-pg-steel/20 bg-pg-surface/95 px-4 py-4 md:hidden">
          <div className="flex flex-col gap-3">
            {navLinks.map((link) => (
              <a
                key={link.href}
                href={link.href}
                onClick={() => setMobileOpen(false)}
                className="rounded-lg px-3 py-2 text-sm font-medium text-slate-200 hover:bg-pg-slate/30 hover:text-pg-cyan"
              >
                {link.label}
              </a>
            ))}
            <div className="mt-1 flex items-center gap-2 rounded-lg border border-pg-cyan/25 bg-pg-slate/20 px-3 py-2 text-xs text-pg-cyan">
              <Lock className="h-3.5 w-3.5 shrink-0" />
              <span>100% Local Processing · No External Transmission</span>
            </div>
          </div>
        </div>
      )}
    </header>
  );
}
