import React, { useState } from "react";
import {
  Search,
  Eraser,
  RotateCcw,
  ChevronDown,
  ChevronUp,
  Shield,
  Mail,
} from "lucide-react";

export default function EmailInputPanel({
  emailText,
  subject,
  sender,
  replyTo,
  onChangeEmailText,
  onChangeSubject,
  onChangeSender,
  onChangeReplyTo,
  onAnalyze,
  onClear,
  onReset,
  isAnalyzing,
  error,
}) {
  const [showHeaderFields, setShowHeaderFields] = useState(false);

  const lineCount = emailText ? emailText.split(/\r?\n/).length : 0;
  const charCount = emailText.length;

  return (
    <div className="glass-panel flex flex-col rounded-2xl p-5 sm:p-6">
      <div className="mb-4 flex flex-wrap items-center justify-between gap-3 border-b border-pg-steel/25 pb-4">
        <div className="flex items-center gap-2.5">
          <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-pg-indigo/50 text-pg-cyan">
            <Mail className="h-4 w-4" />
          </div>
          <div>
            <h2 className="text-base font-bold text-white sm:text-lg">Email Input Console</h2>
            <p className="text-xs text-slate-400">
              Paste full email headers and body, or plain message text
            </p>
          </div>
        </div>

        <button
          type="button"
          onClick={() => setShowHeaderFields((prev) => !prev)}
          className="inline-flex items-center gap-1.5 rounded-lg border border-pg-steel/40 bg-pg-slate/25 px-3 py-1.5 text-xs font-medium text-slate-200 transition hover:border-pg-cyan/50 hover:text-pg-cyan"
        >
          <span>{showHeaderFields ? "Hide" : "Optional"} Header Fields</span>
          {showHeaderFields ? (
            <ChevronUp className="h-3.5 w-3.5" />
          ) : (
            <ChevronDown className="h-3.5 w-3.5" />
          )}
        </button>
      </div>

      {showHeaderFields && (
        <div className="mb-4 grid gap-3 rounded-xl border border-pg-steel/25 bg-pg-canvas/60 p-3.5 sm:grid-cols-3">
          <div>
            <label
              htmlFor="pg-subject"
              className="mb-1 block text-[11px] font-semibold uppercase tracking-wide text-slate-300"
            >
              Subject
            </label>
            <input
              id="pg-subject"
              type="text"
              value={subject}
              onChange={(e) => onChangeSubject(e.target.value)}
              placeholder="e.g. Urgent Account Verification"
              className="w-full rounded-lg border border-pg-steel/35 bg-pg-surface px-3 py-2 text-xs text-white placeholder-slate-500 focus:border-pg-cyan focus:outline-none"
            />
          </div>
          <div>
            <label
              htmlFor="pg-sender"
              className="mb-1 block text-[11px] font-semibold uppercase tracking-wide text-slate-300"
            >
              From (Sender)
            </label>
            <input
              id="pg-sender"
              type="text"
              value={sender}
              onChange={(e) => onChangeSender(e.target.value)}
              placeholder="e.g. Support <help@example.com>"
              className="w-full rounded-lg border border-pg-steel/35 bg-pg-surface px-3 py-2 text-xs text-white placeholder-slate-500 focus:border-pg-cyan focus:outline-none"
            />
          </div>
          <div>
            <label
              htmlFor="pg-reply-to"
              className="mb-1 block text-[11px] font-semibold uppercase tracking-wide text-slate-300"
            >
              Reply-To
            </label>
            <input
              id="pg-reply-to"
              type="text"
              value={replyTo}
              onChange={(e) => onChangeReplyTo(e.target.value)}
              placeholder="e.g. replies@otherdomain.tk"
              className="w-full rounded-lg border border-pg-steel/35 bg-pg-surface px-3 py-2 text-xs text-white placeholder-slate-500 focus:border-pg-cyan focus:outline-none"
            />
          </div>
        </div>
      )}

      <div className="relative flex-1">
        <label htmlFor="email-analyzer-textarea" className="sr-only">
          Paste email content to analyze
        </label>
        <textarea
          id="email-analyzer-textarea"
          rows={13}
          value={emailText}
          onChange={(e) => onChangeEmailText(e.target.value)}
          placeholder={`Paste the suspicious email here (headers + message body)...\n\nExample:\nFrom: Security Alert <alert@example-verify.xyz>\nSubject: Urgent Action Required\n\nDear Customer, please verify your account...`}
          className="w-full resize-y rounded-xl border border-pg-steel/40 bg-pg-canvas/85 p-4 font-mono text-xs leading-relaxed text-slate-100 placeholder-slate-500 focus:border-pg-cyan focus:outline-none focus:ring-1 focus:ring-pg-cyan/40 sm:text-[13px]"
        />
        <div className="mt-2 flex flex-wrap items-center justify-between gap-2 text-[11px] text-slate-400">
          <span className="inline-flex items-center gap-1.5">
            <Shield className="h-3.5 w-3.5 text-pg-cyan" />
            Stays 100% local. Links are never opened or fetched.
          </span>
          <span className="font-mono">
            {lineCount} lines · {charCount} chars
          </span>
        </div>
      </div>

      {error && (
        <div
          role="alert"
          className="mt-3 rounded-xl border border-rose-400/40 bg-rose-500/15 px-3.5 py-2.5 text-xs font-medium text-rose-200"
        >
          {error}
        </div>
      )}

      <div className="mt-5 flex flex-wrap items-center gap-3">
        <button
          type="button"
          onClick={onAnalyze}
          disabled={isAnalyzing}
          className="inline-flex flex-1 items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-pg-azure to-pg-cyan px-5 py-3 text-sm font-bold text-pg-canvas shadow-glow transition hover:brightness-110 disabled:cursor-not-allowed disabled:opacity-60 sm:flex-none"
        >
          <Search className="h-4 w-4" />
          <span>{isAnalyzing ? "Analyzing..." : "Analyze Email"}</span>
        </button>

        <button
          type="button"
          onClick={onClear}
          className="inline-flex items-center justify-center gap-1.5 rounded-xl border border-pg-steel/45 bg-pg-slate/25 px-4 py-3 text-sm font-semibold text-slate-200 transition hover:border-pg-azure hover:bg-pg-slate/45"
        >
          <Eraser className="h-4 w-4" />
          <span>Clear</span>
        </button>

        <button
          type="button"
          onClick={onReset}
          className="inline-flex items-center justify-center gap-1.5 rounded-xl border border-pg-violet/50 bg-pg-indigo/35 px-4 py-3 text-sm font-semibold text-slate-200 transition hover:border-pg-cyan/60 hover:text-pg-cyan"
        >
          <RotateCcw className="h-4 w-4" />
          <span>Reset</span>
        </button>
      </div>
    </div>
  );
}
