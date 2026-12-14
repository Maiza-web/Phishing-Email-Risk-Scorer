import React, { useState } from "react";
import Navbar from "./components/Navbar.jsx";
import HeroSection from "./components/HeroSection.jsx";
import SampleSelector from "./components/SampleSelector.jsx";
import EmailInputPanel from "./components/EmailInputPanel.jsx";
import RiskScoreGauge from "./components/RiskScoreGauge.jsx";
import AnalysisReport from "./components/AnalysisReport.jsx";
import ScoringRulesSection from "./components/ScoringRulesSection.jsx";
import { SAMPLE_EMAILS, TRANSPARENCY_RULES } from "./data/samples.js";
import { analyzeEmail } from "./utils/analyzer.js";

const DEFAULT_SAMPLE = SAMPLE_EMAILS[0];

export default function App() {
  const [emailText, setEmailText] = useState("");
  const [subject, setSubject] = useState("");
  const [sender, setSender] = useState("");
  const [replyTo, setReplyTo] = useState("");
  const [activeSampleId, setActiveSampleId] = useState(null);
  const [result, setResult] = useState(null);
  const [isAnalyzing, setIsAnalyzing] = useState(false);
  const [error, setError] = useState("");

  async function runScan({ text, subj, from, reply }) {
    if (![text, subj, from, reply].some((v) => v && v.trim())) {
      setError("Please paste email content or enter header fields before analyzing.");
      return;
    }

    setError("");
    setIsAnalyzing(true);
    try {
      const analysis = await analyzeEmail({
        emailText: text,
        subject: subj,
        sender: from,
        replyTo: reply,
      });
      setResult(analysis);
    } finally {
      setIsAnalyzing(false);
    }
  }

  function handleAnalyze() {
    runScan({
      text: emailText,
      subj: subject,
      from: sender,
      reply: replyTo,
    });
  }

  function handleClear() {
    setEmailText("");
    setSubject("");
    setSender("");
    setReplyTo("");
    setError("");
  }

  function handleReset() {
    setEmailText("");
    setSubject("");
    setSender("");
    setReplyTo("");
    setActiveSampleId(null);
    setResult(null);
    setError("");
    const analyzerEl = document.getElementById("analyzer");
    if (analyzerEl) {
      analyzerEl.scrollIntoView({ behavior: "smooth", block: "start" });
    }
  }

  function handleSelectSample(sample) {
    setEmailText(sample.body);
    setSubject(sample.subject);
    setSender(sample.sender);
    setReplyTo(sample.replyTo);
    setActiveSampleId(sample.id);
    setError("");

    runScan({
      text: sample.body,
      subj: sample.subject,
      from: sample.sender,
      reply: sample.replyTo,
    });

    const analyzerEl = document.getElementById("analyzer");
    if (analyzerEl) {
      analyzerEl.scrollIntoView({ behavior: "smooth", block: "start" });
    }
  }

  return (
    <div className="min-h-screen flex flex-col">
      <Navbar engineMode={result?.engine?.mode} />

      <main className="flex-1">
        <HeroSection onTrySample={() => handleSelectSample(DEFAULT_SAMPLE)} />

        <SampleSelector
          samples={SAMPLE_EMAILS}
          activeSampleId={activeSampleId}
          onSelectSample={handleSelectSample}
        />

        <section id="analyzer" className="mx-auto max-w-7xl px-4 pt-10 sm:px-6 lg:px-8">
          <div className="mb-5 flex flex-wrap items-end justify-between gap-2">
            <div>
              <span className="text-xs font-semibold uppercase tracking-wider text-pg-cyan">
                Interactive Threat Workspace
              </span>
              <h2 className="mt-1 text-2xl font-bold text-white">
                Email Phishing Analyzer
              </h2>
            </div>
            {result?.engine?.mode && (
              <span className="rounded-lg border border-pg-steel/30 bg-pg-surface/80 px-3 py-1 font-mono text-[11px] text-pg-cyan">
                Engine: {result.engine.mode}
              </span>
            )}
          </div>

          <div className="grid gap-6 lg:grid-cols-12">
            <div className="lg:col-span-7">
              <EmailInputPanel
                emailText={emailText}
                subject={subject}
                sender={sender}
                replyTo={replyTo}
                onChangeEmailText={(val) => {
                  setEmailText(val);
                  if (activeSampleId) setActiveSampleId(null);
                }}
                onChangeSubject={setSubject}
                onChangeSender={setSender}
                onChangeReplyTo={setReplyTo}
                onAnalyze={handleAnalyze}
                onClear={handleClear}
                onReset={handleReset}
                isAnalyzing={isAnalyzing}
                error={error}
              />
            </div>

            <div className="lg:col-span-5">
              <RiskScoreGauge result={result} />
            </div>
          </div>

          <AnalysisReport result={result} />
        </section>

        <ScoringRulesSection rules={TRANSPARENCY_RULES} />
      </main>

      <footer className="border-t border-pg-steel/25 bg-pg-canvas/90 py-6">
        <div className="mx-auto flex max-w-7xl flex-col items-center justify-between gap-3 px-4 text-xs text-slate-400 sm:flex-row sm:px-6 lg:px-8">
          <p>
            <span className="font-semibold text-white">PhishingGuard</span>
            <span className="font-semibold text-pg-cyan">.ai</span> — Transparent,
            rule-based phishing detection.
          </p>
          <p>
            Privacy guarantee: Pasted emails remain strictly local and are never transmitted
            externally.
          </p>
        </div>
      </footer>
    </div>
  );
}
